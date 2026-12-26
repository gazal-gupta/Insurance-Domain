import { Agent1Output } from "@/lib/claim-workbench/prompts/agent1_extraction";
import { Agent2Output } from "@/lib/claim-workbench/prompts/agent2_coverage";
import { Agent3Output } from "@/lib/claim-workbench/prompts/agent3_severity";
import { Agent4Output } from "@/lib/claim-workbench/prompts/agent4_fraud";
import { Agent7Output, STP_CRITERIA } from "@/lib/claim-workbench/prompts/agent7_stp";

function noInjuries(injuries: string | null): boolean {
  if (injuries === null) return true;
  return /^\s*(no(ne)?|n\/a|nil)\b/i.test(injuries);
}

// Agent 7: deterministic STP rule engine — no LLM (Claude.md section 4).
export function evaluateStp(
  extraction: Agent1Output,
  coverage: Agent2Output,
  severity: Agent3Output,
  fraud: Agent4Output
): Agent7Output {
  const failures: Agent7Output["failed_criteria"] = [];
  const fail = (code: string, reason: string) => {
    const criterion = STP_CRITERIA.find((c) => c.code === code)!;
    failures.push({ code, description: criterion.description, reason });
  };

  if (coverage.coverage_status !== "covered") {
    fail("STP-1", `coverage_status is '${coverage.coverage_status}'`);
  } else if (coverage.exclusions_to_check.length > 0) {
    fail("STP-1", `exclusions to check: ${coverage.exclusions_to_check.join(", ")}`);
  }

  if (severity.overall_band !== "LOW") {
    fail("STP-2", `severity band is ${severity.overall_band}`);
  }

  if (fraud.fraud_risk !== "LOW") {
    fail("STP-3", `fraud risk is ${fraud.fraud_risk}`);
  } else if (fraud.signals.length > 0) {
    fail("STP-3", `${fraud.signals.length} fraud signal(s) present`);
  }

  if (!noInjuries(extraction.injuries)) {
    fail("STP-4", `injuries reported: ${extraction.injuries}`);
  }

  if (severity.reserve_recommended >= 5000) {
    fail("STP-5", `recommended reserve £${severity.reserve_recommended} is not under £5,000`);
  }

  if (coverage.requires_human_review) {
    fail("STP-6", coverage.review_reason ?? "coverage review requires a human");
  }

  if (extraction.completeness_score < 80) {
    fail("STP-7", `completeness score ${extraction.completeness_score} is below 80`);
  }

  return { stp_eligible: failures.length === 0, failed_criteria: failures };
}
