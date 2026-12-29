-- Row Level Security on the tables added after 20261011090000 ran: the claims
-- Notification-to-Settlement case store and the fraud entity index. Same rule
-- as that migration — server-only access with the service-role key, so RLS on
-- with no policies closes them to the public anon key and changes nothing for
-- the app. Guarded per table so the bundle stays re-runnable.
do $guard$
declare
  t text;
begin
  foreach t in array array['claim_nts_runs','claim_nts_case_events','fraud_claim_entities']
  loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table public.%I enable row level security', t);
    end if;
  end loop;
end
$guard$;
