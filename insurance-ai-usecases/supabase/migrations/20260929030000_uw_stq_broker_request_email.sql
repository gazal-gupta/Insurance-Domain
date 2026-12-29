-- Whether a broker request actually reached anybody, not just whether a row
-- was written. Sending is optional (a broker email address and RESEND_API_KEY
-- both have to be present) so these columns record the outcome rather than
-- assuming it: a request "sent" that nobody emailed reads exactly like one
-- that did, which is the same silent-degradation failure the rest of this
-- workbench refuses everywhere else.
alter table uw_stq_broker_requests add column if not exists email_to text;
alter table uw_stq_broker_requests add column if not exists email_sent boolean not null default false;
alter table uw_stq_broker_requests add column if not exists email_provider text;
alter table uw_stq_broker_requests add column if not exists email_reason text;
alter table uw_stq_broker_requests add column if not exists email_sent_at timestamptz;
