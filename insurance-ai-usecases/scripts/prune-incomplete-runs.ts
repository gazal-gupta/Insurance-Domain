import "./_load-env";

/**
 * Removes seeded runs that never reached a dossier.
 *
 * A run that failed part-way still occupies a row in the ledger, and a ledger
 * read by an audience is a claim about a book of business — a column of
 * abandoned attempts says something about the workbench that is not true.
 *
 * Deleting decision records is not a thing to do casually, so this refuses
 * several times over:
 *
 * 1. **Synthetic rows only.** `is_synthetic` is false for anything that ran
 *    against real documents. A real run is never touched, whatever state it is
 *    in, because a failed assessment of a real submission is itself a record
 *    somebody may need.
 * 2. **Incomplete rows only.** A run that produced a dossier is kept even if
 *    its dossier is partial: `deterministic_only` is a result, not a failure,
 *    and the whole point of that label is that it stands on the record.
 * 3. **It prints what it would do and stops.** `--apply` is required, and
 *    nothing is deleted without it.
 * 4. **It names each row it removes**, so the deletion itself leaves a trace
 *    in your terminal rather than happening silently.
 *
 * Dependent rows go first — decisions, broker requests and audit rows all
 * reference the run, and a database with foreign keys would refuse the parent
 * delete anyway. Doing it in that order means a partial failure leaves orphans
 * rather than a run whose evidence has been removed from under it.
 *
 * Usage:
 *   npm run prune:runs            # what would be removed, and nothing else
 *   npm run prune:runs -- --apply # remove them
 */

import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";

interface Row {
  id: number;
  created_at: string;
  submission_ref: string | null;
  state: string | null;
  validation_verdict: string | null;
  is_synthetic: boolean | null;
}

/**
 * Whether a row is an abandoned attempt rather than a result.
 *
 * A run that reached a verdict produced a dossier, and a dossier is a result
 * even when it is partial. Anything with no verdict never got that far.
 */
function isIncomplete(r: Row): boolean {
  return !r.validation_verdict;
}

async function main(): Promise<void> {
  const apply = process.argv.includes("--apply");

  if (!isSupabaseConfigured()) {
    console.error("No database is configured, so there is no ledger to prune.");
    console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.");
    process.exit(1);
  }

  const { data, error } = await supabaseAdmin
    .from("uw_stq_runs")
    .select("id, created_at, submission_ref, state, validation_verdict, is_synthetic")
    .order("id", { ascending: true });

  if (error) {
    console.error(`Could not read the ledger: ${error.message}`);
    process.exit(1);
  }

  const rows = (data ?? []) as unknown as Row[];
  const synthetic = rows.filter((r) => r.is_synthetic === true);
  const real = rows.filter((r) => r.is_synthetic !== true);
  const doomed = synthetic.filter(isIncomplete);

  console.log(`\nLedger: ${rows.length} run(s) — ${synthetic.length} synthetic, ${real.length} real.`);
  if (real.some(isIncomplete)) {
    // Named rather than removed. Somebody has to decide about a real one.
    console.log(
      `${real.filter(isIncomplete).length} real run(s) are also incomplete and are NOT touched by this script.`
    );
  }

  if (doomed.length === 0) {
    console.log("No incomplete synthetic runs. Nothing to do.\n");
    return;
  }

  console.log(`\n${doomed.length} incomplete synthetic run(s)${apply ? "" : " would be removed"}:`);
  for (const r of doomed) {
    console.log(
      `  run ${String(r.id).padStart(4)}  ${r.submission_ref ?? "no reference"}  ${r.state ?? "no state"}  ${r.created_at.slice(0, 16).replace("T", " ")}`
    );
  }

  const keeping = synthetic.length - doomed.length;
  console.log(`\n${keeping} synthetic run(s) reached a dossier and are kept, partial ones included.`);

  if (!apply) {
    console.log("\nNothing was deleted. Re-run with --apply to remove them:");
    console.log("  npm run prune:runs -- --apply\n");
    return;
  }

  const ids = doomed.map((r) => r.id);

  // Dependants first: the run is what they explain, and a run removed from
  // under its own evidence is worse than evidence with no run.
  for (const [table, column] of [
    ["uw_stq_decisions", "stq_run_id"],
    ["uw_stq_broker_requests", "stq_run_id"],
    ["uw_audit_log", "stq_run_id"],
  ] as const) {
    const { error: e } = await supabaseAdmin.from(table).delete().in(column, ids);
    // A table this deployment does not have is not a reason to stop: the
    // migrations are applied as one bundle, but an older database may predate
    // one of these, and the parent delete still needs to happen.
    if (e) console.log(`  note: ${table} not cleared (${e.message})`);
  }

  const { error: e } = await supabaseAdmin.from("uw_stq_runs").delete().in("id", ids);
  if (e) {
    console.error(`\nDeletion failed: ${e.message}`);
    process.exit(1);
  }

  console.log(`\nRemoved ${ids.length} incomplete synthetic run(s) and their dependent rows.`);
  console.log("Re-seed with: npm run seed:demo\n");
}

void main();
