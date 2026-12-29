-- Persist the two document kinds the intake layer now structures.
--
-- Survey reports and financial statements were classified and then flattened to
-- narrative text, which meant the property appetite rules that depend on them
-- (MC-1..MC-10 on protection, AD-2 and AD-6 on unrepaired damage and
-- violations) could only be applied by a model reading prose. They are parsed
-- now, so the parsed form has to survive alongside the loss runs and schedules
-- — otherwise a submission processed from a stored intake silently loses them.

alter table uw_submission_intakes
  add column if not exists survey_reports jsonb not null default '[]'::jsonb,
  add column if not exists financials jsonb not null default '[]'::jsonb;
