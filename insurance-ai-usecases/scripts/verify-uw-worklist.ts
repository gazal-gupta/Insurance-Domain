/**
 * Verifies the ranked worklist and the internal-history lookup against the
 * real database, without going through the dev server.
 *
 *   npx tsx scripts/verify-uw-worklist.ts
 *
 * Both features are deterministic, so this is the right place to check them:
 * the ordering and the applicant matching either hold or they don't, and that
 * is testable without a browser.
 */

// Must stay first — populates process.env before any client is constructed.
import "./_load-env";

import {
  rankWorklist,
  summariseWorklist,
  WorklistRow,
  STALE_AFTER_DAYS,
} from "../lib/underwriting-workbench/agents/worklist";
import { normaliseApplicant, loadInternalHistory } from "../lib/underwriting-workbench/agents/internal-history";
import { supabaseAdmin, isSupabaseConfigured } from "../lib/supabase/server";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function daysAgo(n: number): string {
  return new Date(Date.now() - n * 86_400_000).toISOString();
}

function row(p: Partial<WorklistRow> & { id: number }): WorklistRow {
  return {
    created_at: daysAgo(1),
    product_line: "property",
    applicant_name: `Applicant ${p.id}`,
    industry: "Warehousing",
    appetite_decision: "Accept",
    composite_score: 70,
    suggested_premium_expected: 10_000,
    routing_priority: "Normal",
    routing_target: "underwriter",
    stq_eligible: false,
    actioned: false,
    ...p,
  };
}

function testRanking() {
  console.log("\n=== Ranking precedence ===");

  const ranked = rankWorklist([
    row({ id: 1, appetite_decision: "Decline", suggested_premium_expected: 900_000 }),
    row({ id: 2, appetite_decision: "Accept", stq_eligible: true, suggested_premium_expected: 500_000 }),
    row({ id: 3, appetite_decision: "Refer", suggested_premium_expected: 20_000 }),
    row({ id: 4, appetite_decision: "Accept", stq_eligible: false, suggested_premium_expected: 80_000 }),
  ]);
  const order = ranked.map((r) => r.id);
  check(
    "action class outranks premium (refer > manual accept > auto-quotable > decline)",
    JSON.stringify(order) === JSON.stringify([3, 4, 2, 1]),
    `got ${order.join(",")}`
  );

  const byPriority = rankWorklist([
    row({ id: 1, routing_priority: "Normal", appetite_decision: "Refer", suggested_premium_expected: 900_000 }),
    row({ id: 2, routing_priority: "Urgent", appetite_decision: "Refer", suggested_premium_expected: 1_000 }),
  ]);
  check("routing priority outranks premium", byPriority[0].id === 2, `top is #${byPriority[0].id}`);

  // Regression from the first run against real data: routing sends every
  // Decline to the CUO at High priority, so declines took over the whole
  // top of the queue and buried the work that actually needed doing.
  const withDeclines = rankWorklist([
    row({ id: 1, appetite_decision: "Decline", routing_priority: "High", routing_target: "CUO", suggested_premium_expected: 900_000, created_at: daysAgo(20) }),
    row({ id: 2, appetite_decision: "Refer", routing_priority: "Normal", suggested_premium_expected: 5_000, created_at: daysAgo(1) }),
  ]);
  check(
    "declines never outrank open work, even at High priority and higher value",
    withDeclines[0].id === 2,
    `top is #${withDeclines[0].id}`
  );

  const withStale = rankWorklist([
    row({ id: 1, appetite_decision: "Refer", suggested_premium_expected: 900_000, created_at: daysAgo(1) }),
    row({ id: 2, appetite_decision: "Accept", suggested_premium_expected: 100, created_at: daysAgo(STALE_AFTER_DAYS + 3) }),
  ]);
  check(
    "starvation guard: within a priority band, long-waiting work rises above newer, larger work",
    withStale[0].id === 2,
    `top is #${withStale[0].id}`
  );

  const urgentVsStale = rankWorklist([
    row({ id: 1, routing_priority: "Urgent", appetite_decision: "Refer", created_at: daysAgo(1) }),
    row({ id: 2, routing_priority: "Normal", appetite_decision: "Refer", created_at: daysAgo(STALE_AFTER_DAYS + 20) }),
  ]);
  check(
    "an explicit Urgent escalation still outranks something merely old",
    urgentVsStale[0].id === 1,
    `top is #${urgentVsStale[0].id}`
  );

  const byValue = rankWorklist([
    row({ id: 1, appetite_decision: "Refer", suggested_premium_expected: 40_000 }),
    row({ id: 2, appetite_decision: "Refer", suggested_premium_expected: 250_000 }),
    row({ id: 3, appetite_decision: "Refer", suggested_premium_expected: null }),
  ]);
  check(
    "within the same class, higher indicative premium ranks first and unpriced ranks last",
    JSON.stringify(byValue.map((r) => r.id)) === JSON.stringify([2, 1, 3]),
    `got ${byValue.map((r) => r.id).join(",")}`
  );

  const byAge = rankWorklist([
    row({ id: 1, appetite_decision: "Refer", suggested_premium_expected: 50_000, created_at: daysAgo(1) }),
    row({ id: 2, appetite_decision: "Refer", suggested_premium_expected: 50_000, created_at: daysAgo(3) }),
  ]);
  check("equal rank breaks to oldest first", byAge[0].id === 2, `top is #${byAge[0].id}`);

  const withActioned = rankWorklist([
    row({ id: 1, actioned: true, routing_priority: "Urgent", appetite_decision: "Refer", suggested_premium_expected: 900_000 }),
    row({ id: 2, appetite_decision: "Refer", suggested_premium_expected: 10 }),
  ]);
  check(
    "decided work always falls below open work whatever else it scores",
    withActioned[0].id === 2,
    `top is #${withActioned[0].id}`
  );

  // Three tiers, explicitly: needs action, then open-but-nothing-to-do,
  // then already decided.
  const tiers = rankWorklist([
    row({ id: 1, actioned: true, appetite_decision: "Refer", suggested_premium_expected: 900_000 }),
    row({ id: 2, appetite_decision: "Decline", suggested_premium_expected: 500_000 }),
    row({ id: 3, appetite_decision: "Accept", suggested_premium_expected: 100 }),
  ]);
  check(
    "tiering: open work, then open declines, then decided work",
    JSON.stringify(tiers.map((r) => r.id)) === JSON.stringify([3, 2, 1]),
    `got ${tiers.map((r) => r.id).join(",")}`
  );

  check(
    "every row carries at least one stated reason for its position",
    ranked.every((r) => r.rankReasons.length > 0)
  );

  const summary = summariseWorklist(withActioned);
  check(
    "summary counts open and decided separately",
    summary.open === 1 && summary.actioned === 1,
    JSON.stringify(summary)
  );
}

function testApplicantMatching() {
  console.log("\n=== Applicant normalisation ===");

  check(
    "legal suffixes and punctuation are ignored",
    normaliseApplicant("Al Noor Retail Group Ltd.") === normaliseApplicant("AL NOOR RETAIL GROUP LIMITED")
  );
  check(
    "different companies do not collide",
    normaliseApplicant("Northgate Logistics Ltd") !== normaliseApplicant("Northgate Foods Ltd")
  );
  check("a name of only a suffix yields no key", normaliseApplicant("Ltd") === null);
  check("empty input yields no key", normaliseApplicant(null) === null);
  check(
    "no fuzzy matching — a one-character difference is a different applicant",
    normaliseApplicant("Redline Repairs") !== normaliseApplicant("Redlines Repairs")
  );
}

async function testAgainstDatabase() {
  console.log("\n=== Against the real database ===");

  // Return before building a query: constructing one touches the client, and
  // without credentials that throws. Reported as SKIP rather than PASS — a
  // check that did not run is not a pass, and this one carries the only
  // assertions about real rows.
  if (!isSupabaseConfigured()) {
    console.log("SKIP  no database configured — ranking and name matching above still ran");
    console.log("      to run these too: set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY, then npm run db:bundle");
    skipped += 1;
    return;
  }

  const { data, error } = await supabaseAdmin
    .from("uw_submissions")
    .select(
      "id,created_at,product_line,applicant_name,industry,appetite_decision,composite_score,suggested_premium_expected,routing_priority,routing_target,stq_eligible"
    )
    .limit(300);

  if (error) {
    check("submissions query succeeds", false, error.message);
    return;
  }
  check("submissions query succeeds", true, `${data?.length ?? 0} row(s)`);

  const ranked = rankWorklist((data ?? []).map((r) => ({ ...r, actioned: false })));
  console.log(`\n  Ranked queue (top ${Math.min(8, ranked.length)}):`);
  for (const r of ranked.slice(0, 8)) {
    console.log(
      `    #${String(r.rank).padStart(2)} ${(r.applicant_name ?? "?").slice(0, 26).padEnd(28)}` +
        `${r.appetite_decision.padEnd(8)} prio=${(r.routing_priority ?? "-").padEnd(7)}` +
        `prem=${String(r.suggested_premium_expected ?? "-").padStart(8)} age=${r.ageDays}d`
    );
    console.log(`         ${r.rankReasons.join(" · ")}`);
  }

  // Internal history against a real applicant, if there is one.
  const named = (data ?? []).find((r) => r.applicant_name);
  if (!named) {
    console.log("\n  (no named applicant in the book — skipping history lookup)");
    return;
  }

  const history = await loadInternalHistory({
    applicantName: named.applicant_name,
    productLine: named.product_line,
    excludeId: named.id,
  });
  check("internal history lookup returns without error", true, `${history.priorCount} prior for "${named.applicant_name}"`);
  check(
    "the submission never matches itself",
    !history.priorSubmissions.some((p) => p.id === named.id)
  );
  if (history.notes.length > 0) history.notes.forEach((n) => console.log(`         · ${n}`));

  const unknown = await loadInternalHistory({
    applicantName: "Zzz Nonexistent Holdings Ltd",
    productLine: "property",
  });
  check("an unknown applicant returns empty history", unknown.priorCount === 0);
}

let skipped = 0;

async function main() {
  testRanking();
  testApplicantMatching();
  await testAgainstDatabase();
  const tail = skipped > 0 ? ` (${skipped} section skipped — no database)` : "";
  console.log(`\n${failures === 0 ? `All checks passed.${tail}` : `${failures} check(s) FAILED.`}`);
  process.exit(failures > 0 ? 1 : 0);
}

main();
