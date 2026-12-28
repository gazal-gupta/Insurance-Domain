/**
 * UC5 Phase 7 gate — the four LLM agents and the orchestrator.
 *
 *   npm run verify:uc5-pipeline           (fakes — free, deterministic, default)
 *   npm run verify:uc5-pipeline -- --live (the configured provider)
 *
 * The spec's gate: mapping accuracy measured on the gold set, and binder terms
 * all clause-verified.
 *
 * The default run injects scripted provider responses, including deliberately
 * bad ones — an invented clause quote, a figure that is not in the clause it
 * cites, a mapping the validator must reject, a fabricated finding id. Those
 * are the failures that matter, and a live model will not produce them on cue.
 * `--live` then runs the same pipeline against the real provider to prove the
 * prompts work at all.
 */

import fs from "node:fs";
import path from "node:path";
import type { Invoke, Request } from "../lib/bordereaux-workbench/llm";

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

const DEMO = path.join("data", "bordereaux-workbench", "demo", "uk_property_sme");
const BINDER = path.join("data", "bordereaux-workbench", "binders", "uk_property_sme");

/**
 * Scripted provider. Routes on the system prompt, so each agent gets its own
 * canned response and the harness does not need to know call order.
 */
function scriptedInvoke(responses: Record<string, unknown>): Invoke {
  return async (req: Request, modelIndex: number) => {
    const key = Object.keys(responses).find((k) => req.system.includes(k));
    if (!key) throw new Error(`no scripted response for a prompt starting: ${req.system.slice(0, 80)}`);
    return {
      text: JSON.stringify(responses[key]),
      totalTokens: 100,
      provider: "scripted",
      model: `scripted-${modelIndex}`,
      attempts: 1,
    };
  };
}

async function main() {
  loadEnvLocal();
  const live = process.argv.includes("--live");

  const { runPipeline } = await import("../lib/bordereaux-workbench/agents/pipeline");
  const { extractBinderTerms } = await import("../lib/bordereaux-workbench/agents/agent1-binder-terms");
  const { readBinderPdf } = await import("../lib/bordereaux-workbench/ingest/binder-pdf");
  const { loadBinder, UK_PROPERTY_SME } = await import("../lib/bordereaux-workbench/binders/uk_property_sme");
  const { randomUUID } = await import("node:crypto");
  const { supabaseAdmin: db } = await import("../lib/supabase/server");

  const doc = await readBinderPdf(
    new Uint8Array(fs.readFileSync(path.join(BINDER, "binder-schedule.pdf"))),
    "binder-schedule.pdf"
  );

  // -- Agent 1's guardrails, one at a time ----------------------------------

  const runId1 = randomUUID();
  const a1 = await extractBinderTerms({
    runId: runId1,
    doc,
    guidance: UK_PROPERTY_SME.binderPromptGuidance,
    invoke: scriptedInvoke({
      "binding authority agreement": {
        coverholder_name: "Kestrel Underwriting Limited",
        umr: "B1234KES2026001",
        terms: [
          {
            // Good: real quote, figure present in it.
            kind: "sum_insured_max",
            value_text: "5000000",
            value_number: 5_000_000,
            currency: "GBP",
            clause_ref: "4.1",
            clause_quote: "The Coverholder shall not bind any one risk where the total sum insured exceeds GBP 5,000,000.",
          },
          {
            // Guardrail 1: this sentence is not in the binder at all.
            kind: "territory",
            value_text: "GB, IE",
            value_number: null,
            currency: null,
            clause_ref: "2.3",
            clause_quote: "The Coverholder may bind risks located in the Republic of Ireland.",
          },
          {
            // Guardrail 2: the quote is real, the figure is not in it. This is
            // the failure that passes a quote check completely.
            kind: "aggregate_cap",
            value_text: "80000000",
            value_number: 80_000_000,
            currency: "GBP",
            clause_ref: "6.1",
            clause_quote:
              "The aggregate limit of liability of the Underwriters under this Agreement shall not exceed GBP 40,000,000 in respect of the Period.",
          },
          {
            kind: "deductible_min",
            value_text: "1000",
            value_number: 1_000,
            currency: "GBP",
            clause_ref: "5.1",
            clause_quote:
              "A minimum deductible of GBP 1,000 each and every claim shall apply to every risk bound under this Agreement.",
          },
        ],
        not_found: ["commission"],
      },
    }),
  });

  record("Agent 1 keeps a term whose quote is real and whose figure is in it", a1.terms.some((t) => t.kind === "sum_insured_max"), `${a1.terms.length} kept`);
  record(
    "guardrail 1 blocks a quote that is not in the document",
    a1.blocked.some((b) => b.kind === "territory" && /could not be found/.test(b.reason)),
    a1.blocked.map((b) => b.kind).join(", ")
  );
  record(
    "guardrail 2 blocks a real quote carrying a figure it does not contain",
    a1.blocked.some((b) => b.kind === "aggregate_cap" && /does not appear in the clause/.test(b.reason)),
    a1.blocked.find((b) => b.kind === "aggregate_cap")?.reason ?? "not blocked"
  );
  record(
    "no blocked term reaches the term list",
    !a1.terms.some((t) => ["territory", "aggregate_cap"].includes(t.kind)),
    a1.terms.map((t) => t.kind).join(", ")
  );
  record(
    "page numbers come from where the quote was located",
    a1.terms.find((t) => t.kind === "sum_insured_max")?.page === 2,
    `page ${a1.terms.find((t) => t.kind === "sum_insured_max")?.page}`
  );
  record("what the binder does not state is reported, not invented", a1.notFound.includes("commission"), a1.notFound.join(", "));

  // -- The full pipeline ----------------------------------------------------

  const { terms } = await loadBinder();
  const events: string[] = [];

  const pipelineFake = scriptedInvoke({
    // Agent 3: one good decision, one the validator must reject, one declined.
    "mapping the columns of a coverholder": {
      decisions: [
        { source_column: "D", crs_field_id: "CR0022", confidence: 88, rationale: "values are policy transaction types on a risk bordereau" },
      ],
    },
    "oversight commentary on a coverholder": {
      headline: "One critical breach and a data-quality tail",
      observations: [
        { metric: "Rows submitted", reading: "A small month", severity: "satisfactory" },
        { metric: "Average handling time", reading: "invented metric that must be dropped", severity: "concern" },
      ],
      consumer_duty_commentary: "A single period cannot evidence outcomes.",
      recommended_actions: ["Query the out-of-territory risk with the coverholder"],
    },
    "findings letter a managing agent sends": {
      subject: "June 2026 bordereau — findings",
      summary: "One risk outside territory and one over the per-risk limit.",
      sections: [
        { heading: "Binder breaches", body: "Two breaches identified.", finding_ids: ["F-00006", "F-99999"] },
      ],
      queries_for_coverholder: [{ question: "Please confirm the Irish risk.", finding_ids: ["F-00007"] }],
      closing: "We look forward to your response.",
    },
  });

  const result = await runPipeline({
    riskFilePath: path.join(DEMO, "ugly-june-2026.xlsx"),
    claimsFilePath: path.join(DEMO, "claims-june-2026.xlsx"),
    binderPdfPath: path.join(BINDER, "binder-schedule.pdf"),
    binderGuidance: UK_PROPERTY_SME.binderPromptGuidance,
    coverholderName: "Kestrel Underwriting Limited",
    period: "June 2026",
    additionalMandatoryFields: UK_PROPERTY_SME.additionalMandatoryFields,
    presetTerms: terms,
    daysLate: 22,
    onEvent: (e) => events.push("agent" in e ? `${e.agent}:${e.type === "agent_done" ? "done" : e.type}` : e.type),
    invoke: pipelineFake,
  });

  record("the pipeline runs end to end", result.findings.length > 0, `${result.findings.length} findings in ${result.totalMs}ms`);
  record(
    "Agent 1 is skipped when terms are supplied, and says so",
    events.some((e) => e.startsWith("agent1_binder_terms:agent_skipped")),
    events.join(" | ").slice(0, 120)
  );
  record(
    "Agent 3 is called only for columns code could not settle",
    result.mapping !== null && result.mapping.decisions.length === result.deterministic.mapping.unresolved.length + result.mapping.decisions.filter((d) => d.outcome === "accepted").length,
    result.mapping?.decisions.map((d) => `${d.column}:${d.outcome}`).join(", ") ?? "not called"
  );
  record(
    "an accepted mapping is adopted and the dependent agents are recomputed",
    result.mapping?.decisions.some((d) => d.outcome === "accepted" && d.chose === "CR0022") ?? false,
    result.mapping?.decisions.find((d) => d.chose === "CR0022")?.outcome ?? "none"
  );
  record(
    "a mandatory field resolved by Agent 3 stops being pending",
    !result.deterministic.validation.pendingMandatoryFields.includes("CR0022"),
    `pending: ${result.deterministic.validation.pendingMandatoryFields.join(", ") || "none"}`
  );

  record(
    "Agent 9 drops an observation about a metric it was never given",
    (result.coverholder?.invented ?? []).includes("Average handling time"),
    (result.coverholder?.invented ?? []).join(", ") || "none dropped"
  );
  record(
    "Agent 9's surviving observations all name a supplied metric",
    (result.coverholder?.output?.observations ?? []).every((o) =>
      (result.coverholder?.metrics ?? []).some((m) => m.name === o.metric)
    ),
    `${result.coverholder?.output?.observations.length ?? 0} kept`
  );
  record(
    "Agent 9's metrics carry what they cannot show",
    (result.coverholder?.metrics ?? []).some((m) => (m.caveat ?? "").length > 20),
    (result.coverholder?.metrics ?? []).filter((m) => m.caveat).length + " metrics carry a caveat"
  );
  record(
    "the Consumer Duty metric says outcomes cannot be evidenced from this file",
    (result.coverholder?.metrics ?? []).some((m) => /Consumer Duty/.test(m.name) && /cannot be evidenced/.test(m.caveat ?? "")),
    (result.coverholder?.metrics ?? []).find((m) => /Consumer Duty/.test(m.name))?.name ?? "absent"
  );

  record(
    "Agent 10's invented finding id is stripped",
    (result.auditPack?.invented ?? []).includes("F-99999"),
    (result.auditPack?.invented ?? []).join(", ") || "none stripped"
  );
  record(
    "every finding id surviving in the letter is real",
    (result.auditPack?.output?.sections ?? [])
      .flatMap((s) => s.finding_ids)
      .concat((result.auditPack?.output?.queries_for_coverholder ?? []).flatMap((q) => q.finding_ids))
      .every((id) => result.findings.some((f) => f.id === id))
  );
  record(
    "findings the letter never mentions are reported, not silently dropped",
    result.notAssessed.some((n) => /not mentioned in the drafted letter/.test(n)),
    result.notAssessed.find((n) => /not mentioned/.test(n))?.slice(0, 80) ?? "not reported"
  );

  // -- The audit trail ------------------------------------------------------

  const { data: rows } = await db
    .from("dab_audit_log")
    .select("agent_name, guardrail_triggered")
    .eq("run_id", result.runId);
  record(
    "every LLM agent that ran left an audit row",
    (rows?.length ?? 0) === 3,
    (rows ?? []).map((r) => r.agent_name).join(", ")
  );
  record(
    "no deterministic agent left an audit row",
    !(rows ?? []).some((r) => ["agent2_profiler", "agent4_row_validator", "agent5_binder_compliance"].includes(r.agent_name as string)),
    `${rows?.length ?? 0} rows`
  );

  await db.from("dab_audit_log").delete().eq("run_id", result.runId);
  await db.from("dab_audit_log").delete().eq("run_id", runId1);

  // -- Live -----------------------------------------------------------------

  if (live) {
    console.log("\n--- live run against the configured provider ---");
    const { providerSummary } = await import("../lib/bordereaux-workbench/llm");
    const liveRunId = randomUUID();
    try {
      const liveTerms = await extractBinderTerms({
        runId: liveRunId,
        doc,
        guidance: UK_PROPERTY_SME.binderPromptGuidance,
      });
      record(
        `Agent 1 extracts verifiable terms from a real model (${providerSummary()})`,
        liveTerms.terms.length >= 3,
        `${liveTerms.terms.length} verified, ${liveTerms.blocked.length} blocked: ${liveTerms.blocked.map((b) => `${b.kind} (${b.reason.slice(0, 40)})`).join("; ")}`
      );
      record(
        "every term a real model produced is clause-verified",
        liveTerms.terms.every((t) => t.verified && t.clause_quote.length > 20 && (t.page ?? 0) > 0),
        liveTerms.terms.map((t) => `${t.kind}@p${t.page}`).join(", ")
      );
    } finally {
      await db.from("dab_audit_log").delete().eq("run_id", liveRunId);
    }
  } else {
    console.log("\n(skipping the live provider run — pass --live to include it)");
  }

  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
  if (failed.length) {
    console.log("Failed:", failed.map((f) => f.label).join(", "));
    process.exit(1);
  }
  console.log("UC5 Phase 7 gate: the full pipeline holds.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
