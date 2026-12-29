import { getStqProfile } from "@/lib/underwriting-workbench/stq/profiles/registry";
import fs from "node:fs";
import { providerChainLabel } from "@/lib/underwriting-workbench/llm";
import path from "node:path";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { EvalCase, EvalOutcome, EvalSuite } from "./types";

// One adapter per use case. Each reads that workbench's gold cases where they
// already live — a table, a config, a JSON file — and runs them through that
// workbench's real pipeline.
//
// Nothing here re-implements a use case's logic. An evaluation that runs a
// second copy of the engine measures the copy.

// ---------------------------------------------------------------------------
// UC5 — Bordereaux. Free: the whole spine is deterministic.
// ---------------------------------------------------------------------------

interface Uc5Gold {
  source: string;
  cases: {
    id: string;
    label: string;
    riskFile: string;
    claimsFile: string | null;
    expectedDecision: string;
    expectedFindings: { ruleId: string; count: number }[];
    mustNotFind?: { ruleId: string }[];
    mustFindNothing?: boolean;
  }[];
}

const UC5_GOLD = path.join(process.cwd(), "data", "bordereaux-workbench", "gold", "uk_property_sme.json");
const UC5_DEMO = path.join(process.cwd(), "data", "bordereaux-workbench", "demo", "uk_property_sme");

export const uc5BordereauxSuite: EvalSuite = {
  id: "uc5_bordereaux_gold",
  label: "UC5 Bordereaux — deterministic gold set",
  useCase: "UC5",
  basis: "authored",
  cost: "free",
  // Deterministic: no provider is involved at all, and saying "none" is more
  // honest than naming one that was never called.
  provider: () => "none (deterministic)",
  whatFailureMeans:
    "A rule fired a different number of times, or the file reached a different decision, than the authored case says it should. Because no model is involved, the cause is a code change — not model variance.",

  async listCases(): Promise<EvalCase[]> {
    const gold: Uc5Gold = JSON.parse(fs.readFileSync(UC5_GOLD, "utf8"));
    return gold.cases.map((c) => ({
      id: c.id,
      label: c.label,
      expected: `${c.expectedDecision} · ${c.expectedFindings.reduce((n, e) => n + e.count, 0)} findings`,
      basis: "authored",
    }));
  },

  async runCase(c: EvalCase): Promise<EvalOutcome> {
    const started = Date.now();
    const gold: Uc5Gold = JSON.parse(fs.readFileSync(UC5_GOLD, "utf8"));
    const spec = gold.cases.find((g) => g.id === c.id)!;

    const { loadBinder, UK_PROPERTY_SME } = await import("@/lib/bordereaux-workbench/binders/uk_property_sme");
    const { runDeterministicPipeline } = await import("@/lib/bordereaux-workbench/agents/deterministic-pipeline");
    const { terms, blocked } = await loadBinder();

    const run = runDeterministicPipeline({
      riskFilePath: path.join(UC5_DEMO, spec.riskFile),
      claimsFilePath: spec.claimsFile ? path.join(UC5_DEMO, spec.claimsFile) : undefined,
      terms,
      blockedTerms: blocked,
      additionalMandatoryFields: UK_PROPERTY_SME.additionalMandatoryFields,
    });

    const counts = new Map<string, number>();
    for (const f of run.findings) counts.set(f.rule_id ?? "?", (counts.get(f.rule_id ?? "?") ?? 0) + 1);

    const problems: string[] = [];
    if (run.decision !== spec.expectedDecision) {
      problems.push(`decision "${run.decision}" ≠ "${spec.expectedDecision}"`);
    }
    for (const e of spec.expectedFindings) {
      const found = counts.get(e.ruleId) ?? 0;
      if (found !== e.count) problems.push(`${e.ruleId} ×${found}, expected ×${e.count}`);
    }
    for (const n of spec.mustNotFind ?? []) {
      if ((counts.get(n.ruleId) ?? 0) > 0) problems.push(`${n.ruleId} fired but must not`);
    }
    if (spec.mustFindNothing && run.findings.length > 0) {
      problems.push(`${run.findings.length} findings on the clean control`);
    }

    return {
      actual: `${run.decision} · ${run.findings.length} findings`,
      passed: problems.length === 0,
      detail: problems.join("; ") || undefined,
      durationMs: Date.now() - started,
      guardrailTriggered: run.citationChecks.some((k) => k.verdict === "blocked"),
    };
  },
};

// ---------------------------------------------------------------------------
// UC4 — Underwriting. Costs model calls: the appetite decision needs Agents 1
// and 3, and those are LLM calls by design.
// ---------------------------------------------------------------------------

export const uc4UnderwritingSuite: EvalSuite = {
  id: "uc4_underwriting_scenarios",
  label: "UC4 Underwriting — demo scenarios by expected decision",
  useCase: "UC4",
  basis: "authored",
  cost: "model",
  // The chain, not the raw setting: with nothing set the setting reads
  // "auto" and an eval record naming "auto" says nothing about what ran.
  provider: () => providerChainLabel(),
  whatFailureMeans:
    "A submission reached a different appetite decision than its scenario expects. The decision itself is code, so a failure points at extraction or scoring — the two agents that are models — or at a rule change.",

  async listCases(): Promise<EvalCase[]> {
    const { LINE_LIST } = await import("@/lib/underwriting-workbench/lines/registry");
    return LINE_LIST.flatMap((line) =>
      line.demoScenarios.map((s) => ({
        id: `${line.id}:${s.id}`,
        label: `${line.label} — ${s.label}`,
        expected: s.expectedDecision,
        basis: "authored" as const,
      }))
    );
  },

  async runCase(c: EvalCase): Promise<EvalOutcome> {
    const started = Date.now();
    const [lineId, scenarioId] = c.id.split(":");
    const { getLine } = await import("@/lib/underwriting-workbench/lines/registry");
    const { runSubmissionPipeline } = await import("@/lib/underwriting-workbench/agents/pipeline");
    const line = getLine(lineId);
    const scenario = line.demoScenarios.find((s) => s.id === scenarioId)!;

    const result = await runSubmissionPipeline(line, scenario.submissionText, null);
    return {
      actual: result.appetiteDecision,
      passed: result.appetiteDecision === c.expected,
      detail: `composite ${result.compositeScore}, ${result.triggeredAdRules.length} auto-decline rule(s)`,
      durationMs: Date.now() - started,
      tokens: result.agentMetrics?.reduce((n: number, m: { tokens: number }) => n + m.tokens, 0) ?? 0,
    };
  },
};

// ---------------------------------------------------------------------------
// UC3 — Fraud. Gold cases live in a table, and carry a `source` marking whether
// they are authored or real.
// ---------------------------------------------------------------------------

export const uc3FraudSuite: EvalSuite = {
  id: "uc3_fraud_gold",
  label: "UC3 Fraud — gold narratives by risk band",
  useCase: "UC3",
  basis: "authored",
  cost: "model",
  provider: () => process.env.LLM_PROVIDER ?? "gemini",
  whatFailureMeans:
    "A narrative with a known ground truth scored into the wrong half of the risk scale. Agents 1 and 2 are models, so this suite is the one most exposed to model variance — read a single failure as a signal to look, not as a regression.",

  async listCases(): Promise<EvalCase[]> {
    const { data } = await supabaseAdmin
      .from("fraud_gold_test_cases")
      .select("id, product_line, narrative, ground_truth, source")
      .order("id");
    return (data ?? []).map((r) => ({
      id: `${r.product_line}:${r.id}`,
      label: `${r.product_line} — ${String(r.narrative ?? "").slice(0, 60)}…`,
      expected: r.ground_truth as string,
      // The table's own marking, not an assumption. UC3 added `source`
      // precisely so seeded rows could not be counted as real signal.
      basis: (r as { source?: string }).source === "historical" ? "historical" : "authored",
    }));
  },

  async runCase(c: EvalCase): Promise<EvalOutcome> {
    const started = Date.now();
    const [lineId, rowId] = c.id.split(":");
    const { data } = await supabaseAdmin
      .from("fraud_gold_test_cases")
      .select("narrative")
      .eq("id", Number(rowId))
      .single();

    // UC3 and UC4 both export `getLine`; aliased so the two imports cannot shadow.
    const { getLine: getFraudLine } = await import("@/lib/fraud-workbench/lines/registry");
    const { runBacktestScore } = await import("@/lib/fraud-workbench/agents/pipeline");
    const line = getFraudLine(lineId);
    const { fraudScore, riskBand } = await runBacktestScore(line, (data?.narrative as string) ?? "");

    // The gold set records fraud/legitimate; the engine produces a band. The
    // mapping is stated here rather than hidden in a comparison: HIGH and
    // CRITICAL are the bands that route a claim to an investigator.
    const actual = riskBand === "HIGH" || riskBand === "CRITICAL" ? "fraud" : "legitimate";
    return {
      actual,
      passed: actual === c.expected,
      detail: `score ${fraudScore}, band ${riskBand}`,
      durationMs: Date.now() - started,
    };
  },
};

// ---------------------------------------------------------------------------
// UC1 — Claims triage. Scenarios whose hints assert a checkable outcome.
// ---------------------------------------------------------------------------

export const uc1ClaimsSuite: EvalSuite = {
  id: "uc1_claims_scenarios",
  label: "UC1 Claims — demo scenarios by triage outcome",
  useCase: "UC1",
  basis: "authored",
  cost: "model",
  // UC1's runner imports lib/gemini directly — there is no Ollama path, so
  // this is fixed rather than read from the environment.
  provider: () => "gemini",
  whatFailureMeans:
    "A claim reached a different STP decision, severity band or fraud risk than its scenario asserts. STP is a rule engine, so an STP failure points upstream at extraction, coverage or severity — the agents that are models.",

  async listCases(): Promise<EvalCase[]> {
    const { DEMO_SCENARIOS } = await import("@/lib/claim-workbench/demo-scenarios");
    // A scenario with no `expected` is excluded rather than given an invented
    // one. Three of four carry a checkable assertion; the subrogation scenario's
    // hint is about liability, which has no single field to check against.
    return DEMO_SCENARIOS.filter((s) => s.expected).map((s) => ({
      id: s.id,
      label: s.label,
      expected: describeExpected(s.expected!),
      basis: "authored" as const,
    }));
  },

  async runCase(c: EvalCase): Promise<EvalOutcome> {
    const started = Date.now();
    const { DEMO_SCENARIOS } = await import("@/lib/claim-workbench/demo-scenarios");
    const { runTriagePipeline } = await import("@/lib/claim-workbench/agents/pipeline");
    const scenario = DEMO_SCENARIOS.find((s) => s.id === c.id)!;

    // claimId null: an evaluation must not write fictional claims into the
    // workbench's own history, the same choice UC3's backtest path made.
    const result = await runTriagePipeline(null as unknown as number, scenario.fnolText);

    const actual = {
      stpEligible: result.stp.stp_eligible,
      severityBand: result.severity.overall_band,
      fraudRisk: result.fraud.fraud_risk,
      siuReferral: result.fraud.siu_referral,
    };

    const e = scenario.expected!;
    const problems: string[] = [];
    if (e.stpEligible !== undefined && actual.stpEligible !== e.stpEligible)
      problems.push(`STP ${actual.stpEligible}, expected ${e.stpEligible}`);
    if (e.severityBand !== undefined && actual.severityBand !== e.severityBand)
      problems.push(`band ${actual.severityBand}, expected ${e.severityBand}`);
    if (e.fraudRisk !== undefined && actual.fraudRisk !== e.fraudRisk)
      problems.push(`fraud ${actual.fraudRisk}, expected ${e.fraudRisk}`);
    if (e.siuReferral !== undefined && actual.siuReferral !== e.siuReferral)
      problems.push(`SIU ${actual.siuReferral}, expected ${e.siuReferral}`);

    return {
      actual: describeExpected(actual),
      passed: problems.length === 0,
      detail: problems.join("; ") || undefined,
      durationMs: Date.now() - started,
      tokens: result.totalTokens,
    };
  },
};

function describeExpected(e: {
  stpEligible?: boolean;
  severityBand?: string;
  fraudRisk?: string;
  siuReferral?: boolean;
}): string {
  return [
    e.stpEligible !== undefined ? `STP=${e.stpEligible}` : null,
    e.severityBand ? `band=${e.severityBand}` : null,
    e.fraudRisk ? `fraud=${e.fraudRisk}` : null,
    e.siuReferral !== undefined ? `SIU=${e.siuReferral}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

// ---------------------------------------------------------------------------
// UC2 — Policy Q&A. A separate Python service, reached over HTTP.
// ---------------------------------------------------------------------------

const UC2_BASE = process.env.UC2_BASE_URL ?? "http://localhost:8000";

/**
 * UC2 is a Python/FastAPI service, not part of this Next.js app, so its suite
 * calls it over HTTP.
 *
 * IT DOES NOT CHECK ANSWER CORRECTNESS, and the label says so. UC2 has no
 * answer key: its cases are the demo questions each line registers, and they
 * carry no expected answer. Writing one by running the system and recording
 * what it said would test nothing — an expectation reverse-engineered from
 * current output can never fail for the right reason.
 *
 * What it does check is worth checking: that every registered question still
 * gets a grounded, cited answer rather than the no-information fallback. That
 * catches an empty index, a broken retriever, a provider outage and a
 * mis-ingested wording — all of which are silent from the outside.
 *
 * When the service is not running, `listCases` throws and the runner records a
 * suite ERROR — deliberately not "0 of 0 passed", which would report a green
 * run for a use case that was never evaluated.
 */
export const uc2PolicyQaSuite: EvalSuite = {
  id: "uc2_policy_qa_answerability",
  label: "UC2 Policy Q&A — every demo question still gets a cited answer",
  useCase: "UC2",
  basis: "authored",
  cost: "model",
  provider: () => `uc2-service @ ${UC2_BASE}`,
  whatFailureMeans:
    "A registered demo question stopped getting a grounded answer: the retriever returned nothing usable, a guardrail withheld it, or no source was cited. This suite does NOT check whether the answer is correct — UC2 has no answer key, and inventing one from current output would test nothing.",

  async listCases(): Promise<EvalCase[]> {
    const res = await fetch(`${UC2_BASE}/lines`).catch(() => null);
    if (!res || !res.ok) {
      throw new Error(
        `UC2 service not reachable at ${UC2_BASE} — start uc2-policy-qa or set UC2_BASE_URL. ` +
          "Reported as an error rather than as an empty pass, so a use case that was never evaluated cannot read as green."
      );
    }
    const lines = (await res.json()) as { id: string; label: string; demo_questions: string[] }[];
    return lines.flatMap((line) =>
      (line.demo_questions ?? []).map((q, i) => ({
        id: `${line.id}:${i}`,
        label: `${line.label} — ${q.slice(0, 60)}`,
        expected: "a cited answer, not the no-information fallback",
        basis: "authored" as const,
      }))
    );
  },

  async runCase(c: EvalCase): Promise<EvalOutcome> {
    const started = Date.now();
    const [lineId, index] = c.id.split(":");
    const linesRes = await fetch(`${UC2_BASE}/lines`);
    const lines = (await linesRes.json()) as { id: string; demo_questions: string[] }[];
    const question = lines.find((l) => l.id === lineId)?.demo_questions?.[Number(index)];
    if (!question) throw new Error(`no demo question ${c.id}`);

    const res = await fetch(`${UC2_BASE}/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, mode: "agent", hybrid: true }),
    });
    if (!res.ok) throw new Error(`UC2 /ask returned ${res.status}`);
    const body = (await res.json()) as {
      answer: string;
      confidence: number;
      guardrail_triggered: boolean;
      sources: string[];
    };

    const problems: string[] = [];
    if (body.guardrail_triggered) problems.push("a guardrail withheld the answer");
    if ((body.sources ?? []).length === 0) problems.push("no source cited");
    if (/couldn'?t find|no information|unable to answer/i.test(body.answer)) {
      problems.push("answered with the no-information fallback");
    }

    return {
      actual: problems.length === 0 ? `answered, ${body.sources.length} source(s)` : problems.join("; "),
      passed: problems.length === 0,
      detail: `confidence ${body.confidence}`,
      durationMs: Date.now() - started,
      guardrailTriggered: body.guardrail_triggered,
    };
  },
};

// ---------------------------------------------------------------------------
// UC4 — Submission-to-Quote. Free: validation, exposure, loss, triage and the
// deterministic extraction involve no model at all, which is the whole reason
// they can be evaluated as a regression set rather than sampled.
// ---------------------------------------------------------------------------

interface StqGoldCase {
  id: string;
  label: string;
  packRef: string;
  lineId: string;
  includeLateArrival: boolean;
  expectedVerdict: string;
  expectedFailedRules: string[];
  mustNotFail: string[];
  expectedTriageBand: string;
  expectedTotalTiv: number;
  expectedClaimCount: number;
  expectedTotalIncurred: number;
  minTopFiveConcentrationPct: number;
  /**
   * How much of the schedule must sit in regions the line's profile treats as
   * catastrophe-exposed.
   *
   * Keyed on the profile rather than on a region's name: the case previously
   * named "Gulf Coast", so re-cutting the pack as UK risks made it assert
   * against a region that no longer exists — and a threshold checked against
   * an absent region reads 0% and fails for the wrong reason.
   */
  minCatRegionSharePct: number;
}

const UC4_STQ_GOLD = path.join(
  process.cwd(),
  "data",
  "underwriting-workbench",
  "gold",
  "stq_sample_pack.json"
);

function stqGold(): { cases: StqGoldCase[] } {
  return JSON.parse(fs.readFileSync(UC4_STQ_GOLD, "utf8"));
}

export const uc4StqSuite: EvalSuite = {
  id: "uc4_stq_deterministic",
  label: "UC4 Submission-to-Quote — deterministic layers",
  useCase: "UC4",
  basis: "authored",
  cost: "free",
  provider: () => "none (deterministic)",
  whatFailureMeans:
    "A seeded defect stopped being found, a figure read from the pack changed, or a rule that should stay silent fired. No model is involved, so the cause is a code change — not model variance.",

  async listCases(): Promise<EvalCase[]> {
    return stqGold().cases.map((c) => ({
      id: c.id,
      label: c.label,
      expected: `${c.expectedVerdict} · ${c.expectedFailedRules.length} failing rule(s) · ${c.expectedTriageBand}`,
      basis: "authored",
    }));
  },

  async runCase(c: EvalCase): Promise<EvalOutcome> {
    const started = Date.now();
    const spec = stqGold().cases.find((g) => g.id === c.id)!;

    const { buildSampleContext } = await import("@/lib/underwriting-workbench/stq/sample-run");
    const { runValidation } = await import("@/lib/underwriting-workbench/stq/validation");
    const { runTriage } = await import("@/lib/underwriting-workbench/stq/triage");
    const { runExposureAnalysis } = await import("@/lib/underwriting-workbench/stq/exposure");
    const { runLossAnalysis } = await import("@/lib/underwriting-workbench/stq/loss");

    const ctx = await buildSampleContext({
      packRef: spec.packRef,
      lineId: spec.lineId,
      includeLateArrival: spec.includeLateArrival,
    });

    const validation = runValidation(ctx);
    const triage = runTriage(ctx, validation);
    const exposure = runExposureAnalysis(ctx);
    const loss = runLossAnalysis(ctx);

    const failed = new Set(validation.findings.filter((f) => f.status === "fail").map((f) => f.rule_id));
    const problems: string[] = [];

    if (validation.verdict !== spec.expectedVerdict) {
      problems.push(`verdict "${validation.verdict}" ≠ "${spec.expectedVerdict}"`);
    }
    for (const rule of spec.expectedFailedRules) {
      if (!failed.has(rule)) problems.push(`${rule} no longer fires`);
    }
    // The false-positive control: a validator that flags everything scores
    // perfectly on recall, so the rules that must stay silent are asserted too.
    for (const rule of spec.mustNotFail) {
      if (failed.has(rule)) problems.push(`${rule} fired but must not`);
    }
    if (triage.band !== spec.expectedTriageBand) {
      problems.push(`band ${triage.band} ≠ ${spec.expectedTriageBand}`);
    }
    if (exposure.totalTiv !== spec.expectedTotalTiv) {
      problems.push(`TIV ${exposure.totalTiv} ≠ ${spec.expectedTotalTiv}`);
    }
    if (loss.claimCount !== spec.expectedClaimCount) {
      problems.push(`claims ${loss.claimCount} ≠ ${spec.expectedClaimCount}`);
    }
    if (loss.totalIncurred !== spec.expectedTotalIncurred) {
      problems.push(`incurred ${loss.totalIncurred} ≠ ${spec.expectedTotalIncurred}`);
    }
    if ((exposure.topFiveConcentrationPct ?? 0) < spec.minTopFiveConcentrationPct) {
      problems.push(`top-five concentration ${exposure.topFiveConcentrationPct}% below ${spec.minTopFiveConcentrationPct}%`);
    }
    const catRegions = new Set(getStqProfile("property").catRegions);
    const catShare = exposure.byRegion
      .filter((r) => catRegions.has(r.region))
      .reduce((t, r) => t + r.sharePct, 0);
    if (catShare < spec.minCatRegionSharePct) {
      problems.push(
        `catastrophe-region share ${Math.round(catShare)}% below ${spec.minCatRegionSharePct}% (${Array.from(catRegions).join(", ")})`
      );
    }
    // Every material finding must still carry its source.
    const unsourced = [...exposure.insights, ...loss.insights].filter((i) => i.evidence.length === 0);
    if (unsourced.length > 0) problems.push(`${unsourced.length} insight(s) lost their evidence`);

    return {
      actual: `${validation.verdict} · ${failed.size} failing · ${triage.band}`,
      passed: problems.length === 0,
      detail: problems.join("; ") || undefined,
      durationMs: Date.now() - started,
      guardrailTriggered: false,
    };
  },
};

export const SUITES: EvalSuite[] = [
  uc1ClaimsSuite,
  uc2PolicyQaSuite,
  uc3FraudSuite,
  uc4UnderwritingSuite,
  uc4StqSuite,
  uc5BordereauxSuite,
];

export function getSuite(id: string): EvalSuite | undefined {
  return SUITES.find((s) => s.id === id);
}

export const FREE_SUITES = SUITES.filter((s) => s.cost === "free");
