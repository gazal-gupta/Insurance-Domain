-- Persist per-call performance telemetry on audit_log so the workbench's
-- Pipeline Performance panel can be pulled directly from audit_log instead
-- of only the in-memory pipeline response.

alter table audit_log
  add column if not exists duration_ms integer,
  add column if not exists tokens integer,
  add column if not exists cost_usd numeric default 0;
