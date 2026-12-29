import "./_load-env";

/**
 * Applies `supabase/bundle.sql` to a database, then proves it took.
 *
 *   npm run db:apply
 *
 * The documented route until now was: run `npm run db:bundle`, open the
 * Supabase SQL editor, paste a thousand lines, press run, hope. That is four
 * manual steps before anybody sees a saved run, and the failure mode is the
 * quiet one — a paste that ran halfway leaves a half-migrated database, and
 * every read in this workbench is guarded to degrade rather than crash, so what
 * you see afterwards is an empty dashboard rather than an error.
 *
 * So this script does the applying, and then does what a paste cannot:
 *
 *  1. **It applies the bundle twice.** Every migration here is written to be
 *     re-appliable and `verify:migrations` asserts that statically, but only
 *     Postgres can settle whether Postgres agrees. A second clean pass is the
 *     evidence.
 *  2. **It counts what exists afterwards**, and names the tables the workbench
 *     needs but cannot find. A connection string that reaches the wrong
 *     database answers every query cheerfully.
 *  3. **It stops at the first error** rather than carrying on, because a
 *     bundle that failed in the middle is the state this script exists to
 *     prevent.
 *
 * Connection string: Supabase → Project settings → Database → Connection
 * string → URI, with the password filled in. Put it in .env.local as
 * DATABASE_URL. It is a different thing from the service-role key the app
 * uses: this one is direct Postgres, for schema changes only.
 */

import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

/** Tables the workbench reads or writes. A missing one has a cost, named here. */
const REQUIRED_TABLES: { table: string; cost: string }[] = [
  { table: "uw_stq_runs", cost: "the transaction ledger, the Decision Centre queue and every cycle-time figure" },
  { table: "uw_stq_decisions", cost: "the underwriter's decision, the override flag and the agreement rate" },
  { table: "uw_audit_log", cost: "the audit trail — which model saw what, on which run" },
  { table: "uw_stq_broker_requests", cost: "the broker loop: what was asked for and when" },
  { table: "uw_submissions", cost: "UC4's assessment pipeline" },
  { table: "uw_stq_baseline_observations", cost: "observed manual timings, which is what turns the saving from an assumption into a measurement" },
];

function psql(url: string, args: string[]): string {
  return execFileSync("psql", [url, "-v", "ON_ERROR_STOP=1", ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function main(): void {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("No DATABASE_URL.\n");
    console.error("  Supabase → Project settings → Database → Connection string → URI,");
    console.error("  with your database password filled in. Put it in .env.local:\n");
    console.error("    DATABASE_URL=postgresql://postgres:<password>@db.<ref>.supabase.co:5432/postgres\n");
    console.error("This is the direct Postgres connection, used only to apply the schema.");
    console.error("The app itself uses NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
    process.exit(1);
  }

  const bundle = path.join(process.cwd(), "supabase", "bundle.sql");
  if (!existsSync(bundle)) {
    console.error(`No ${bundle}. Run: npm run db:bundle`);
    process.exit(1);
  }

  try {
    psql(url, ["-tAq", "-c", "select 1"]);
  } catch (err) {
    console.error("Could not connect.\n");
    console.error(err instanceof Error ? err.message : String(err));
    console.error("\nTwo things this is usually:");
    console.error("  - the password in the URI (it is the database password, not the service-role key);");
    console.error("  - the host. New Supabase projects publish db.<ref>.supabase.co over IPv6 only, so on an");
    console.error("    IPv4-only network it will not resolve. Use the Session pooler string from the same");
    console.error("    page — same database, IPv4 route.");
    process.exit(1);
  }

  console.log("Applying supabase/bundle.sql…");
  try {
    psql(url, ["-q", "-f", bundle]);
  } catch (err) {
    console.error("\nThe bundle failed. Nothing further was attempted, so the database is where the failure left it.");
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
  console.log("  applied.");

  // The claim every migration here makes about itself, tested rather than
  // trusted: a second application must be a no-op.
  console.log("Applying it a second time, because re-appliable is a claim until Postgres accepts it twice…");
  try {
    psql(url, ["-q", "-f", bundle]);
  } catch (err) {
    console.error("\nThe second application failed, so a migration in the bundle is not idempotent.");
    console.error("That matters: the bundle runs in one transaction, and the first statement that cannot");
    console.error("be re-run aborts everything after it.");
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
  console.log("  applied again, cleanly.");

  const present = new Set(
    psql(url, [
      "-tAq",
      "-c",
      "select table_name from information_schema.tables where table_schema = 'public'",
    ])
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
  );

  const missing = REQUIRED_TABLES.filter((t) => !present.has(t.table));

  console.log(`\n${present.size} table(s) in the public schema.`);
  if (missing.length > 0) {
    console.error(`\n${missing.length} table(s) the workbench needs are not there:`);
    for (const m of missing) console.error(`  - ${m.table} — without it you lose ${m.cost}.`);
    console.error("\nA connection string pointing at the wrong database answers every query cheerfully.");
    process.exit(1);
  }

  console.log("Every table the workbench needs is present.\n");
  console.log("Next:");
  console.log("  1. Put NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local (Project settings → API).");
  console.log("  2. npm run check          — confirms the app can see the schema.");
  console.log("  3. npm run dev            — in one terminal.");
  console.log("  4. npm run seed:demo      — in another, to fill the ledger and the dashboards.");
}

main();
