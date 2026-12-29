-- Notification-to-Settlement (commercial property claims).
-- One row per pipeline run, and one row per human action taken at a gate.
-- RLS is off, as for the rest of this demonstration schema.

create table if not exists claim_nts_runs (
  id bigint generated always as identity primary key,
  run_id uuid not null unique,
  claim_ref text not null,
  policy_number text,
  submission_ref text,
  state text not null,
  state_history jsonb not null default '[]'::jsonb,
  completeness text not null,
  validation_verdict text,
  data_quality_score integer,
  coverage_position text,
  recommendation_status text,
  triage_band text,
  complexity_score integer,
  triggered_count integer,
  total_claimed numeric,
  recommended_reserve numeric,
  ceiling_reserve numeric,
  approval_level text,
  total_machine_ms integer,
  agent_calls integer,
  human_touchpoints integer,
  ai_assisted_minutes numeric,
  baseline_manual_minutes numeric,
  baseline_is_assumption boolean,
  reduction_pct numeric,
  dossier jsonb not null,
  settlement_package jsonb,
  agent_audit jsonb not null default '[]'::jsonb,
  prompt_version text,
  is_synthetic boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists claim_nts_runs_claim_ref_idx on claim_nts_runs (claim_ref, created_at desc);

create table if not exists claim_nts_case_events (
  id bigint generated always as identity primary key,
  run_id uuid,
  claim_ref text not null,
  gate text not null,
  action text not null,
  actor_name text not null,
  actor_role text not null,
  detail text,
  is_override boolean not null default false,
  reason text,
  -- A refused action is recorded too: who tried what, and why the gate said no.
  refused boolean not null default false,
  state_after text,
  case_file jsonb,
  created_at timestamptz not null default now()
);

create index if not exists claim_nts_case_events_claim_ref_idx on claim_nts_case_events (claim_ref, created_at);
