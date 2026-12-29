-- Generalizes the UC4 workbench from Cyber-only to a config-driven,
-- multi-line P&C engine (Property, Casualty, Lloyd's Syndicate, Energy,
-- Specialty, in addition to Cyber). Additive migration: the cyber_* tables
-- from 20260714010000 are left in place (they hold prior demo runs) rather
-- than dropped, since dropping tables is a destructive, hard-to-reverse
-- operation that wasn't explicitly requested.

create table if not exists uw_submissions (
  id bigserial primary key, created_at timestamptz default now(),
  product_line text not null, -- 'cyber' | 'property' | 'casualty' | 'lloyds_syndicate' | 'energy' | 'specialty'
  applicant_name text, industry text, employee_count integer, annual_revenue text,
  key_facts jsonb, risk_factors_present jsonb, risk_factors_absent jsonb, risk_factors_unknown jsonb,
  prior_losses jsonb, missing_info jsonb, extraction_confidence numeric,
  matched_evidence jsonb, -- from agent 2 (evidence retrieval, line-specific)
  dimension_scores jsonb, composite_score numeric,
  appetite_decision text, decision_rationale text,
  triggered_ad_rules jsonb, triggered_mc_failures jsonb,
  base_rate numeric, dimension_multipliers jsonb, key_loadings jsonb,
  suggested_premium_min numeric, suggested_premium_expected numeric, suggested_premium_max numeric,
  broker_query_email text,
  processing_time_ms integer, total_tokens integer, submission_text text,
  prior_submission_id bigint references uw_submissions(id) -- for renewals
);

create table if not exists uw_audit_log (
  id bigserial primary key, submission_id bigint references uw_submissions(id),
  agent_name text, input_summary text, prompt_sent text,
  model_output jsonb, provider text, guardrail_triggered boolean,
  duration_ms integer, tokens integer,
  created_at timestamptz default now()
);

create table if not exists uw_chat_messages (
  id bigserial primary key, submission_id bigint references uw_submissions(id),
  role text, content text, created_at timestamptz default now()
);

create index if not exists idx_uw_submissions_product_line on uw_submissions (product_line);
create index if not exists idx_uw_submissions_created_at on uw_submissions (created_at desc);
create index if not exists idx_uw_submissions_applicant on uw_submissions (applicant_name);
create index if not exists idx_uw_submissions_prior on uw_submissions (prior_submission_id);
create index if not exists idx_uw_audit_log_submission_id on uw_audit_log (submission_id);
create index if not exists idx_uw_chat_messages_submission_id on uw_chat_messages (submission_id, created_at);
