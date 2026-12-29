-- Admin Studio: every change to a line's Submission-to-Quote configuration is a
-- new, append-only version. The shipped JSON under data/underwriting-workbench/
-- stq/ stays the default; the latest row here, when there is one, is what runs
-- use. Nothing is updated or deleted, so "what were the thresholds when that
-- quote was priced" is answerable and a rollback is just a new version.
create table if not exists uw_stq_config_versions (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  line_id text not null,
  version integer not null,
  config jsonb not null,
  changed_sections text[] not null default '{}',
  changed_by text not null,
  reason text not null
);

create unique index if not exists ux_uw_stq_config_line_version
  on uw_stq_config_versions (line_id, version);
create index if not exists idx_uw_stq_config_line_created
  on uw_stq_config_versions (line_id, created_at desc);
