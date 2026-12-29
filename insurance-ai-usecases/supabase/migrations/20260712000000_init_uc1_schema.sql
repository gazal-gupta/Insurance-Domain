-- UC1 Claims Triage & FNOL Workbench — initial schema (Claude.md section 6)

create table if not exists fnol_claims (
  id bigserial primary key,
  created_at timestamptz default now(),
  claim_ref text unique,
  status text default 'New', -- New, Triaged, Assigned, In Review, Closed
  claimant_name text, policy_number text, claim_type text,
  incident_date text, raw_fnol_text text,
  coverage_status text, severity_band text, severity_score numeric,
  reserve_min numeric, reserve_recommended numeric, reserve_max numeric,
  fraud_risk text, fraud_signals jsonb,
  subrogation_potential text, recovery_estimate numeric,
  stp_eligible boolean, stp_failed_criteria jsonb,
  handler_team text, priority text,
  reinsurance_required boolean,
  processing_time_ms integer, total_tokens integer, total_cost_usd numeric
);

create table if not exists fnol_photos (
  id bigserial primary key, claim_id bigint references fnol_claims(id),
  storage_path text, damage_severity_band text, damage_description text,
  estimated_repair_bracket text, confidence numeric
);

create table if not exists audit_log (
  id bigserial primary key, claim_id bigint references fnol_claims(id),
  agent_name text, input_summary text, prompt_sent text,
  model_output jsonb, confidence numeric, guardrail_triggered boolean,
  created_at timestamptz default now()
);

create table if not exists human_review_requests (
  id bigserial primary key, claim_id bigint references fnol_claims(id),
  reason text, requested_by text, status text default 'Open',
  created_at timestamptz default now()
);

create table if not exists chat_messages (
  id bigserial primary key, claim_id bigint references fnol_claims(id),
  role text, content text, created_at timestamptz default now()
);

-- Lookup indexes for the dashboard, audit trail, and copilot chat
create index if not exists idx_fnol_claims_status on fnol_claims (status);
create index if not exists idx_fnol_claims_created_at on fnol_claims (created_at desc);
create index if not exists idx_fnol_photos_claim_id on fnol_photos (claim_id);
create index if not exists idx_audit_log_claim_id on audit_log (claim_id);
create index if not exists idx_human_review_requests_claim_id on human_review_requests (claim_id);
create index if not exists idx_chat_messages_claim_id on chat_messages (claim_id, created_at);
