-- Performance pass: move per-request aggregation out of the application and
-- into the database, and index the columns those aggregates filter on.
-- Nothing here changes what any endpoint returns — only how much data has to
-- cross the wire to compute it.

-- Agent 6 (Reserve Adequacy) used to pull every comparable reserve into Node
-- to compute avg/min/max on each claim processed.
create index if not exists idx_fnol_claims_band_type
  on fnol_claims (severity_band, claim_type)
  where reserve_recommended is not null;

create or replace function fnol_reserve_comparables(
  p_claim_id bigint,
  p_severity_band text,
  p_claim_type text default null
)
returns table (n bigint, avg_reserve numeric, min_reserve numeric, max_reserve numeric)
language sql
stable
as $$
  select count(*), avg(reserve_recommended), min(reserve_recommended), max(reserve_recommended)
  from fnol_claims
  where id <> p_claim_id
    and severity_band = p_severity_band
    and reserve_recommended is not null
    and (p_claim_type is null or claim_type = p_claim_type);
$$;

-- Claims portfolio KPIs, computed over the same filter set the dashboard
-- applies (status / severity band / fraud risk / optional id list), so the
-- browser no longer needs every row to show five numbers and a chart.
create or replace function fnol_portfolio_summary(
  p_status text default null,
  p_severity_band text default null,
  p_fraud_risk text default null,
  p_ids bigint[] default null
)
returns json
language sql
stable
as $$
  with f as (
    select *
    from fnol_claims
    where (p_status is null or status = p_status)
      and (p_severity_band is null or severity_band = p_severity_band)
      and (p_fraud_risk is null or fraud_risk = p_fraud_risk)
      and (p_ids is null or id = any(p_ids))
  )
  select json_build_object(
    'total', (select count(*) from f),
    'stp_count', (select count(*) from f where stp_eligible),
    'avg_severity', (select avg(severity_score) from f where severity_score is not null),
    'avg_processing_ms', (select avg(processing_time_ms) from f where processing_time_ms is not null),
    'fraud_flag_count', (select count(*) from f where fraud_risk in ('MEDIUM', 'HIGH')),
    'open_reserve', (select coalesce(sum(reserve_recommended), 0) from f where status <> 'Closed' and reserve_recommended is not null),
    'per_day', (
      select coalesce(json_agg(json_build_object('day', day, 'count', c) order by day), '[]'::json)
      from (select to_char(created_at at time zone 'UTC', 'YYYY-MM-DD') as day, count(*) as c from f group by 1) d
    ),
    'options', json_build_object(
      'status', (select coalesce(json_agg(distinct status), '[]'::json) from fnol_claims where status is not null),
      'severity_band', (select coalesce(json_agg(distinct severity_band), '[]'::json) from fnol_claims where severity_band is not null),
      'fraud_risk', (select coalesce(json_agg(distinct fraud_risk), '[]'::json) from fnol_claims where fraud_risk is not null)
    )
  );
$$;

create index if not exists idx_fnol_claims_severity_score on fnol_claims (severity_score desc nulls last);

-- UC3 entity linking: an inverted index of every claim's extracted entities,
-- so linking a new claim is an indexed lookup instead of reading every prior
-- claim's extraction JSON.
create table if not exists fraud_claim_entities (
  claim_id bigint not null references fraud_claims(id) on delete cascade,
  product_line text not null,
  entity_type text not null,
  normalized_value text not null,
  primary key (claim_id, entity_type, normalized_value)
);

create index if not exists idx_fraud_claim_entities_lookup
  on fraud_claim_entities (product_line, entity_type, normalized_value);

-- Backfill from existing claims, using the same normalisation the
-- application applies (trim all leading/trailing whitespace + lowercase).
-- New rows are written by the application itself, so they match exactly.
-- Guarded so the bundle stays re-runnable: the backfill runs only while the
-- index is still empty, i.e. on the first application.
do $guard$
begin
  if not exists (select 1 from fraud_claim_entities) then
    insert into fraud_claim_entities (claim_id, product_line, entity_type, normalized_value)
    select distinct c.id, c.product_line, e->>'entity_type',
           lower(regexp_replace(e->>'value', '^\s+|\s+$', '', 'g'))
    from fraud_claims c
    cross join lateral jsonb_array_elements(
      case when jsonb_typeof(c.extraction->'entities') = 'array' then c.extraction->'entities' else '[]'::jsonb end
    ) e
    where e->>'entity_type' is not null
      and regexp_replace(coalesce(e->>'value', ''), '^\s+|\s+$', '', 'g') <> ''
    on conflict do nothing;
  end if;
end
$guard$;
