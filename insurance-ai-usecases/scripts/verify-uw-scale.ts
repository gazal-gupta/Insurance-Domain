/**
 * Checks that the scaled UC4 read paths return what the original ones did.
 *
 *   npx tsx scripts/verify-uw-scale.ts
 *
 * Three read paths were moved from "fetch a window, work in the application" to
 * indexed lookups and a database aggregate. Each kept its original
 * implementation as a fallback, which also makes it the reference here: on the
 * live book, the new path must agree with the old one wherever the old one was
 * still correct (i.e. while the book is smaller than its window).
 *
 * The logic checks run anywhere. The comparison checks need the database and
 * are reported as SKIPPED — not passed — when it cannot be reached.
 */

import "./_load-env";

import {
  normaliseApplicant,
  groupIdsByKey,
  fetchCandidateRowsByKey,
  fetchCandidateRowsByScan,
} from "../lib/underwriting-workbench/agents/internal-history";
import { rankWorklist } from "../lib/underwriting-workbench/agents/worklist";
import { loadWorklistIndexed, loadWorklistByScan } from "../lib/underwriting-workbench/agents/worklist-data";
import {
  summariseInApp,
  loadPortfolioFromDatabase,
  loadPortfolioInApp,
  PortfolioRow,
} from "../lib/underwriting-workbench/portfolio";
import { supabaseAdmin, isSupabaseConfigured } from "../lib/supabase/server";

let failures = 0;
let skipped = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}
function skip(name: string, why: string) {
  skipped++;
  console.log(`SKIP  ${name} — ${why}`);
}

function testLogic() {
  console.log("=== Logic (no database) ===");

  const groups = groupIdsByKey([
    { id: 1, applicant_name: "Al Noor Retail Group Ltd." },
    { id: 2, applicant_name: "AL NOOR RETAIL GROUP LIMITED" },
    { id: 3, applicant_name: "Northgate Foods plc" },
    { id: 4, applicant_name: "Ltd" },
  ]);
  check(
    "spelling variants of one applicant share a key, so keying them is one update",
    JSON.stringify(groups.get(normaliseApplicant("Al Noor Retail Group Ltd")!)) === "[1,2]",
    JSON.stringify(Array.from(groups))
  );
  check(
    "a name too short to normalise gets an empty key, so it stops being re-swept",
    JSON.stringify(groups.get("")) === "[4]"
  );
  check("the empty key can never match a real applicant", normaliseApplicant("") === null && normaliseApplicant("Ltd") === null);

  const rows: PortfolioRow[] = [
    { id: 1, created_at: "2026-01-01", industry: "Retail", composite_score: 70, appetite_decision: "Refer", applicant_name: "A", key_facts: [{ label: "TIV", value: "1" }, { label: "Sprinklers", value: "y" }] },
    { id: 2, created_at: "2026-01-02", industry: " Retail ", composite_score: 90, appetite_decision: "Accept", applicant_name: "B", key_facts: [{ label: "Sprinklers", value: "n" }] },
    { id: 3, created_at: "2026-01-03", industry: null, composite_score: 20, appetite_decision: "Decline", applicant_name: "C", key_facts: null },
    { id: 4, created_at: "2026-01-04", industry: "", composite_score: 50, appetite_decision: "Refer", applicant_name: "D", key_facts: [{ label: "TIV", value: "2" }] },
  ];
  const s = summariseInApp(rows);
  check(
    "industries are trimmed, blanks become Unknown, order is first appearance",
    JSON.stringify(s.industryConcentration) === JSON.stringify([{ name: "Retail", value: 2 }, { name: "Unknown", value: 2 }]),
    JSON.stringify(s.industryConcentration)
  );
  check(
    "key facts count per label; ties keep first-appearance order",
    JSON.stringify(s.keyFactFrequency) === JSON.stringify([{ name: "TIV", value: 2 }, { name: "Sprinklers", value: 2 }]),
    JSON.stringify(s.keyFactFrequency)
  );
  check(
    "decision mix percentages",
    JSON.stringify(s.decisionMix.map((d) => [d.name, d.value, d.pct])) ===
      JSON.stringify([["Accept", 1, 25], ["Refer", 2, 50], ["Decline", 1, 25]]),
    JSON.stringify(s.decisionMix)
  );
  check("an empty book does not divide by zero", summariseInApp([]).decisionMix.every((d) => d.pct === 0));
}

async function databaseReachable(): Promise<string | null> {
  if (!isSupabaseConfigured()) return "no database configured";
  try {
    const { error } = await supabaseAdmin.from("uw_submissions").select("id", { head: true, count: "exact" }).limit(1);
    return error ? `database error: ${error.message}` : null;
  } catch (err) {
    return `database unreachable: ${String(err).slice(0, 80)}`;
  }
}

const strip = <T extends { trendTruncated?: unknown; source?: unknown }>(x: T) => {
  const { trendTruncated, source, ...rest } = x;
  void trendTruncated;
  void source;
  return JSON.stringify(rest);
};

async function testAgainstDatabase() {
  console.log("\n=== New read paths against the originals (live book) ===");
  const names = [
    "portfolio: database aggregate equals the in-app aggregate",
    "history: indexed lookup equals the scan for every applicant",
    "history: no rows left unkeyed after a lookup",
    "worklist: indexed path returns the same queue in the same order",
  ];

  const unreachable = await databaseReachable();
  if (unreachable) {
    for (const n of names) skip(n, unreachable);
    return;
  }

  const { count } = await supabaseAdmin.from("uw_submissions").select("id", { head: true, count: "exact" });
  console.log(`  book size: ${count} submission(s)`);

  // --- portfolio ---
  const lines = [null, "property", "cyber"];
  let portfolioRan = false;
  for (const line of lines) {
    const fromDb = await loadPortfolioFromDatabase(line);
    if (!fromDb) {
      skip(names[0], "uw_portfolio_summary is not installed — apply the migration");
      break;
    }
    portfolioRan = true;
    const inApp = await loadPortfolioInApp(line);
    // The trend is capped on the database path, so compare it only when the
    // book fits inside the cap — beyond that the difference is the point.
    const comparable = fromDb.trendTruncated ? { ...fromDb, compositeTrend: [] } : fromDb;
    const reference = fromDb.trendTruncated ? { ...inApp, compositeTrend: [] } : inApp;
    check(`${names[0]} (${line ?? "all lines"})`, strip(comparable) === strip(reference), `total ${fromDb.total}`);
  }
  void portfolioRan;

  // --- history ---
  const scan = await fetchCandidateRowsByScan();
  const firstKey = scan?.map((r) => normaliseApplicant(r.applicant_name)).find((k): k is string => !!k);
  const probe = firstKey ? await fetchCandidateRowsByKey(firstKey) : null;
  if (!scan || !firstKey || !probe) {
    skip(names[1], !scan || !firstKey ? "no named submissions in the book" : "applicant_key column is not installed — apply the migration");
    skip(names[2], "depends on the check above");
  } else if ((count ?? 0) > 500) {
    skip(names[1], "book exceeds the scan's 500-row window, so the scan is no longer a valid reference");
    skip(names[2], "depends on the check above");
  } else {
    const keys = Array.from(new Set(scan.map((r) => normaliseApplicant(r.applicant_name)).filter((k): k is string => !!k)));
    let mismatches = 0;
    for (const key of keys) {
      const byKey = (await fetchCandidateRowsByKey(key)) ?? [];
      const byScan = scan.filter((r) => normaliseApplicant(r.applicant_name) === key);
      const a = byKey.map((r) => r.id).sort((x, y) => x - y).join(",");
      const b = byScan.map((r) => r.id).sort((x, y) => x - y).join(",");
      if (a !== b) {
        mismatches++;
        console.log(`        mismatch for "${key}": indexed [${a}] vs scan [${b}]`);
      }
    }
    check(names[1], mismatches === 0, `${keys.length} applicant(s) compared`);

    const { count: unkeyed } = await supabaseAdmin
      .from("uw_submissions")
      .select("id", { head: true, count: "exact" })
      .is("applicant_key", null)
      .not("applicant_name", "is", null);
    check(names[2], unkeyed === 0, `${unkeyed} unkeyed`);
  }

  // --- worklist ---
  const indexed = await loadWorklistIndexed({ productLine: null, includeDecided: true });
  if (!indexed) {
    skip(names[3], "decided_at column is not installed — apply the migration");
  } else if ((count ?? 0) > 300) {
    skip(names[3], "book exceeds the scan's 300-row window, so the scan is no longer a valid reference");
  } else {
    const legacy = await loadWorklistByScan({ productLine: null });
    const a = rankWorklist(indexed.rows).map((r) => `${r.id}:${r.actioned}`).join(",");
    const b = rankWorklist(legacy.rows).map((r) => `${r.id}:${r.actioned}`).join(",");
    check(names[3], a === b, `${indexed.rows.length} row(s)`);
  }
}

async function main() {
  testLogic();
  await testAgainstDatabase();
  const summary = failures === 0 ? "All checks that ran passed." : `${failures} check(s) FAILED.`;
  console.log(`\n${summary}${skipped > 0 ? ` ${skipped} skipped — these are NOT verified.` : ""}`);
  process.exit(failures > 0 ? 1 : 0);
}

main();
