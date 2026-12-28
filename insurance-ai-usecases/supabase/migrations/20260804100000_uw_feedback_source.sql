-- Separate real underwriter signal from data that was inserted to exercise the
-- code.
--
-- The feedback loop is the workbench's own false-positive detector: override
-- rate by decision band, and which rules underwriters judge misapplied. That
-- only means something if every row came from a human reviewing a real
-- recommendation. Until now the table has held hand-inserted rows used to
-- develop the statistics and the calibration prompt, and nothing distinguished
-- them — so the calibration analysis was reading fabricated signal and
-- reporting it in the same voice it would report the real thing.
--
-- `source` makes the distinction explicit and queryable. Statistics and
-- calibration read 'underwriter' rows only.

alter table uw_decision_feedback
  add column source text not null default 'underwriter';

alter table uw_decision_feedback
  add constraint uw_feedback_source_chk check (source in ('underwriter', 'seed'));

comment on column uw_decision_feedback.source is
  'underwriter = recorded by a human reviewing a real recommendation and is calibration signal; seed = inserted to exercise the code and must be excluded from statistics and calibration.';

-- Every row existing at this point was inserted on 2026-07-30 within a
-- 25-second window, against two submissions, under invented underwriter names.
-- None of it is real signal.
update uw_decision_feedback set source = 'seed';

create index idx_uw_feedback_source on uw_decision_feedback (source);
