-- Inbound email ingestion for the UC4 underwriting workbench.
--
-- Emailed submissions land here as a REVIEW QUEUE rather than being piped
-- straight into the pipeline. Same rationale as the manual upload path: an
-- underwriter confirms the extracted text and the product line before a
-- slow, costly, quota-consuming LLM run is spent on it. It also means a
-- malformed or spam email can never silently trigger scoring.
--
-- Once promoted, the resulting uw_submissions row is linked back here via
-- submission_id so the audit trail records how the submission arrived.

create table if not exists uw_inbound_submissions (
  id bigserial primary key,
  created_at timestamptz default now(),

  -- envelope / provenance
  from_email text,
  from_name text,
  to_email text,
  subject text,
  message_id text unique, -- provider's RFC-5322 Message-ID; used to dedupe redeliveries
  provider text,          -- 'sendgrid' | 'mailgun' | 'generic'

  -- content
  body_text text,                  -- plain-text email body
  extracted_text text,             -- body + any attachment text, what actually feeds the pipeline
  attachment_names jsonb,          -- string[] of filenames received
  attachment_errors jsonb,         -- string[] of per-attachment extraction failures, surfaced in the UI

  -- triage
  suggested_line text,             -- keyword-guessed product line; underwriter can override
  status text not null default 'pending', -- 'pending' | 'processed' | 'dismissed'
  submission_id bigint references uw_submissions(id), -- set once promoted
  processed_at timestamptz
);

create index if not exists idx_uw_inbound_status on uw_inbound_submissions (status, created_at desc);
create index if not exists idx_uw_inbound_created_at on uw_inbound_submissions (created_at desc);
