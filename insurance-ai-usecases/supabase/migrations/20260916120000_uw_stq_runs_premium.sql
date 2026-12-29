-- The indicative premium a run arrived at.
--
-- uw_stq_runs never carried one. Three readers assumed it did: the cycle-time
-- endpoint's business KPIs (premiumOpportunity, avgPremiumPerSubmission), the
-- Decision Centre's queue, and the transaction ledger. Against a real database
-- every one of those selects failed outright — PostgREST rejects the whole
-- query for an unknown column — so the endpoints returned 500 and the screens
-- showed nothing. It went unnoticed because the workbench is built to run
-- without a database, and with none configured those code paths return early
-- before the query is ever built.
--
-- The figure is denormalised from quote_package->premium->expected for the same
-- reason the other headline outcomes are: the ledger and the KPI views must not
-- open a jsonb document per row to sum a column.
--
-- Nullable on purpose. A run that reached no appetite position produced no
-- price, and a zero there would be a priced risk at zero rather than an
-- unpriced one.
alter table uw_stq_runs
  add column if not exists suggested_premium_expected numeric;

comment on column uw_stq_runs.suggested_premium_expected is
  'Indicative expected premium for this run, denormalised from quote_package. Null means no price was produced — not a price of zero.';

create index if not exists idx_uw_stq_runs_premium on uw_stq_runs (suggested_premium_expected);
