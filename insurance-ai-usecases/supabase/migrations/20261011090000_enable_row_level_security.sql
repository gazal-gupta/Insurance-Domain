-- Row Level Security on every table this repo creates.
--
-- The application reads and writes only from the server, with the service-role
-- key, which bypasses RLS. Nothing uses the anon key (lib/supabase/client.ts is
-- not imported anywhere). Enabling RLS with no policies therefore changes
-- nothing for the workbench and closes every table to the anon and
-- authenticated keys — which are public by design, since the anon key ships to
-- browsers. Add a policy only when a browser genuinely needs to read a table.
--
-- Guarded per table so the bundle stays re-runnable and a table a later
-- migration has not created yet is skipped rather than failing the bundle.
do $guard$
declare
  t text;
begin
  foreach t in array array['audit_log','chat_messages','claim_nts_case_events','claim_nts_runs','cyber_audit_log','cyber_chat_messages','cyber_submissions','dab_audit_log','dab_binder_terms','dab_binders','dab_chat_messages','dab_column_mappings','dab_files','dab_findings','dab_rows','eval_results','eval_runs','fnol_claims','fnol_photos','fraud_audit_log','fraud_backtest_runs','fraud_chat_messages','fraud_claim_entities','fraud_claims','fraud_entity_connections','fraud_gold_test_cases','human_review_requests','payment_requests','uw_audit_log','uw_chat_messages','uw_decision_feedback','uw_inbound_submissions','uw_stq_baseline_observations','uw_stq_broker_chases','uw_stq_broker_requests','uw_stq_chat_messages','uw_stq_config_versions','uw_stq_decisions','uw_stq_field_overrides','uw_stq_run_documents','uw_stq_runs','uw_submission_intakes','uw_submissions','uw_survey_analyses']
  loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table public.%I enable row level security', t);
    end if;
  end loop;
end
$guard$;
