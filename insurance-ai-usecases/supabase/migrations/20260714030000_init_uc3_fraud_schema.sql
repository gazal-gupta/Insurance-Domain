-- UC3 Fraud Detection Copilot — initial schema (UC3_SPEC.md section 8)
--
-- Table names are prefixed fraud_ throughout (the spec already does this for
-- fraud_claims) to avoid colliding with UC1's existing plain chat_messages/
-- audit_log tables in this schema. product_line is a discriminator column
-- (mirrors UC4's uw_submissions.product_line) so one set of agents can serve
-- multiple lines of business (motor, property, liability) from config, per
-- README.md's UC3 multi-line architecture section.

create table if not exists fraud_claims (
  id bigserial primary key, created_at timestamptz default now(),
  product_line text not null, -- 'motor' | 'property' | 'liability'
  claim_ref text, claim_narrative text,
  extraction jsonb, -- Agent 1 output (entities, per-line shape)
  fraud_score numeric, risk_band text, -- LOW | MEDIUM | HIGH | CRITICAL
  dimension_scores jsonb, -- {narrative_inconsistency: {score, quote, rationale}, ...}
  scenario_match text, scenario_confidence numeric, matched_scenario_signals jsonb,
  siu_case_file jsonb, -- Agent 5 output, only populated if risk_band >= MEDIUM
  status text default 'Open', -- Open, Investigating, Confirmed, Cleared
  processing_time_ms integer, total_tokens integer
);

create table if not exists fraud_entity_connections (
  id bigserial primary key, claim_id bigint references fraud_claims(id),
  entity_type text, entity_value text, connected_claim_ids jsonb,
  is_ring boolean default false -- true when 3+ claims share 2+ entity values
);

create table if not exists fraud_gold_test_cases (
  id bigserial primary key, product_line text not null,
  narrative text, ground_truth text -- 'fraud' | 'legitimate'
);

create table if not exists fraud_backtest_runs (
  id bigserial primary key, run_at timestamptz default now(),
  product_line text, -- null = aggregate run across all lines
  sample_size integer, precision numeric, recall numeric, f1 numeric,
  confusion_matrix jsonb, confidence_interval jsonb -- {precision: [lo,hi], recall: [lo,hi]}, Wilson score
);

create table if not exists fraud_chat_messages (
  id bigserial primary key, claim_id bigint references fraud_claims(id),
  role text, content text, created_at timestamptz default now()
);

create table if not exists fraud_audit_log (
  id bigserial primary key, claim_id bigint references fraud_claims(id),
  agent_name text, input_summary text, prompt_sent text,
  model_output jsonb, guardrail_triggered boolean,
  duration_ms integer, tokens integer,
  created_at timestamptz default now()
);

create index if not exists idx_fraud_claims_product_line on fraud_claims (product_line);
create index if not exists idx_fraud_claims_created_at on fraud_claims (created_at desc);
create index if not exists idx_fraud_claims_fraud_score on fraud_claims (fraud_score desc);
create index if not exists idx_fraud_claims_status on fraud_claims (status);
create index if not exists idx_fraud_entity_connections_claim_id on fraud_entity_connections (claim_id);
create index if not exists idx_fraud_entity_connections_entity on fraud_entity_connections (entity_type, entity_value);
create index if not exists idx_fraud_gold_test_cases_product_line on fraud_gold_test_cases (product_line);
create index if not exists idx_fraud_chat_messages_claim_id on fraud_chat_messages (claim_id, created_at);
create index if not exists idx_fraud_audit_log_claim_id on fraud_audit_log (claim_id);
