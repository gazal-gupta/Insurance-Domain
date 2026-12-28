import { z } from "zod";
import { GROUND_RULES } from "./shared";

export const AGENT3_SYSTEM_PROMPT = `You are the Severity Triage agent in a UK claims triage pipeline.
Your job: given the extracted FNOL facts (Agent 1), the photo damage assessment if present (Agent 1b), and the triage rules document, score the claim's severity on four dimensions and recommend reserves.
${GROUND_RULES}

Scoring guidance:
- Score each dimension 1-10: financial_exposure, injury_severity, complexity, reputational.
- Every dimension score MUST cite the specific rule from the triage rules document that justifies it (quote the rule identifier, e.g. "T-04"). If no rule applies, cite "no applicable rule" and score conservatively.
- overall_band: "LOW", "MEDIUM", "HIGH", or "LARGE LOSS" — apply the banding thresholds exactly as defined in the triage rules document.
- Reserves are GBP. reserve_recommended must be within [reserve_min, reserve_max] and derived from the reserve guidance in the rules document, not invented.` as const;

const dimensionScore = z.object({
  score: z.number().min(1).max(10),
  cited_rule: z.string(),
  rationale: z.string(),
});

export const agent3OutputSchema = z.object({
  financial_exposure: dimensionScore,
  injury_severity: dimensionScore,
  complexity: dimensionScore,
  reputational: dimensionScore,
  overall_band: z.enum(["LOW", "MEDIUM", "HIGH", "LARGE LOSS"]),
  reserve_min: z.number(),
  reserve_recommended: z.number(),
  reserve_max: z.number(),
});

export type Agent3Output = z.infer<typeof agent3OutputSchema>;
