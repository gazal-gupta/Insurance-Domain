-- The missing-document API: one row per request another system made, whatever
-- happened — sent, not sent and why, nothing mandatory missing, or not checked.
--
-- The unique index on (caller, submission_key, fingerprint) is what stops a
-- retried call emailing a broker twice: the request is claimed by inserting
-- this row before anything is sent, and a second insert for the same caller,
-- submission and gap fails and reads the first. fingerprint is null when the
-- checklist did not run, and Postgres treats nulls as distinct, so a check
-- that did not run never blocks a later one that can.
create table if not exists uw_stq_broker_chases (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  caller text not null,
  submission_key text not null,
  line_id text,
  run_id bigint,
  fingerprint text,
  outcome text not null,
  reason text,
  broker_email text,
  mandatory_missing jsonb not null default '[]'::jsonb,
  optional_missing jsonb not null default '[]'::jsonb,
  received jsonb not null default '[]'::jsonb,
  email_subject text,
  email_text text,
  email_provider text,
  provider_message_id text,
  email_sent_at timestamptz,
  attempts integer not null default 0,
  webhook_status text,
  webhook_attempts integer not null default 0,
  webhook_error text,
  webhook_delivered_at timestamptz
);

create unique index if not exists uq_uw_stq_broker_chases_claim on uw_stq_broker_chases (caller, submission_key, fingerprint);
create index if not exists idx_uw_stq_broker_chases_caller_created on uw_stq_broker_chases (caller, created_at desc);
create index if not exists idx_uw_stq_broker_chases_sent_to on uw_stq_broker_chases (broker_email, email_sent_at) where outcome = 'sent';

-- Server-only, like every other table here: RLS on, no policies.
alter table uw_stq_broker_chases enable row level security;
