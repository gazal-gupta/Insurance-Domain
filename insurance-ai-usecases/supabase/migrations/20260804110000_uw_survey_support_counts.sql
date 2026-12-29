-- Persist the second citation guardrail's results alongside the first.
--
-- blocked_count already records findings whose quote could not be located in
-- the survey — a fabricated citation. These columns record the other failure:
-- the quote was genuine, but it did not state the claim written from it. They
-- are counted separately because they say different things about the run. A
-- high blocked_count means the model is inventing text; a high
-- unsupported_count means it is over-reading text that is really there.

alter table uw_survey_analyses
  add column if not exists unsupported_count integer not null default 0,
  add column if not exists weak_count integer not null default 0,
  add column if not exists support_check_skipped boolean not null default false;

comment on column uw_survey_analyses.unsupported_count is
  'Findings dropped because the verified quote did not support the claim (as opposed to blocked_count, where the quote itself could not be found).';
comment on column uw_survey_analyses.weak_count is
  'Findings shown but flagged: the quote supports only part of the claim.';
comment on column uw_survey_analyses.support_check_skipped is
  'True when the independent support check could not run, so kept findings were not re-checked.';
