-- Structured submission intake, and the underwriting memo.
--
-- A submission's attachments are now parsed rather than flattened: loss runs
-- and schedules of values become records with figures totalled in code. Those
-- totals are stored so the assessment can be re-read later without re-parsing
-- the spreadsheet — and, more importantly, so the figure an underwriter saw is
-- the figure that is on the record.

create table if not exists uw_submission_intakes (
  id bigserial primary key,
  created_at timestamptz default now(),
  submission_id bigint references uw_submissions(id),
  product_line text,

  -- One row per attachment with its classification, so a mis-routed document
  -- is visible after the fact rather than only at the moment of upload.
  documents jsonb not null default '[]'::jsonb,

  -- Parsed structures. Records are kept alongside the summaries because a
  -- disputed total has to be checkable against the rows it came from.
  loss_runs jsonb not null default '[]'::jsonb,
  schedules jsonb not null default '[]'::jsonb,
  acord_forms jsonb not null default '[]'::jsonb,

  -- Totals computed in code, denormalised for querying a book by exposure.
  total_claim_count integer,
  total_incurred numeric,
  location_count integer,
  total_tiv numeric,
  top_five_concentration_pct numeric,

  -- Documents whose classification was too weak to route automatically.
  needs_review_count integer not null default 0,
  narrative_length integer
);

comment on table uw_submission_intakes is
  'Parsed broker attachments. Every figure here was read from a cell and totalled in code, never produced by a model.';

create index if not exists idx_uw_intakes_submission on uw_submission_intakes (submission_id);
create index if not exists idx_uw_intakes_created_at on uw_submission_intakes (created_at desc);

-- The underwriting memo is a rendering of the assessment, stored with it.
alter table uw_submissions
  add column if not exists uw_memo jsonb,
  add column if not exists uw_memo_text text,
  add column if not exists intake_id bigint references uw_submission_intakes(id);

comment on column uw_submissions.uw_memo is
  'Structured underwriting file memo. Every figure in it is supplied by code from this row; the model composes prose only.';
