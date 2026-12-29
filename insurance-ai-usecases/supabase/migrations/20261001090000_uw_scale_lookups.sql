-- Make three UC4 read paths scale with the size of the book.
--
-- Each of these worked at demo size and degraded quietly as rows accumulated.
-- Two were not just slow but wrong past a threshold, which is the reason this
-- is a schema change rather than a query tweak.

-- ---------------------------------------------------------------------------
-- 1. Internal history: find an applicant's prior submissions by key.
--
-- The lookup fetched the newest 500 submissions and matched names in the
-- application. Beyond 500 rows an older decline for the same applicant was
-- simply never seen — the precise case the feature exists to catch — and
-- nothing reported the miss.
--
-- applicant_key is the normalised name. It is written by the application, not
-- generated here: the normalisation lives in one place (normaliseApplicant in
-- internal-history.ts) and a second SQL implementation would drift from it.
-- ---------------------------------------------------------------------------

alter table uw_submissions add column if not exists applicant_key text;

comment on column uw_submissions.applicant_key is
  'Normalised applicant name, written by the application via normaliseApplicant(). Null means not yet keyed; the history lookup sweeps and keys such rows.';

create index if not exists idx_uw_submissions_applicant_key
  on uw_submissions (applicant_key, created_at desc)
  where applicant_key is not null;

-- Lets the lookup find not-yet-keyed rows without scanning the table. In
-- steady state this index is empty, which is what makes the sweep free.
create index if not exists idx_uw_submissions_unkeyed
  on uw_submissions (created_at desc)
  where applicant_key is null and applicant_name is not null;

-- ---------------------------------------------------------------------------
-- 2. Worklist: open work as a direct query.
--
-- The worklist took the newest 300 submissions, then downloaded the entire
-- feedback table to work out which were decided. Past 300 submissions, old
-- open work fell off the queue altogether — exactly the stale items the
-- ranking's starvation guard exists to surface.
--
-- decided_at records when a real underwriter decision was made, so "open" is
-- an indexed predicate and no recency cut-off is needed to keep the query small.
-- ---------------------------------------------------------------------------

alter table uw_submissions add column if not exists decided_at timestamptz;

comment on column uw_submissions.decided_at is
  'When an underwriter recorded a real decision (uw_decision_feedback.source = underwriter). Seeded feedback never sets this — test data must not mark work as handled.';

-- Backfill once. Guarded on the index created just below, which exists only
-- after the first application: the bundle re-runs every migration, and a
-- backfill must be keyed to something that says it has already happened.
do $guard$
begin
  if not exists (select 1 from pg_indexes where indexname = 'idx_uw_submissions_open') then
    update uw_submissions s
    set decided_at = f.first_decided
    from (
      select submission_id, min(created_at) as first_decided
      from uw_decision_feedback
      where source = 'underwriter'
      group by submission_id
    ) f
    where f.submission_id = s.id and s.decided_at is null;
  end if;
end
$guard$;

-- Oldest first: the worklist reads open work in this order so that if a cap is
-- ever hit, it is the newest items that wait, never the longest-waiting ones.
create index if not exists idx_uw_submissions_open
  on uw_submissions (created_at)
  where decided_at is null;

-- ---------------------------------------------------------------------------
-- 3. Portfolio: aggregate in the database.
--
-- The portfolio route selected every submission, including its key_facts
-- JSON, to count things in the application. Cost and payload grew linearly
-- with the book. The counts are the same; they are now computed where the
-- data is.
-- ---------------------------------------------------------------------------

create or replace function uw_portfolio_summary(p_line text default null)
returns json
language sql
stable
as $$
  with book as (
    select id, created_at, industry, appetite_decision, key_facts
    from uw_submissions
    where p_line is null or product_line = p_line
  ),
  industries as (
    -- Ordered by first appearance, matching the insertion order the
    -- application-side Map produced.
    select coalesce(nullif(btrim(industry), ''), 'Unknown') as name,
           count(*) as value,
           min(created_at) as first_seen,
           min(id) as first_id
    from book
    group by 1
  ),
  facts as (
    select fact ->> 'label' as name,
           count(*) as value,
           min(b.created_at) as first_seen,
           min(b.id) as first_id,
           min(ord) as first_ord
    from book b
    cross join lateral jsonb_array_elements(
      case when jsonb_typeof(b.key_facts) = 'array' then b.key_facts else '[]'::jsonb end
    ) with ordinality as t(fact, ord)
    where fact ->> 'label' is not null
    group by 1
  ),
  top_facts as (
    -- Ties broken by first appearance, as a stable sort over insertion order did.
    select name, value, first_seen, first_id, first_ord
    from facts
    order by value desc, first_seen, first_id, first_ord
    limit 15
  )
  select json_build_object(
    'total', (select count(*) from book),
    'industries', coalesce(
      (select json_agg(json_build_object('name', name, 'value', value) order by first_seen, first_id) from industries),
      '[]'::json
    ),
    'facts', coalesce(
      (select json_agg(json_build_object('name', name, 'value', value)
                       order by value desc, first_seen, first_id, first_ord) from top_facts),
      '[]'::json
    ),
    'decisions', json_build_object(
      'Accept',  (select count(*) from book where appetite_decision = 'Accept'),
      'Refer',   (select count(*) from book where appetite_decision = 'Refer'),
      'Decline', (select count(*) from book where appetite_decision = 'Decline')
    )
  );
$$;

comment on function uw_portfolio_summary(text) is
  'Portfolio aggregates for the UC4 portfolio page: totals, industry concentration, top key facts and decision mix. Replaces fetching every submission to count in the application.';
