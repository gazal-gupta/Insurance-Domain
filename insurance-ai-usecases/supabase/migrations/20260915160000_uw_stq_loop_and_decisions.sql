-- The broker loop and the underwriter's decision.
--
-- Two things the accelerator was missing to be an underwriting workflow rather
-- than an analysis tool: a record of what was asked of the broker, and a record
-- of what the underwriter decided and whether they overrode the AI.
--
-- The second is the governance one. "The AI recommends, the human decides" is
-- only true if the human's decision is captured with the same rigour as the
-- recommendation — including when it differs, and why.

create table if not exists uw_stq_broker_requests (
  id bigserial primary key,
  created_at timestamptz default now(),
  stq_run_id bigint references uw_stq_runs(id) not null,
  submission_ref text not null,
  -- The itemised asks, each with the finding that raised it.
  items jsonb not null default '[]'::jsonb,
  -- Rendered text, so what was actually sent is retained rather than re-derived
  -- from items that may since have been recomputed.
  request_text text,
  status text not null default 'open',  -- open | answered | closed
  answered_at timestamptz,
  -- Files the broker sent back.
  reply_files jsonb not null default '[]'::jsonb,
  -- The run produced by re-assessing after the reply.
  reassessed_run_id bigint references uw_stq_runs(id)
);

create index if not exists idx_uw_stq_broker_requests_run on uw_stq_broker_requests (stq_run_id);
create index if not exists idx_uw_stq_broker_requests_status on uw_stq_broker_requests (status);

create table if not exists uw_stq_decisions (
  id bigserial primary key,
  created_at timestamptz default now(),
  stq_run_id bigint references uw_stq_runs(id) not null,
  submission_ref text not null,

  -- What the workbench recommended, captured at decision time so a later
  -- re-run cannot rewrite what the underwriter was actually looking at.
  ai_recommendation text,
  ai_composite_score numeric,
  ai_quote_status text,

  -- What the human decided.
  decision text not null,           -- Approve | Amend | Refer | Decline
  decided_by text,
  rationale text,

  -- Set in code by comparing the two, never supplied by the client: an
  -- override that can be reported as agreement is not a control.
  override_flag boolean not null default false,
  override_reason text,

  -- For Amend: what the underwriter changed the price to.
  amended_premium numeric,

  -- The dossier as it stood when the decision was taken. A decision without
  -- the evidence it was based on cannot be reviewed afterwards.
  dossier_snapshot jsonb
);

create index if not exists idx_uw_stq_decisions_run on uw_stq_decisions (stq_run_id);
create index if not exists idx_uw_stq_decisions_override on uw_stq_decisions (override_flag);
