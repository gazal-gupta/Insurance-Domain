-- Persist the Straight-Through-Quote decision (Agent 6) and referral routing
-- (Agent 7) on the submission, so the feedback loop can compare an
-- underwriter's decision against the full recommendation — including whether
-- the workbench thought the risk could be auto-quoted and which desk it sent
-- it to — rather than the appetite decision alone.

alter table uw_submissions
  add column stq_eligible boolean,
  add column stq_failed_criteria jsonb,
  add column routing_target text,
  add column routing_priority text,
  add column routing_reasons jsonb,
  add column routing_briefing jsonb;

create index idx_uw_submissions_routing_target on uw_submissions (routing_target);
create index idx_uw_submissions_stq_eligible on uw_submissions (stq_eligible);
