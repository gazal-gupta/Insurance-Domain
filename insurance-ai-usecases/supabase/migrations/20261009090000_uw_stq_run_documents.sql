-- The broker's original files, kept with the run that read them, so the review
-- step can show a document beside the fields extracted from it.
--
-- Files live in a private Supabase Storage bucket and are only ever handed out
-- as short-lived signed links. They are kept for as long as the run is: there
-- is no separate retention rule yet, and the screen says so.
create table if not exists uw_stq_run_documents (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  stq_run_id bigint not null references uw_stq_runs(id) on delete cascade,
  run_id uuid,
  file_name text not null,
  kind text,
  mime_type text,
  size_bytes integer not null,
  sha256 text not null,
  storage_path text not null
);

create index if not exists idx_uw_stq_run_documents_run on uw_stq_run_documents (stq_run_id);

-- The bucket, private. Guarded because plain Postgres (CI, a local database)
-- has no storage schema; there the table above still applies and uploads
-- report that storage is unavailable rather than failing the bundle.
do $guard$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public)
    values ('stq-documents', 'stq-documents', false)
    on conflict (id) do nothing;
  end if;
end;
$guard$;
