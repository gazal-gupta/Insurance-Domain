-- Persist the Straight-Through-Quote decision (Agent 6) and referral routing
-- (Agent 7) on the submission, so the feedback loop can compare an
-- underwriter's decision against the full recommendation — including whether
-- the workbench thought the risk could be auto-quoted and which desk it sent
-- it to — rather than the appetite decision alone.

alter table uw_submissions
  add column if not exists stq_eligible boolean,
  add column if not exists stq_failed_criteria jsonb,
  add column if not exists routing_target text,
  add column if not exists routing_priority text,
  add column if not exists routing_reasons jsonb,
  add column if not exists routing_briefing jsonb;

create index if not exists idx_uw_submissions_routing_target on uw_submissions (routing_target);
create index if not exists idx_uw_submissions_stq_eligible on uw_submissions (stq_eligible);
