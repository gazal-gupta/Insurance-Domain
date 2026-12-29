-- Joins Submission-to-Quote audit rows to the run they belong to.
--
-- uw_audit_log.submission_id references uw_submissions, and a Submission-to-Quote
-- run does not create a row there — it creates a uw_stq_runs row. So every
-- agent call made by an STQ run was being written with submission_id = null and
-- could never be joined back to the dossier it produced.
--
-- This is the same defect migration 20260730160000 fixed for the assessment
-- pipeline, reintroduced by a second pipeline writing to the same table. The
-- run_id correlation added there is reused: rows are written with it during the
-- run, and backfilled with the STQ run's id once that row exists.

alter table uw_audit_log
  add column if not exists stq_run_id bigint references uw_stq_runs(id);

create index if not exists idx_uw_audit_log_stq_run_id on uw_audit_log (stq_run_id);

-- run_id is how a row is found before its run exists, so it needs an index too:
-- the backfill queries by it on every run.
create index if not exists idx_uw_audit_log_run_id on uw_audit_log (run_id);
