-- Links audit rows to the submission they produced.
--
-- The agents necessarily run before the submission row exists, so every audit
-- row was being written with submission_id = null and could never be joined
-- back to its decision. A run_id is now generated at the start of a pipeline
-- run and stamped on each agent call; once the submission is inserted, the
-- rows carrying that run_id are backfilled with its id.

alter table uw_audit_log
  add column if not exists run_id uuid;

create index if not exists idx_uw_audit_log_run_id on uw_audit_log (run_id);
