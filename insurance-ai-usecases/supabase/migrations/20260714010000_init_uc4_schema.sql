-- UC4 Cyber Underwriting Workbench — initial schema (CLAUDE.md / UC4_SPEC.md section 7)
--
-- Table names are prefixed with cyber_/uc4_ where the spec's names would
-- collide with UC1's existing tables in this schema (chat_messages,
-- audit_log both already exist with claim_id FKs to fnol_claims).

create table if not exists cyber_submissions (
  id bigserial primary key, created_at timestamptz default now(),
  company_name text, industry text, employee_count integer,
  annual_revenue text, tech_stack jsonb, controls_present jsonb,
  controls_absent jsonb, controls_unknown jsonb,
  prior_claims jsonb, eol_systems jsonb, missing_info jsonb,
  extraction_confidence numeric,
  matched_threats jsonb, -- from agent 2 (threat intelligence)
  dimension_scores jsonb, composite_score numeric,
  appetite_decision text, decision_rationale text,
  base_rate numeric, dimension_multipliers jsonb,
  suggested_premium_min numeric, suggested_premium_expected numeric,
  suggested_premium_max numeric, key_loadings jsonb,
  broker_query_email text,
  processing_time_ms integer, total_tokens integer, submission_text text,
  prior_submission_id bigint references cyber_submissions(id) -- for renewals
);

create table if not exists cyber_audit_log (
  id bigserial primary key, submission_id bigint references cyber_submissions(id),
  agent_name text, input_summary text, prompt_sent text,
  model_output jsonb, provider text, guardrail_triggered boolean,
  duration_ms integer, tokens integer,
  created_at timestamptz default now()
);

create table if not exists cyber_chat_messages (
  id bigserial primary key, submission_id bigint references cyber_submissions(id),
  role text, content text, created_at timestamptz default now()
);

create index if not exists idx_cyber_submissions_company on cyber_submissions (company_name);
create index if not exists idx_cyber_submissions_created_at on cyber_submissions (created_at desc);
create index if not exists idx_cyber_submissions_prior on cyber_submissions (prior_submission_id);
create index if not exists idx_cyber_audit_log_submission_id on cyber_audit_log (submission_id);
create index if not exists idx_cyber_chat_messages_submission_id on cyber_chat_messages (submission_id, created_at);
