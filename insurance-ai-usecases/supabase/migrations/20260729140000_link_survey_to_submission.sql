-- Links a submission to the survey report analysis that fed its risk scoring.
--
-- The reverse link (uw_survey_analyses.submission_id) already exists and is
-- populated after the submission row is created; this forward link makes the
-- submission self-describing — reading one row tells you whether survey
-- evidence was used and which analysis it came from.

alter table uw_submissions
  add column if not exists survey_analysis_id bigint references uw_survey_analyses(id),
  add column if not exists survey_findings jsonb;

create index if not exists idx_uw_submissions_survey_analysis on uw_submissions (survey_analysis_id);
