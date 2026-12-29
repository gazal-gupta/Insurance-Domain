/**
 * Cross-use-case evaluation runner.
 *
 *   npm run eval                    free suites only (no model calls)
 *   npm run eval -- --all           every suite, including the metered ones
 *   npm run eval -- --suite uc5_bordereaux_gold
 *   npm run eval -- --all --limit 2 smoke run against a metered provider
 *   npm run eval -- --no-save       do not record the run
 *
 * Free suites run by default on purpose. Gemini's free tier is roughly 20
 * requests per day per model, and a runner that fires every suite would exhaust
 * it and then report quota errors dressed up as evaluation failures.
 *
 * Exits non-zero on any failure or regression, so it can gate a merge.
 */

import "./fixed-today";
import fs from "node:fs";
import path from "node:path";

function loadEnvLocal() {
  const file = path.join(process.cwd(), ".env.local");
  // Absent in CI, where the environment supplies these directly. Missing the
  // file is not an error; missing the values is, and that surfaces at the point
  // of use with a better message than this could give.
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!m) continue;
    if (!process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
}

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const value = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};

async function main() {
  loadEnvLocal();

  const { SUITES, FREE_SUITES, getSuite } = await import("../lib/eval-workbench/suites");
  const { runSuite, basisStatement } = await import("../lib/eval-workbench/runner");
  const { saveRun, previousRun, driftAgainst, gitSha, recentRuns } = await import("../lib/eval-workbench/store");

  const only = value("suite");
  const suites = only
    ? [getSuite(only)].filter((s): s is NonNullable<typeof s> => Boolean(s))
    : flag("all")
      ? SUITES
      : FREE_SUITES;

  if (suites.length === 0) {
    console.error(only ? `Unknown suite "${only}". Known: ${SUITES.map((s) => s.id).join(", ")}` : "No suites to run.");
    process.exit(1);
  }

  const save = !flag("no-save");
  const limit = value("limit") ? Number(value("limit")) : undefined;

  console.log(`Commit ${gitSha() ?? "(unknown)"} · running ${suites.length} suite(s)`);
  if (!only && !flag("all")) {
    console.log(`Free suites only. ${SUITES.length - FREE_SUITES.length} metered suite(s) skipped — pass --all to include them.\n`);
  }

  let anyFailed = false;
  let anyRegressed = false;

  for (const suite of suites) {
    console.log(`\n=== ${suite.label} ===`);
    console.log(`${suite.useCase} · ${suite.cost === "free" ? "no model calls" : "costs model calls"} · basis: ${suite.basis}`);

    const result = await runSuite(suite, {
      limit,
      onCase: (id, passed, detail) =>
        console.log(`  ${passed ? "PASS" : "FAIL"}  ${id}${detail ? ` — ${detail}` : ""}`),
    });

    if (result.error) {
      console.log(`  SUITE ERROR — ${result.error}`);
      anyFailed = true;
      continue;
    }

    const pct = result.total === 0 ? 0 : Math.round((result.passed / result.total) * 1000) / 10;
    console.log(`  ${result.passed}/${result.total} passed (${pct}%) in ${(result.durationMs / 1000).toFixed(1)}s`);
    console.log(`  ${basisStatement(suite)}`);
    if (result.passed < result.total) anyFailed = true;

    if (!save) continue;

    const runId = await saveRun(result, {
      provider: suite.provider(),
      promptVersion: "uc5-2026-08-06",
      notes: limit ? `limited to ${limit} case(s)` : undefined,
    });

    const prev = await previousRun(suite.id, runId);
    if (prev === null) {
      console.log("  No previous run of this suite — nothing to compare against yet.");
      continue;
    }

    const drift = await driftAgainst(prev, runId);
    if (drift.length === 0) {
      console.log(`  No drift against run ${prev}.`);
      continue;
    }

    // A provider change makes every difference look like a regression. Say so
    // before listing them, or the first Gemini run after an Ollama baseline
    // reads as the engine breaking.
    const [prevMeta] = await recentRuns(suite.id, 50).then((rs) => rs.filter((r) => r.id === prev));
    if (prevMeta && prevMeta.provider !== suite.provider()) {
      console.log(
        `  NOTE: run ${prev} ran on "${prevMeta.provider}", this one on "${suite.provider()}". ` +
          "Differences below may be the provider change, not a regression."
      );
    }
    console.log(`  Drift against run ${prev}:`);
    for (const d of drift) {
      const arrow = d.direction === "regressed" ? "REGRESSED" : d.direction === "fixed" ? "fixed" : "changed";
      console.log(`    ${arrow}  ${d.caseId}: "${d.was.actual}" -> "${d.now.actual}"`);
      if (d.direction === "regressed") anyRegressed = true;
    }
  }

  console.log("");
  if (anyRegressed) {
    console.log("Regression detected against the previous run.");
    process.exit(2);
  }
  if (anyFailed) {
    console.log("Some cases failed.");
    process.exit(1);
  }
  console.log("All cases passed, no regressions.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
