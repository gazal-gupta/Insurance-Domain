-- Process map and the process KPIs.
--
-- The dossier answers what was concluded; the process map answers how it was
-- reached — which step ran, why it is code or a model, what went in and what
-- came out. It is stored rather than re-derived because the code that produced
-- a run in September is not the code that will be running when someone asks
-- about that run in March.
--
-- The three KPI columns are denormalised out of the dossier for the same reason
-- the others were: the dashboard should not open a jsonb document per row.

alter table uw_stq_runs
  add column if not exists process_map jsonb,
  add column if not exists process_map_text text,
  add column if not exists submission_to_triage_ms integer,
  add column if not exists accelerated_path boolean;

create index if not exists idx_uw_stq_runs_accelerated on uw_stq_runs (accelerated_path);
