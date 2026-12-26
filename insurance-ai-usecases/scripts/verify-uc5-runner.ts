/**
 * UC5 Phase 5 gate — the agent runner.
 *
 *   npm run verify:uc5-runner
 *
 * The spec's gate: audit rows are joinable, and a forced 429 advances the model
 * chain — checked at every call site.
 *
 * No real model is called. The provider is injected, which is the point: a
 * retry path that can only be exercised by exhausting a real quota is a retry
 * path that gets tested once, in production, on the day it matters.
 */

import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { z } from "zod";
// Type-only, so it is erased at compile time and does not pull the module in
// before .env.local has been loaded.
import type { Invoke } from "../lib/bordereaux-workbench/llm";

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

const schema = z.object({
  certificate_reference: z.string(),
  sum_insured: z.number(),
});

async function main() {
  process.env.UC5_RETRY_DELAY_MS = "1"; // do not sit for six seconds proving a retry works
  loadEnvLocal();

  const { runAgent, backfillAuditFileId, extractJson } = await import("../lib/bordereaux-workbench/agents/run");
  const { callChat, callStructured } = await import("../lib/bordereaux-workbench/llm");
  const { AGENTS, DETERMINISTIC_AGENTS, LLM_AGENTS } = await import("../lib/bordereaux-workbench/agents/registry");
  const { supabaseAdmin: db } = await import("../lib/supabase/server");

  const runId = randomUUID();
  let fileId: number | null = null;

  const fake = (text: string, tokens = 42): Invoke =>
    async (_req, modelIndex) => ({
      text,
      totalTokens: tokens,
      provider: "fake",
      model: `fake-model-${modelIndex}`,
      attempts: 1,
    });

  try {
    // -- JSON recovery ------------------------------------------------------

    record("parses a bare JSON object", (extractJson('{"a":1}') as any)?.a === 1);
    record(
      "recovers JSON from a fenced block",
      (extractJson('```json\n{"a":2}\n```') as any)?.a === 2
    );
    record(
      "recovers JSON prefaced with prose",
      (extractJson('Here is the mapping:\n{"a":3}\nHope that helps.') as any)?.a === 3
    );
    record(
      "does not stop at a brace inside a string",
      (extractJson('{"note":"a } inside","a":4}') as any)?.a === 4
    );
    record("returns null when there is no JSON at all", extractJson("I could not do that") === null);

    // -- Happy path ---------------------------------------------------------

    const ok = await runAgent({
      runId,
      agentName: "agent3_column_mapper",
      system: "system prompt",
      input: "header row and samples",
      inputSummary: "15 columns, 5 samples each",
      schema,
      invoke: fake('{"certificate_reference":"PRP-2026-1001","sum_insured":850000}'),
    });
    record("returns the validated output", ok.output.sum_insured === 850000, JSON.stringify(ok.output));
    record("captures timing, tokens and model", ok.metric.tokens === 42 && ok.metric.model === "fake-model-0", `${ok.metric.duration_ms}ms, ${ok.metric.tokens} tokens, ${ok.metric.model}`);

    // -- Retry advances the model index -------------------------------------

    const seenIndexes: number[] = [];
    const flaky: Invoke = async (_req, modelIndex) => {
      seenIndexes.push(modelIndex);
      if (modelIndex < 2) throw new Error("429 RESOURCE_EXHAUSTED");
      return { text: '{"certificate_reference":"X","sum_insured":1}', totalTokens: 7, provider: "fake", model: `fake-model-${modelIndex}`, attempts: 1 };
    };
    const retried = await runAgent({
      runId,
      agentName: "agent1_binder_terms",
      system: "s",
      input: "i",
      inputSummary: "retry test",
      schema,
      invoke: flaky,
    });
    record(
      "a transient failure advances the model index rather than repeating it",
      seenIndexes.join(",") === "0,1,2",
      `saw indexes ${seenIndexes.join(",")}`
    );
    record("the successful attempt count is recorded", retried.metric.attempts === 3, `${retried.metric.attempts} attempts`);

    // -- Every call site shares the retry path ------------------------------
    // UC4's bug was the retry existing in one entry point and missing in
    // another. These assert both public entry points route through it.

    const structuredIdx: number[] = [];
    await callStructured("s", "i", schema, async (_r, i) => {
      structuredIdx.push(i);
      if (i < 1) throw new Error("503 UNAVAILABLE");
      return { text: "{}", totalTokens: 0, provider: "fake", model: "m", attempts: 1 };
    });
    record("callStructured retries and advances", structuredIdx.join(",") === "0,1", structuredIdx.join(","));

    const chatIdx: number[] = [];
    await callChat("s", [{ role: "user", content: "hi" }], async (_r, i) => {
      chatIdx.push(i);
      if (i < 1) throw new Error("503 UNAVAILABLE");
      return { text: "hello", totalTokens: 0, provider: "fake", model: "m", attempts: 1 };
    });
    record("callChat retries and advances — the UC4 gap", chatIdx.join(",") === "0,1", chatIdx.join(","));

    // A non-transient error must NOT be retried; retrying a bad prompt four
    // times just spends four times the quota to fail identically.
    let permanentCalls = 0;
    try {
      await callStructured("s", "i", schema, async () => {
        permanentCalls++;
        throw new Error("400 INVALID_ARGUMENT");
      });
    } catch {
      /* expected */
    }
    record("a permanent error is not retried", permanentCalls === 1, `${permanentCalls} call(s)`);

    // -- Failures are audited, not swallowed --------------------------------

    let threw = false;
    try {
      await runAgent({
        runId,
        agentName: "agent10_audit_pack",
        system: "s",
        input: "i",
        inputSummary: "bad output test",
        schema,
        invoke: fake('{"certificate_reference":"X"}'), // sum_insured missing
      });
    } catch {
      threw = true;
    }
    record("a schema violation throws rather than returning a half-object", threw);

    let noJsonThrew = false;
    try {
      await runAgent({
        runId,
        agentName: "agent9_coverholder",
        system: "s",
        input: "i",
        inputSummary: "no json test",
        schema,
        invoke: fake("I am unable to produce that."),
      });
    } catch {
      noJsonThrew = true;
    }
    record("unparseable output throws", noJsonThrew);

    // -- The audit trail ----------------------------------------------------

    const { data: rows, error } = await db
      .from("dab_audit_log")
      .select("id, agent_name, guardrail_triggered, file_id, tokens, provider")
      .eq("run_id", runId);
    if (error) throw new Error(error.message);

    record("one audit row per runAgent call, successes and failures alike", rows!.length === 4, `${rows!.length} rows`);
    record(
      "failed calls are flagged, not omitted",
      rows!.filter((r) => r.guardrail_triggered).length === 2,
      rows!.filter((r) => r.guardrail_triggered).map((r) => r.agent_name).join(", ")
    );
    record("audit rows start unlinked, as they must", rows!.every((r) => r.file_id === null));

    const { data: file, error: fileErr } = await db
      .from("dab_files")
      .insert({
        programme_id: "uk_property_sme",
        bordereau_type: "risk",
        coverholder_name: `verify-runner-${runId.slice(0, 8)}`,
        run_id: runId,
        source: "seed",
      })
      .select("id")
      .single();
    if (fileErr) throw new Error(fileErr.message);
    fileId = file!.id;

    const linked = await backfillAuditFileId(runId, fileId!);
    record(
      "the backfill links every row of the run, and counts them",
      linked === 4,
      `${linked} of ${rows!.length} linked`
    );

    const { count: orphans } = await db
      .from("dab_audit_log")
      .select("id", { count: "exact", head: true })
      .eq("run_id", runId)
      .is("file_id", null);
    record("no audit row is left orphaned", orphans === 0, `${orphans} orphaned`);

    // -- The registry -------------------------------------------------------

    record("the roster covers all 10 agents plus the copilot", AGENTS.length === 11, `${AGENTS.length} entries`);
    record(
      "six agents are deterministic",
      DETERMINISTIC_AGENTS.length === 6,
      DETERMINISTIC_AGENTS.map((a) => a.order).join(",")
    );
    record(
      "every deterministic agent says why it is not a model call",
      DETERMINISTIC_AGENTS.every((a) => (a.whyNotAModel ?? "").length > 40),
      DETERMINISTIC_AGENTS.filter((a) => (a.whyNotAModel ?? "").length <= 40)
        .map((a) => `${a.name} (${(a.whyNotAModel ?? "").length} chars)`)
        .join(", ") || "all stated"
    );
    record(
      "every agent says where its output is stored",
      AGENTS.every((a) => a.outputStoredIn.length > 5)
    );
    record(
      "audit rows only ever name agents on the roster",
      rows!.every((r) => AGENTS.some((a) => a.name === r.agent_name)),
      rows!.map((r) => r.agent_name).join(", ")
    );
    record(
      "LLM and deterministic partitions are exhaustive",
      LLM_AGENTS.length + DETERMINISTIC_AGENTS.length === AGENTS.length
    );
  } finally {
    if (fileId) await db.from("dab_files").delete().eq("id", fileId); // cascades the audit rows
    else await db.from("dab_audit_log").delete().eq("run_id", runId);
  }

  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
  if (failed.length) {
    console.log("Failed:", failed.map((f) => f.label).join(", "));
    process.exit(1);
  }
  console.log("UC5 Phase 5 gate: the runner holds.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
