-- What the intake checklist found for an inbound broker email, and whether the
-- broker was written back to. Recorded so an email nobody replied to never
-- reads as one that was: intake_reply_reason says why a reply did not go.
alter table uw_inbound_submissions add column if not exists intake_checklist_complete boolean;
alter table uw_inbound_submissions add column if not exists intake_checklist_missing jsonb;
alter table uw_inbound_submissions add column if not exists intake_reply_sent boolean not null default false;
alter table uw_inbound_submissions add column if not exists intake_reply_reason text;
alter table uw_inbound_submissions add column if not exists intake_reply_sent_at timestamptz;
