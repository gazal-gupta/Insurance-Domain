-- Atomic submission reference allocation.
--
-- The route previously allocated a reference by reading the ledger's current
-- highest ref in application code, computing "+1" in TypeScript, and only
-- inserting the row many minutes later once the pipeline finished. Two
-- uploads started close together read the same highest ref and produced the
-- same "next" one — Postgres never saw two requests racing, only two
-- identical inserts, minutes apart. A sequence makes the allocation itself
-- atomic: nextval() is safe under concurrency by construction, and it never
-- reuses a number even if the run that held it is later deleted, which is
-- the same guarantee the old highest-ref scan was trying to give by hand.
--
-- Sample-pack runs are unaffected: they take their fixed marketRef
-- (UK-PROP-2026-01/02/03) directly and never call this function, so the demo
-- book can still run the same pack — and the same ref — more than once.
create sequence if not exists uw_stq_submission_ref_seq;

-- Seed (and re-seed, harmlessly) the sequence from the ledger's current
-- highest allocated ref, so a database that already has real rows in it
-- does not start handing out numbers already in use. Only ever moves the
-- sequence forward — greatest() against its own current value means
-- re-running this migration can never step it backward.
do $seed$
begin
  perform setval(
    'uw_stq_submission_ref_seq',
    greatest(
      (select coalesce(max(nullif(regexp_replace(submission_ref, '^UK-PROP-2026-', ''), submission_ref)::integer), 0)
       from uw_stq_runs
       where submission_ref ~ '^UK-PROP-2026-[0-9]+$'),
      (select last_value from uw_stq_submission_ref_seq)
    )
  );
end;
$seed$;

create or replace function uw_stq_allocate_submission_ref()
returns text
language sql
as $$
  select 'UK-PROP-2026-' || lpad(nextval('uw_stq_submission_ref_seq')::text, 2, '0');
$$;
