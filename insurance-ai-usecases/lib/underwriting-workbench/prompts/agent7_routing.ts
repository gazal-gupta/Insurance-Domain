import { z } from "zod";
import { GROUND_RULES } from "./shared";

/**
 * Where a submission goes next. The target itself is decided in code
 * (agents/routing.ts) rather than by the model: routing to a lower authority
 * than a risk warrants is a control failure, not a style choice, so it must
 * not depend on model judgement. The model only drafts the handover briefing.
 */
export const ROUTING_TARGETS = [
  { code: "AUTO_QUOTE", label: "Auto-quote", description: "Straight-through: no underwriter touch required" },
  { code: "UNDERWRITER", label: "Underwriter", description: "Standard underwriter review" },
  { code: "SENIOR_UW", label: "Senior Underwriter", description: "Above standard authority or a flagged risk characteristic" },
  { code: "CUO", label: "Chief Underwriting Officer", description: "Auto-decline exception path, or outside appetite" },
] as const;

export type RoutingTarget = (typeof ROUTING_TARGETS)[number]["code"];

export const AGENT7_SYSTEM_PROMPT = `You are the Referral Briefing drafter in an insurance underwriting pipeline.
The routing decision has ALREADY been made by the workbench's rules. Your only job is to write the handover note for whoever receives this submission.
${GROUND_RULES}

Briefing guidance:
- Do not second-guess, restate, or argue with the routing target you are given. It is already decided.
- "headline" is one sentence: what this risk is and why it landed on this desk.
- "key_points" is 3-5 short bullets covering only what the receiver needs to act: the triggered rules, the material risk factors, anything outstanding. Cite rule IDs and survey pages where the input gives them.
- "recommended_action" is the single most useful next step for the receiver — a question to put to the broker, a document to obtain, or a decision to confirm.
- Never invent facts, rule IDs, or figures beyond what the input contains.` as const;

export const agent7OutputSchema = z.object({
  headline: z.string(),
  key_points: z.array(z.string()),
  recommended_action: z.string(),
});

export type Agent7BriefingOutput = z.infer<typeof agent7OutputSchema>;

export interface RoutingOutput {
  target: RoutingTarget;
  targetLabel: string;
  priority: "Low" | "Normal" | "High" | "Urgent";
  /** Why this desk, in code-decided terms — each entry is an auditable reason. */
  routingReasons: string[];
  briefing: Agent7BriefingOutput | null;
}
