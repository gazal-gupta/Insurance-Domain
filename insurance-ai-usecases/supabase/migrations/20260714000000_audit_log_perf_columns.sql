-- Persist per-call performance telemetry on audit_log so the workbench's
-- Pipeline Performance panel can be pulled directly from audit_log instead
-- of only the in-memory pipeline response.

alter table audit_log
  add column duration_ms integer,
  add column tokens integer,
  add column cost_usd numeric default 0;
