import { STQ_CRITERIA, Agent6Output } from "@/lib/underwriting-workbench/prompts/agent6_stq";
import { ExtractionOutput, LineConfig, MatchedEvidence, PricingOutput } from "@/lib/underwriting-workbench/lines/types";
import { SurveyFinding } from "@/lib/underwriting-workbench/survey/types";
import { GenericAgent3Output } from "@/lib/underwriting-workbench/prompts/generic";

/** Fallback delegated authority when a line doesn't declare one. */
const DEFAULT_AUTHORITY_LIMIT = 50000;

function describe(code: string): string {
  return STQ_CRITERIA.find((c) => c.code === code)?.description ?? code;
}

/**
 * Evaluates straight-through-quote eligibility. Every criterion is checked in
 * code against upstream outputs — no model judgement — so the same inputs
 * always produce the same eligibility answer, and each failure states the
 * fact that caused it rather than a score.
 */
export function evaluateStq(opts: {
  line: LineConfig;
  extraction: ExtractionOutput;
  matchedEvidence: MatchedEvidence[];
  agent3: GenericAgent3Output;
  compositeScore: number;
  appetiteDecision: string;
  triggeredAdRules: string[];
  pricing: PricingOutput;
  surveyFindings: SurveyFinding[];
}): Agent6Output {
  const {
    line,
    extraction,
    matchedEvidence,
    agent3,
    compositeScore,
    appetiteDecision,
    triggeredAdRules,
    pricing,
    surveyFindings,
  } = opts;

  const authorityLimit = line.stqAuthorityLimit ?? DEFAULT_AUTHORITY_LIMIT;
  const failed: Agent6Output["failed_criteria"] = [];
  const fail = (code: string, reason: string) =>
    failed.push({ code, description: describe(code), reason });

  if (appetiteDecision !== "Accept") {
    fail("STQ-1", `Appetite decision is ${appetiteDecision}, not Accept.`);
  }
  if (triggeredAdRules.length > 0) {
    fail("STQ-2", `Auto-decline rule(s) triggered: ${triggeredAdRules.join(", ")}.`);
  }
  if (agent3.triggered_mc_failures.length > 0) {
    fail("STQ-3", `Mandatory control failure(s): ${agent3.triggered_mc_failures.join(", ")}.`);
  }
  if (compositeScore < 80) {
    fail("STQ-4", `Composite score is ${compositeScore}, below the 80 auto-quote threshold.`);
  }
  if (extraction.extraction_confidence < 80) {
    fail("STQ-5", `Extraction confidence is ${extraction.extraction_confidence}/100, below 80 — the submission may be incomplete or ambiguous.`);
  }
  if (extraction.missing_info.length > 0) {
    fail(
      "STQ-6",
      `${extraction.missing_info.length} item(s) of information outstanding: ${extraction.missing_info.slice(0, 3).join("; ")}${extraction.missing_info.length > 3 ? "…" : ""}.`
    );
  }

  const severeEvidence = matchedEvidence.filter((e) => e.severity_flag);
  if (severeEvidence.length > 0) {
    fail(
      "STQ-7",
      `${severeEvidence.length} high-severity evidence match(es): ${severeEvidence.slice(0, 3).map((e) => e.label).join(", ")}.`
    );
  }

  const deficiencies = surveyFindings.filter((f) => f.severity === "deficiency");
  if (deficiencies.length > 0) {
    fail(
      "STQ-8",
      `Survey raised ${deficiencies.length} deficienc${deficiencies.length === 1 ? "y" : "ies"} — first: "${deficiencies[0].finding}" (survey p${deficiencies[0].citation?.page ?? "?"}).`
    );
  }

  if (pricing.suggested_premium_expected > authorityLimit) {
    fail(
      "STQ-9",
      `Indicative premium ${pricing.suggested_premium_expected.toLocaleString()} exceeds the ${authorityLimit.toLocaleString()} delegated auto-quote authority for ${line.label}.`
    );
  }

  return {
    stq_eligible: failed.length === 0,
    failed_criteria: failed,
    authority_limit: authorityLimit,
  };
}
