-- UC1 post-triage disposition phase: litigation propensity, settlement
-- recommendation, reserve review, and a human-approved payment queue.
-- Extends the claim lifecycle beyond Triaged: New -> Triaged -> In Review
-- -> Negotiating -> Settled -> Paid -> Closed (status stays free text, as
-- it already was — no enum constraint added, to match existing convention).

alter table fnol_claims
  add column if not exists litigation_band text,               -- LOW | MEDIUM | HIGH
  add column if not exists litigation_score numeric,            -- 0-100
  add column if not exists litigation_factors jsonb,             -- [{ factor, quote, weight }]
  add column if not exists settlement_recommended numeric,
  add column if not exists settlement_min numeric,
  add column if not exists settlement_max numeric,
  add column if not exists settlement_rationale text,
  add column if not exists reserve_revised numeric,
  add column if not exists reserve_revision_rationale text,
  add column if not exists disposition_status text default 'Not Started'; -- Not Started | Complete

-- Payment recommendations always land here first — nothing is ever marked
-- Paid by an agent. A human must move Pending Approval -> Approved (or
-- Rejected) via the workbench before Paid is ever set, and Paid itself is
-- a manual confirmation step, not a real funds transfer triggered by this
-- system.
create table if not exists payment_requests (
  id bigserial primary key,
  claim_id bigint references fnol_claims(id),
  amount numeric,
  payee text,
  payment_type text,             -- Interim Payment | Full Settlement | Recovery Disbursement
  reason text,
  recommended_by text default 'agent13_payment_recommendation',
  status text default 'Pending Approval', -- Pending Approval | Approved | Rejected | Paid
  approved_by text,
  approved_at timestamptz,
  rejection_reason text,
  created_at timestamptz default now()
);

create index if not exists idx_payment_requests_claim_id on payment_requests (claim_id);
create index if not exists idx_payment_requests_status on payment_requests (status);
