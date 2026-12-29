-- Record what a backtest's numbers were measured against.
--
-- fraud_backtest_runs stores precision, recall, F1, Wilson confidence
-- intervals and a bias-test verdict. Every one of those is currently computed
-- against gold cases written by hand to exercise the pipeline, carrying
-- invented postcode/age/gender tags. The arithmetic is sound; what it measures
-- is whether the scorer agrees with narratives authored to be agreed with.
--
-- Nothing in the row said so, which is the whole problem: a precision figure
-- with a confidence interval next to it reads as a validated measurement, and
-- a bias suite that passes reads as a fairness clearance. Neither claim is
-- available from synthetic data, and the difference has to be carried by the
-- data rather than by whoever remembers to caveat it.

alter table fraud_gold_test_cases
  add column if not exists source text not null default 'synthetic';

do $guard$
begin
  if not exists (select 1 from pg_constraint where conname = 'fraud_gold_source_chk') then
    alter table fraud_gold_test_cases
      add constraint fraud_gold_source_chk check (source in ('synthetic', 'historical'));
  end if;
end
$guard$;

alter table fraud_backtest_runs
  add column if not exists synthetic_case_count integer not null default 0,
  add column if not exists historical_case_count integer not null default 0,
  add column if not exists metrics_basis text not null default 'synthetic';

-- Guarded so the file can be re-applied: the constraint's absence is what
-- marks a first application, and the backfill must only run then. Re-running
-- it later would relabel measured runs as synthetic, which is the exact
-- misreporting this migration exists to prevent.
do $guard$
begin
  if not exists (select 1 from pg_constraint where conname = 'fraud_backtest_basis_chk') then
    -- Everything recorded so far was measured against the seeded synthetic set.
    update fraud_backtest_runs set metrics_basis = 'synthetic';
    alter table fraud_backtest_runs
      add constraint fraud_backtest_basis_chk check (metrics_basis in ('synthetic', 'historical', 'mixed', 'empty'));
  end if;
end
$guard$;

comment on column fraud_gold_test_cases.source is
  'synthetic = authored to exercise the pipeline; historical = a real settled claim with a known outcome. Only historical cases support a field-accuracy claim.';
comment on column fraud_backtest_runs.metrics_basis is
  'What these metrics were measured against. synthetic runs measure internal consistency, not field accuracy, and their bias results cannot serve as a pre-deployment fairness gate.';

