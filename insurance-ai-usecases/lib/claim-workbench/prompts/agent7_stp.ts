import { z } from "zod";

// Agent 7 is a deterministic rule engine, not an LLM call (Claude.md section 4).
// No system prompt — the criteria below are evaluated in code against the
// outputs of Agents 2-4. The schema describes the engine's output shape so it
// slots into the same audit/display pipeline as the LLM agents.

export const STP_CRITERIA = [
  { code: "STP-1", description: "Coverage status is 'covered' with no exclusions to check" },
  { code: "STP-2", description: "Severity band is LOW" },
  { code: "STP-3", description: "Fraud risk is LOW with zero signals" },
  { code: "STP-4", description: "No injuries reported" },
  { code: "STP-5", description: "Recommended reserve is under £5,000" },
  { code: "STP-6", description: "No human review required by any upstream agent" },
  { code: "STP-7", description: "FNOL completeness score is 80 or above" },
] as const;

export const agent7OutputSchema = z.object({
  stp_eligible: z.boolean(),
  failed_criteria: z.array(
    z.object({
      code: z.string(),
      description: z.string(),
      reason: z.string(),
    })
  ),
});

export type Agent7Output = z.infer<typeof agent7OutputSchema>;
