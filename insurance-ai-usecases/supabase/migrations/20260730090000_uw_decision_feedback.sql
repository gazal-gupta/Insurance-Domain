-- Underwriting feedback loop: what the underwriter actually decided, versus
-- what the workbench recommended.
--
-- This is the missing half of the audit story. uw_audit_log records what the
-- AI did; without this table there is no record of whether a human agreed,
-- which means the "human override rate" the design calls for cannot be
-- measured and the pipeline can never be calibrated against real judgement.

create table if not exists uw_decision_feedback (
  id bigserial primary key,
  created_at timestamptz default now(),
  submission_id bigint not null references uw_submissions(id),
  product_line text not null,

  -- What the workbench recommended, snapshotted so later prompt/rule changes
  -- don't rewrite history.
  ai_decision text not null,
  ai_composite_score numeric,
  ai_triggered_ad_rules jsonb,
  ai_triggered_mc_failures jsonb,
  ai_routing_target text,
  ai_stq_eligible boolean,

  -- What the underwriter decided.
  underwriter_decision text not null,   -- Accept | Refer | Decline
  agreed boolean not null,              -- underwriter_decision === ai_decision
  override_reason text,                 -- required when agreed = false
  override_category text,               -- e.g. too_harsh | too_lenient | wrong_rule | missing_context | data_quality
  disputed_rules jsonb,                 -- rule IDs the underwriter judged misapplied
  underwriter_name text,

  -- Optional commercial outcome, recorded later.
  outcome text                          -- bound | not_taken_up | lost_to_market | withdrawn
);

create index if not exists idx_uw_feedback_submission on uw_decision_feedback (submission_id);
create index if not exists idx_uw_feedback_line on uw_decision_feedback (product_line);
create index if not exists idx_uw_feedback_agreed on uw_decision_feedback (agreed);
create index if not exists idx_uw_feedback_created_at on uw_decision_feedback (created_at desc);
