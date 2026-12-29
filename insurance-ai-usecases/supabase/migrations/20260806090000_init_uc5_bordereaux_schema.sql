-- UC5 Delegated Authority / Bordereaux Intelligence — initial schema.
-- Spec: docs/UC5-bordereaux-spec.md section 6.
--
-- Every table is prefixed `dab_` (delegated authority bordereaux) so nothing
-- collides with UC1's unprefixed tables or UC3/UC4's in the same schema.
--
-- Two of UC5's design rules are enforced here as check constraints rather than
-- left to application code, because both are the kind of rule that erodes:
--
--   1. A cell-scoped finding must carry its cell coordinates. A citation in
--      this use case IS the coordinate; a finding that has lost it cannot be
--      verified and must not be storable.
--   2. A binder_breach finding must name the binder term it breached. A breach
--      allegation against a coverholder without a clause behind it is exactly
--      the fabrication the deterministic breach detector exists to prevent.
--
-- `run_id` and `source` are present from the first migration, not retrofitted:
-- UC4 needed two later migrations to add them and had to backfill.

-- ---------------------------------------------------------------------------
-- Binders — ground truth for every breach
-- ---------------------------------------------------------------------------

create table if not exists dab_binders (
  id bigserial primary key,
  created_at timestamptz default now(),
  programme_id text not null,            -- BinderConfig.id
  umr text,                              -- unique market reference
  coverholder_name text not null,
  binder_reference text,
  period_start date,
  period_end date,
  document_name text,
  document_pages integer,
  run_id uuid,                           -- the extraction run that produced the terms
  source text not null default 'real',
  constraint dab_binders_source_chk check (source in ('real', 'seed'))
);

comment on column dab_binders.source is
  'real = parsed from a document supplied for processing; seed = synthetic specimen written to exercise the code, and excluded from any statistic.';

create table if not exists dab_binder_terms (
  id bigserial primary key,
  binder_id bigint not null references dab_binders(id) on delete cascade,
  kind text not null,
  -- value carries the machine-readable form, whatever its shape (number, ISO
  -- code, date, or a list of them). value_number is denormalised for the
  -- numeric kinds so limit/cap comparisons stay in SQL.
  value jsonb not null,
  value_number numeric,
  currency text,
  clause_ref text,
  clause_quote text,
  page integer,
  -- false = the quote could not be located in the source document. An
  -- unverified term is blocked from use, never shown with a caveat: a
  -- fabricated limit produces fabricated breaches against a real coverholder.
  verified boolean not null default false,
  created_at timestamptz default now(),
  constraint dab_binder_terms_kind_chk check (kind in (
    'limit', 'sum_insured_max', 'deductible_min', 'territory',
    'class_of_business', 'excluded_trade', 'period', 'epi', 'gpil',
    'aggregate_cap', 'commission', 'reporting_deadline'
  ))
);

-- ---------------------------------------------------------------------------
-- Files — one row per bordereau submitted
-- ---------------------------------------------------------------------------

create table if not exists dab_files (
  id bigserial primary key,
  created_at timestamptz default now(),
  binder_id bigint references dab_binders(id),
  programme_id text not null,
  coverholder_name text,
  bordereau_type text not null,
  -- The cumulative/incremental distinction is the single most consequential
  -- fact about a claims bordereau: cumulative files restate paid-to-date every
  -- period, so summing them double-counts and a recurring risk reference is
  -- legitimate rather than a duplicate. Detected by the profiler, defaulted to
  -- 'unknown' so nothing can silently assume.
  basis text not null default 'unknown',
  period_start date,
  period_end date,
  received_at timestamptz,
  due_at timestamptz,
  days_late integer,
  file_name text,
  sheet_name text,
  header_row_index integer,
  data_start_row_index integer,
  row_count integer,
  valid_row_count integer,
  failed_row_pct numeric,
  currencies text[],
  has_merged_header_cells boolean,
  hidden_columns text[],
  mapping_status text,
  -- The acceptance decision, made in code mid-pipeline (spec section 5) and
  -- stored so it is queryable without replaying the pipeline.
  decision text,
  decision_reasons jsonb,
  run_id uuid,
  processing_time_ms integer,
  total_tokens integer,
  source text not null default 'real',
  constraint dab_files_type_chk check (bordereau_type in (
    'risk', 'premium', 'claims', 'technical_account'
  )),
  constraint dab_files_basis_chk check (basis in ('cumulative', 'incremental', 'unknown')),
  constraint dab_files_mapping_status_chk check (mapping_status is null or mapping_status in (
    'proposed', 'validated', 'human_confirmed'
  )),
  constraint dab_files_decision_chk check (decision is null or decision in (
    'Rejected — cannot process',
    'Rejected — returned to coverholder',
    'Accepted with exceptions — escalate',
    'Accepted with queries',
    'Accepted clean'
  )),
  constraint dab_files_source_chk check (source in ('real', 'seed'))
);

-- ---------------------------------------------------------------------------
-- Rows — the normalised bordereau
-- ---------------------------------------------------------------------------

create table if not exists dab_rows (
  id bigserial primary key,
  file_id bigint not null references dab_files(id) on delete cascade,
  -- 1-based, as the user sees it in Excel, not the 0-based array index.
  source_row integer not null,
  risk_reference text,
  claim_reference text,
  insured_name text,
  -- data: normalised, CRS-v5.2-keyed values used by every downstream agent.
  data jsonb not null default '{}'::jsonb,
  -- raw: the pre-normalisation strings, keyed by SOURCE column. This is what
  -- cell-citation verification re-reads, so a finding can be checked without
  -- reopening the workbook — and so the check catches a normalisation bug as
  -- well as a fabrication.
  raw jsonb not null default '{}'::jsonb,
  valid boolean not null default true
);

create unique index if not exists idx_dab_rows_file_source_row on dab_rows (file_id, source_row);

-- ---------------------------------------------------------------------------
-- Column mappings — learned per coverholder, reused next period
-- ---------------------------------------------------------------------------

create table if not exists dab_column_mappings (
  id bigserial primary key,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  coverholder_name text not null,
  programme_id text not null,
  bordereau_type text not null,
  source_header text not null,
  crs_field_id text,
  verdict text not null,
  confidence numeric,
  rationale text,
  confirmed_by_human boolean not null default false,
  times_seen integer not null default 1,
  last_file_id bigint references dab_files(id) on delete set null,
  constraint dab_column_mappings_verdict_chk check (verdict in (
    'accepted', 'rejected_by_validator', 'needs_human', 'confirmed_by_human'
  ))
);

-- One remembered mapping per header per coverholder per bordereau type: next
-- period's file reuses it, and any divergence from it is itself reportable.
create unique index if not exists idx_dab_column_mappings_key
  on dab_column_mappings (coverholder_name, programme_id, bordereau_type, source_header);

-- ---------------------------------------------------------------------------
-- Findings
-- ---------------------------------------------------------------------------

create table if not exists dab_findings (
  id bigserial primary key,
  created_at timestamptz default now(),
  file_id bigint not null references dab_files(id) on delete cascade,
  row_id bigint references dab_rows(id) on delete cascade,
  binder_term_id bigint references dab_binder_terms(id) on delete set null,
  type text not null,
  severity text not null,
  scope text not null,
  message text not null,
  rule_id text,
  -- The cell citation. sheet/source_row/source_column locate it; raw_value is
  -- the value as it appeared before normalisation, which is what verification
  -- compares against.
  sheet text,
  source_row integer,
  source_column text,
  raw_value text,
  support text not null default 'verified',
  support_reason text,
  constraint dab_findings_type_chk check (type in (
    'mapping', 'data_quality', 'binder_breach', 'accumulation',
    'sanctions', 'tax', 'reconciliation', 'timeliness', 'outcome'
  )),
  constraint dab_findings_severity_chk check (severity in ('critical', 'major', 'minor', 'info')),
  constraint dab_findings_scope_chk check (scope in ('cell', 'row', 'file', 'programme')),
  constraint dab_findings_support_chk check (support in ('verified', 'weak', 'blocked')),
  -- Design rule 1: a cell-scoped finding cannot exist without its coordinates.
  constraint dab_findings_cell_ref_chk check (
    scope <> 'cell'
    or (sheet is not null and source_row is not null and source_column is not null)
  ),
  -- Design rule 2: a breach must name the term it breached.
  constraint dab_findings_breach_term_chk check (
    type <> 'binder_breach' or binder_term_id is not null
  ),
  -- A weak finding must say why; "weak" with no reason is unreadable to the
  -- person deciding whether to act on it.
  constraint dab_findings_weak_reason_chk check (
    support <> 'weak' or support_reason is not null
  )
);

comment on constraint dab_findings_breach_term_chk on dab_findings is
  'A breach allegation against a coverholder must resolve to a binder term with its clause text. Enforced here because this is the rule the whole use case rests on.';

-- ---------------------------------------------------------------------------
-- Audit log and copilot
-- ---------------------------------------------------------------------------

create table if not exists dab_audit_log (
  id bigserial primary key,
  created_at timestamptz default now(),
  -- null at write time: agents run before the file row exists. run_id is the
  -- join key until file_id is backfilled after insert.
  file_id bigint references dab_files(id) on delete cascade,
  run_id uuid,
  agent_name text,
  input_summary text,
  prompt_sent text,
  model_output jsonb,
  provider text,
  model text,
  guardrail_triggered boolean,
  duration_ms integer,
  tokens integer
);

create table if not exists dab_chat_messages (
  id bigserial primary key,
  created_at timestamptz default now(),
  file_id bigint references dab_files(id) on delete cascade,
  role text,
  content text
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index if not exists idx_dab_binders_programme on dab_binders (programme_id);
create index if not exists idx_dab_binders_coverholder on dab_binders (coverholder_name);
create index if not exists idx_dab_binder_terms_binder on dab_binder_terms (binder_id, kind);
create index if not exists idx_dab_files_binder on dab_files (binder_id);
create index if not exists idx_dab_files_created_at on dab_files (created_at desc);
create index if not exists idx_dab_files_coverholder on dab_files (coverholder_name, period_start);
create index if not exists idx_dab_files_source on dab_files (source);
create index if not exists idx_dab_rows_file on dab_rows (file_id);
create index if not exists idx_dab_rows_risk_reference on dab_rows (risk_reference);
create index if not exists idx_dab_rows_claim_reference on dab_rows (claim_reference);
create index if not exists idx_dab_findings_file on dab_findings (file_id, severity);
create index if not exists idx_dab_findings_row on dab_findings (row_id);
create index if not exists idx_dab_findings_term on dab_findings (binder_term_id);
create index if not exists idx_dab_audit_log_run_id on dab_audit_log (run_id);
create index if not exists idx_dab_audit_log_file_id on dab_audit_log (file_id);
create index if not exists idx_dab_chat_messages_file_id on dab_chat_messages (file_id, created_at);
