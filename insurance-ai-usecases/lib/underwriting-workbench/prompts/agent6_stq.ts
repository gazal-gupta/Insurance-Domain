import { z } from "zod";

// Agent 6 is a deterministic rule engine, not an LLM call — the same pattern
// as UC1's STP agent. Straight-through quoting is a "significant effect"
// automated decision, so eligibility must be reproducible and inspectable:
// the criteria below are evaluated in code against the outputs of Agents 1-5,
// and every failure carries the reason it failed.
export const STQ_CRITERIA = [
  { code: "STQ-1", description: "Appetite decision is Accept" },
  { code: "STQ-2", description: "No auto-decline (AD-*) rule triggered" },
  { code: "STQ-3", description: "No mandatory control (MC-*) failures" },
  { code: "STQ-4", description: "Composite score is 80 or above" },
  { code: "STQ-5", description: "Extraction confidence is 80 or above" },
  { code: "STQ-6", description: "No outstanding missing information" },
  { code: "STQ-7", description: "No high-severity evidence match (e.g. ransomware-exploited CVE, extreme CAT zone)" },
  { code: "STQ-8", description: "No deficiencies raised in an attached survey report" },
  { code: "STQ-9", description: "Indicative premium is within delegated auto-quote authority" },
] as const;

export const agent6OutputSchema = z.object({
  stq_eligible: z.boolean(),
  failed_criteria: z.array(
    z.object({
      code: z.string(),
      description: z.string(),
      reason: z.string(),
    })
  ),
  authority_limit: z.number(),
});

export type Agent6Output = z.infer<typeof agent6OutputSchema>;
