import { RoutingTarget, ROUTING_TARGETS } from "@/lib/underwriting-workbench/prompts/agent7_routing";
import { Agent6Output } from "@/lib/underwriting-workbench/prompts/agent6_stq";
import { MatchedEvidence, PricingOutput } from "@/lib/underwriting-workbench/lines/types";
import { SurveyFinding } from "@/lib/underwriting-workbench/survey/types";

/** Above this indicative premium a risk always needs senior sign-off. */
const SENIOR_PREMIUM_THRESHOLD = 150000;

export interface RoutingDecision {
  target: RoutingTarget;
  targetLabel: string;
  priority: "Low" | "Normal" | "High" | "Urgent";
  routingReasons: string[];
}

function label(target: RoutingTarget): string {
  return ROUTING_TARGETS.find((t) => t.code === target)?.label ?? target;
}

/**
 * Decides which desk a submission lands on. Deliberately rule-based: a Decline
 * must always retain a human exception path (the spec forbids a silent
 * auto-reject), and high-value or flagged risks must not be able to reach a
 * lower authority because a model judged them benign.
 */
export function decideRouting(opts: {
  appetiteDecision: string;
  triggeredAdRules: string[];
  triggeredMcFailures: string[];
  stq: Agent6Output;
  pricing: PricingOutput;
  matchedEvidence: MatchedEvidence[];
  surveyFindings: SurveyFinding[];
}): RoutingDecision {
  const { appetiteDecision, triggeredAdRules, triggeredMcFailures, stq, pricing, matchedEvidence, surveyFindings } =
    opts;

  const reasons: string[] = [];
  let target: RoutingTarget = "UNDERWRITER";
  let priority: RoutingDecision["priority"] = "Normal";

  if (appetiteDecision === "Decline") {
    // Never a dead end: a decline goes to the CUO so the exception path the
    // guardrails promise actually has a destination.
    target = "CUO";
    priority = "High";
    reasons.push(
      triggeredAdRules.length > 0
        ? `Auto-decline triggered by ${triggeredAdRules.join(", ")} — CUO exception path.`
        : "Decision is Decline — routed to CUO so an exception can be considered rather than silently rejected."
    );
  } else if (stq.stq_eligible) {
    target = "AUTO_QUOTE";
    priority = "Low";
    reasons.push("All straight-through-quote criteria passed — no underwriter touch required.");
  } else {
    reasons.push(
      `Straight-through quoting not available: ${stq.failed_criteria.map((c) => c.code).join(", ")}.`
    );
  }

  // Escalations apply to anything that isn't already at the CUO.
  if (target !== "CUO") {
    const severeEvidence = matchedEvidence.filter((e) => e.severity_flag);
    const deficiencies = surveyFindings.filter((f) => f.severity === "deficiency");

    if (pricing.suggested_premium_expected > SENIOR_PREMIUM_THRESHOLD) {
      target = "SENIOR_UW";
      priority = "High";
      reasons.push(
        `Indicative premium ${pricing.suggested_premium_expected.toLocaleString()} exceeds the ${SENIOR_PREMIUM_THRESHOLD.toLocaleString()} senior sign-off threshold.`
      );
    }
    if (triggeredMcFailures.length >= 1) {
      target = target === "AUTO_QUOTE" ? "UNDERWRITER" : target;
      reasons.push(`Mandatory control failure(s) ${triggeredMcFailures.join(", ")} require underwriter judgement.`);
    }
    if (severeEvidence.length > 0) {
      target = "SENIOR_UW";
      priority = priority === "High" ? "High" : "High";
      reasons.push(
        `High-severity evidence present (${severeEvidence.slice(0, 3).map((e) => e.label).join(", ")}) — senior review required.`
      );
    }
    if (deficiencies.length > 0) {
      target = target === "AUTO_QUOTE" ? "UNDERWRITER" : target;
      reasons.push(
        `Survey raised ${deficiencies.length} deficienc${deficiencies.length === 1 ? "y" : "ies"} requiring underwriter assessment.`
      );
    }
  }

  return { target, targetLabel: label(target), priority, routingReasons: reasons };
}
