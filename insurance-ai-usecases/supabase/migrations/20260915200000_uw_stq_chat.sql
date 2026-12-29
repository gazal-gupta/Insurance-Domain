-- Copilot conversations against a Submission-to-Quote run.
--
-- uw_chat_messages keys on submission_id (uw_submissions), and an STQ run does
-- not create a row there — the same mismatch that orphaned the audit rows. A
-- separate table rather than another nullable column on the old one: the two
-- conversations are about different things and a query for "this run's chat"
-- should not have to filter out the other kind.

create table if not exists uw_stq_chat_messages (
  id bigserial primary key,
  created_at timestamptz default now(),
  stq_run_id bigint references uw_stq_runs(id) not null,
  role text not null,
  content text not null
);

create index if not exists idx_uw_stq_chat_run on uw_stq_chat_messages (stq_run_id, created_at);
