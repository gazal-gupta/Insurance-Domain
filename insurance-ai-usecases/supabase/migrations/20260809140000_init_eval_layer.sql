-- Cross-use-case evaluation and observability layer.
--
-- Each of UC1, UC3, UC4 and UC5 has its own notion of a gold case, and each one
-- currently reports pass/fail into a terminal and forgets. That makes it
-- impossible to answer the question that actually matters once a workbench is
-- being demonstrated to anyone: DID ANYTHING CHANGE SINCE YESTERDAY, AND WHAT.
--
-- These two tables are the memory. One row per evaluation run, one per case
-- outcome, with enough provenance attached that a number can be traced to the
-- code and model that produced it.
--
-- The design rule this layer exists to enforce, carried from the workbenches
-- themselves: a metric must carry its basis. A pass rate over authored cases is
-- a regression signal, not a measurement of accuracy, and the two must never be
-- printed in the same voice.

create table if not exists eval_runs (
  id bigserial primary key,
  created_at timestamptz default now(),
  finished_at timestamptz,
  suite_id text not null,
  use_case text not null,

  -- Provenance. Without these a historic result cannot be attributed to
  -- anything, and drift between two runs is uninterpretable.
  git_sha text,
  provider text,
  model text,
  prompt_version text,

  cases_total integer not null default 0,
  cases_passed integer not null default 0,
  duration_ms integer,
  total_tokens integer,

  -- 'authored'   — cases written by hand against synthetic fixtures. A pass
  --                rate over these measures regression, never accuracy.
  -- 'historical' — cases derived from real outcomes.
  -- 'mixed'      — both; any aggregate must say so.
  basis text not null,
  notes text,

  constraint eval_runs_basis_chk check (basis in ('authored', 'historical', 'mixed'))
);

comment on column eval_runs.basis is
  'What the cases are made of. An aggregate computed from authored cases is a regression signal and must never be reported as accuracy.';

create table if not exists eval_results (
  id bigserial primary key,
  run_id bigint not null references eval_runs(id) on delete cascade,
  case_id text not null,
  case_label text,

  expected text,
  actual text,
  passed boolean not null,

  duration_ms integer,
  tokens integer,
  -- True when a guardrail fired during this case. A case can pass while a
  -- guardrail fires, and that combination is worth being able to find.
  guardrail_triggered boolean not null default false,
  detail text
);

create index if not exists idx_eval_runs_suite on eval_runs (suite_id, created_at desc);
create index if not exists idx_eval_runs_use_case on eval_runs (use_case, created_at desc);
create index if not exists idx_eval_results_run on eval_results (run_id);
create index if not exists idx_eval_results_case on eval_results (case_id);

-- ---------------------------------------------------------------------------
-- Prompt and model versioning on the audit trails
-- ---------------------------------------------------------------------------
--
-- Recorded as a known gap in UC4: an audit row said which agent ran and what it
-- returned, but not which prompt or which model produced it. That makes a
-- historic decision unreproducible — the most basic thing an audit trail is
-- for. Added to every use case's trail at once so they cannot drift apart.

alter table audit_log add column if not exists prompt_version text;
alter table audit_log add column if not exists model text;

alter table uw_audit_log add column if not exists prompt_version text;
alter table uw_audit_log add column if not exists model text;

alter table fraud_audit_log add column if not exists prompt_version text;
alter table fraud_audit_log add column if not exists model text;

alter table dab_audit_log add column if not exists prompt_version text;

comment on column uw_audit_log.prompt_version is
  'Which version of the agent prompt produced this output. Without it a historic decision cannot be reproduced, which is most of what an audit trail is for.';
