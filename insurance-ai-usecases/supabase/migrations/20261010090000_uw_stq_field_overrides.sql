-- An underwriter overriding a value the workbench read from the documents.
--
-- Append-only, like a decision: one row per overridden field, naming the run it
-- disagreed with and the run it produced. The override itself is applied by
-- running the submission again; both runs are kept, so "what did the documents
-- say, and what did the underwriter change" is answerable from the record.
create table if not exists uw_stq_field_overrides (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  stq_run_id bigint not null references uw_stq_runs(id) on delete cascade,
  new_stq_run_id bigint references uw_stq_runs(id) on delete set null,
  submission_ref text,
  field text not null,
  scope text not null,
  location_index integer,
  location_ref text,
  previous_value text,
  new_value text not null,
  reason text not null,
  overridden_by text not null
);

create index if not exists idx_uw_stq_field_overrides_run on uw_stq_field_overrides (stq_run_id);
