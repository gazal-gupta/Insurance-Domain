/**
 * Gate for the evaluation layer.
 *
 *   npm run verify:eval
 *
 * The layer's whole purpose is to notice when something changed, so the gate's
 * central job is to prove it actually notices — by writing two runs that differ
 * and checking the drift comes back with the right direction. A drift detector
 * that has never been seen to fire is a comment.
 *
 * Everything it writes is deleted at the end.
 */

import fs from "node:fs";
import path from "node:path";

function loadEnvLocal() {
  const file = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(file)) throw new Error(".env.local not found — run from the repo root");
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!m) continue;
    if (!process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
}

const checks: { label: string; ok: boolean; detail: string }[] = [];
const record = (label: string, ok: boolean, detail = "") => {
  checks.push({ label, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
};

async function main() {
  loadEnvLocal();

  const { SUITES, FREE_SUITES, uc5BordereauxSuite } = await import("../lib/eval-workbench/suites");
  const { runSuite, basisStatement } = await import("../lib/eval-workbench/runner");
  const { saveRun, previousRun, driftAgainst, recentRuns, gitSha } = await import("../lib/eval-workbench/store");
  const { supabaseAdmin: db } = await import("../lib/supabase/server");
  const created: number[] = [];

  try {
    // -- The registry ---------------------------------------------------------

    record("every use case has a suite", SUITES.length === 5, SUITES.map((s) => s.useCase).join(", "));
    record(
      "every suite declares its basis and its cost",
      SUITES.every((s) => ["authored", "historical", "mixed"].includes(s.basis) && ["free", "model"].includes(s.cost))
    );
    record(
      "every suite says what a failure in it would mean",
      SUITES.every((s) => s.whatFailureMeans.length > 60),
      SUITES.filter((s) => s.whatFailureMeans.length <= 60).map((s) => s.id).join(", ") || "all stated"
    );
    record(
      "metered suites are excluded from the default run",
      FREE_SUITES.length < SUITES.length && FREE_SUITES.every((s) => s.cost === "free"),
      `${FREE_SUITES.length} free of ${SUITES.length}`
    );
    record("the run records the commit it was made against", gitSha() !== null, gitSha() ?? "no git");

    // -- A real suite run -----------------------------------------------------

    const result = await runSuite(uc5BordereauxSuite);
    record("the free suite runs and passes", result.passed === result.total && result.total === 2, `${result.passed}/${result.total}`);
    record("each case records its own duration", result.results.every((r) => r.outcome.durationMs >= 0));
    record(
      "the basis statement refuses to call an authored pass rate accuracy",
      /not evidence of accuracy/.test(basisStatement(uc5BordereauxSuite)),
      basisStatement(uc5BordereauxSuite).slice(0, 60) + "…"
    );

    const runA = await saveRun(result, { provider: "verify", promptVersion: "test" });
    created.push(runA);
    record("a run is persisted with its results", runA > 0, `run ${runA}`);

    const { data: stored } = await db.from("eval_results").select("case_id, passed").eq("run_id", runA);
    record("every case outcome is stored", (stored?.length ?? 0) === result.total, `${stored?.length} rows`);

    // -- Drift: the reason for storing anything at all -----------------------

    // A second run whose outcome differs, written directly rather than by
    // breaking the engine — the point is to exercise the comparison, and a gate
    // that mutates the code it is testing cannot be run twice.
    const regressed = {
      ...result,
      passed: result.total - 1,
      results: result.results.map((r, i) =>
        i === 0 ? { ...r, outcome: { ...r.outcome, passed: false, actual: "Accepted clean · 0 findings" } } : r
      ),
    };
    const runB = await saveRun(regressed, { provider: "verify", promptVersion: "test" });
    created.push(runB);

    const prev = await previousRun(uc5BordereauxSuite.id, runB);
    record("the previous run of the same suite is found", prev === runA, `found ${prev}, expected ${runA}`);

    const drift = await driftAgainst(runA, runB);
    record("drift is detected", drift.length === 1, `${drift.length} case(s) drifted`);
    record(
      "a case that stopped passing is reported as a regression",
      drift[0]?.direction === "regressed",
      `${drift[0]?.caseId}: "${drift[0]?.was.actual}" -> "${drift[0]?.now.actual}"`
    );

    const backAgain = await saveRun(result, { provider: "verify", promptVersion: "test" });
    created.push(backAgain);
    const fixedDrift = await driftAgainst(runB, backAgain);
    record(
      "a case that started passing again is reported as fixed, not as a regression",
      fixedDrift.length === 1 && fixedDrift[0].direction === "fixed",
      fixedDrift[0]?.direction ?? "none"
    );

    const noDrift = await driftAgainst(runA, backAgain);
    record("two identical runs report no drift", noDrift.length === 0, `${noDrift.length} drifted`);

    // A changed output that still passes is worth surfacing: it means the
    // engine's answer moved without crossing the pass threshold, which is how a
    // slow drift goes unnoticed until it crosses.
    const reworded = {
      ...result,
      results: result.results.map((r, i) =>
        i === 0 ? { ...r, outcome: { ...r.outcome, actual: `${r.outcome.actual} (reworded)` } } : r
      ),
    };
    const runC = await saveRun(reworded, { provider: "verify", promptVersion: "test" });
    created.push(runC);
    const softDrift = await driftAgainst(runA, runC);
    record(
      "an output that changed while still passing is surfaced, not ignored",
      softDrift.length === 1 && softDrift[0].direction === "changed_but_still_passing",
      softDrift[0]?.direction ?? "none"
    );

    // -- Provenance -----------------------------------------------------------

    const runs = await recentRuns(uc5BordereauxSuite.id, 5);
    record("runs carry the commit, provider and prompt version", Boolean(runs[0]?.git_sha && runs[0]?.provider && runs[0]?.prompt_version), `${runs[0]?.git_sha} · ${runs[0]?.provider} · ${runs[0]?.prompt_version}`);
    record("runs carry their basis", runs.every((r) => Boolean(r.basis)), runs[0]?.basis ?? "");

    // -- The versioning gap this layer was built to close ---------------------

    for (const table of ["audit_log", "uw_audit_log", "fraud_audit_log", "dab_audit_log"]) {
      const { error } = await db.from(table).select("prompt_version").limit(1);
      record(`${table} can record which prompt produced a row`, !error, error?.message ?? "column present");
    }

    // A column nothing writes to is not a closed gap. This runs one real agent
    // call through UC5's runner and reads the row back.
    const { runAgent } = await import("../lib/bordereaux-workbench/agents/run");
    const { PROMPT_VERSION } = await import("../lib/bordereaux-workbench/prompts/shared");
    const { z } = await import("zod");
    const { randomUUID } = await import("node:crypto");
    const probeRun = randomUUID();
    await runAgent({
      runId: probeRun,
      agentName: "agent3_column_mapper",
      system: "s",
      input: "i",
      inputSummary: "prompt-version probe",
      schema: z.object({ ok: z.boolean() }),
      invoke: async () => ({ text: '{"ok":true}', totalTokens: 1, provider: "probe", model: "probe", attempts: 1 }),
    });
    const { data: probe } = await db
      .from("dab_audit_log")
      .select("prompt_version, model")
      .eq("run_id", probeRun)
      .single();
    record(
      "an audit row is actually stamped with the prompt version that produced it",
      probe?.prompt_version === PROMPT_VERSION,
      `${probe?.prompt_version} (expected ${PROMPT_VERSION})`
    );
    record("and with the model", probe?.model === "probe", String(probe?.model));
    await db.from("dab_audit_log").delete().eq("run_id", probeRun);
  } finally {
    for (const id of created) await db.from("eval_runs").delete().eq("id", id);
  }

  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
  if (failed.length) {
    console.log("Failed:", failed.map((f) => f.label).join(", "));
    process.exit(1);
  }
  console.log("Eval layer gate: the layer holds.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
