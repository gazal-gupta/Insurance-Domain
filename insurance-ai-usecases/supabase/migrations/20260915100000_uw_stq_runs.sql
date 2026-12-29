-- Submission-to-Quote runs.
--
-- A run is one pass of a broker submission pack through the accelerator. It is
-- kept separate from uw_submissions rather than as more columns on it, because
-- a submission is the risk and a run is one attempt to make that risk
-- decision-ready — the broker loop produces a second run against the same
-- submission, and both need to be retained to show what changed.
--
-- is_synthetic exists because this POC ships with an authored sample pack. A
-- cycle-time saving computed from seeded data reads exactly as authoritative as
-- one measured on real traffic unless the rows are marked, so every KPI query
-- filters on it.

create table if not exists uw_stq_runs (
  id bigserial primary key,
  created_at timestamptz default now(),
  run_id uuid,
  submission_ref text not null,
  product_line text not null,
  -- The assessment this run produced, when it was persisted.
  submission_id bigint references uw_submissions(id),

  -- Workflow
  state text not null,
  state_history jsonb not null default '[]'::jsonb,

  -- Headline outcomes, denormalised from the dossier so the worklist and KPI
  -- views do not have to open a jsonb document per row.
  validation_verdict text,
  data_quality_score numeric,
  complexity_score numeric,
  triage_band text,
  appetite_decision text,
  composite_score numeric,
  quote_status text,

  -- Cycle time
  total_machine_ms integer,
  agent_calls integer,
  human_touchpoints integer,
  ai_assisted_minutes numeric,
  baseline_manual_minutes numeric,
  baseline_is_assumption boolean not null default true,
  reduction_pct numeric,

  -- The full documents
  dossier jsonb not null,
  quote_package jsonb,

  -- Seeded demonstration data, excluded from every statistic.
  is_synthetic boolean not null default false,

  -- The run this one supersedes, for the broker loop's re-assessment.
  supersedes_run_id bigint references uw_stq_runs(id)
);

create index if not exists idx_uw_stq_runs_created_at on uw_stq_runs (created_at desc);
create index if not exists idx_uw_stq_runs_line on uw_stq_runs (product_line);
create index if not exists idx_uw_stq_runs_ref on uw_stq_runs (submission_ref);
create index if not exists idx_uw_stq_runs_synthetic on uw_stq_runs (is_synthetic);
create index if not exists idx_uw_stq_runs_submission on uw_stq_runs (submission_id);

-- An underwriter's own stopwatch times for the manual baseline, captured per
-- product line rather than per run: the point is to replace the shipped
-- assumption for that line, not to time one submission forever.
create table if not exists uw_stq_baseline_observations (
  id bigserial primary key,
  created_at timestamptz default now(),
  product_line text not null,
  step text not null,
  observed_minutes numeric not null,
  observed_by text,
  note text
);

create index if not exists idx_uw_stq_baseline_line on uw_stq_baseline_observations (product_line, step);
