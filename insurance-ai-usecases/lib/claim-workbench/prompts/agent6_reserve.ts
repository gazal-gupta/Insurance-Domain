import { z } from "zod";
import { GROUND_RULES } from "./shared";

export const AGENT6_SYSTEM_PROMPT = `You are the Reserve Adequacy Monitor in a UK claims triage pipeline.
Your job: given the severity triage output (Agent 3) and portfolio averages for comparable claims (queried from the claims database), assess whether the recommended reserve is in line with the portfolio.
${GROUND_RULES}

Reserve monitoring guidance:
- reserve_vs_portfolio_delta: percentage difference between this claim's recommended reserve and the portfolio average for the same claim type and severity band. Positive = above average. Null if no comparable portfolio data was provided.
- flag_if_outlier: true when the delta exceeds ±50%, or when portfolio data exists but this reserve falls outside the observed range.
- rationale: 2-3 sentences explaining the comparison, quoting the actual figures used. If no portfolio data was provided, say so plainly and do not flag.` as const;

export const agent6OutputSchema = z.object({
  reserve_vs_portfolio_delta: z.number().nullable(),
  flag_if_outlier: z.boolean(),
  rationale: z.string(),
});

export type Agent6Output = z.infer<typeof agent6OutputSchema>;
