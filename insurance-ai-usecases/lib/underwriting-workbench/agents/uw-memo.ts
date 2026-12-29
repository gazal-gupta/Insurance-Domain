// The underwriting memo — the file note an underwriter would otherwise write.
//
// The referral briefing this replaces was three fields: a headline, some
// bullets and a recommended action. That is enough to hand a risk to a
// colleague and not enough to put on a file. A memo has to state the exposure,
// the loss record, the appetite position with the rules behind it, how the
// price was arrived at, and what the risk is subject to.
//
// Every figure in it is supplied by code — composite, premium, TIV, incurred,
// rules triggered — and the model is given them as facts to arrange, never
// asked to derive one. The subjectivities are the part worth reading: a memo
// that says "accept" without saying what it is conditional on is not a memo.

import { z } from "zod";
import { GROUND_RULES } from "@/lib/underwriting-workbench/prompts/shared";
import { LineConfig, AppetiteDecision } from "@/lib/underwriting-workbench/lines/types";

export const uwMemoSchema = z.object({
  /** One sentence a head of underwriting could read on its own. */
  headline: z.string(),
  risk_summary: z.string(),
  exposure_summary: z.string(),
  loss_history_summary: z.string(),
  key_findings: z.array(z.string()),
  appetite_position: z.string(),
  pricing_rationale: z.string(),
  /** What the position is conditional on — the operative part of any memo. */
  subjectivities: z.array(z.string()),
  information_still_required: z.array(z.string()),
  recommendation: z.string(),
});

export type UwMemoOutput = z.infer<typeof uwMemoSchema>;

export const UW_MEMO_SYSTEM_PROMPT = `You are drafting an underwriting file memo for a commercial submission that has already been assessed.

You are given the assessment as established facts: the extracted submission, the dimension scores, the appetite decision and the rules that drove it, the indicative pricing chain, the straight-through-quote result, any verified survey findings, any parsed loss history and exposure schedule, and what this book already knows about the applicant.
${GROUND_RULES}

Absolute rules for this memo:
1. Every figure you state must appear in the input exactly as given. Do not recompute, re-total, round differently, convert a currency, or infer a number that is not there. If a figure you want is absent, say it is not available rather than estimating it.
2. Do not introduce a risk factor, a loss, a location or a control that is not in the input.
3. Cite rule IDs where the appetite position depends on them, and state what the rule requires rather than only its code.
4. Where the input marks something as unknown or not stated, write it as unknown. Never convert "not mentioned" into "not present".
5. A survey finding marked "weak" is an indication to investigate, not an established fact — write it as something to confirm.

Section guidance:
- headline: one sentence — who, what, and the position taken.
- risk_summary: what the business is and what is being insured, in two or three sentences.
- exposure_summary: what is at risk and where. Use the parsed schedule figures if present, including concentration. If there is no schedule, say the exposure is described only in narrative.
- loss_history_summary: the claims record. Use the parsed loss-run figures if present. If no loss run was supplied, say so plainly — an absent loss run is itself an underwriting issue.
- key_findings: the handful of things that actually drove the assessment, worst first.
- appetite_position: the decision and why, naming the rules.
- pricing_rationale: how the indicative premium was arrived at from the base rate and loadings. If the risk was declined, say that no price is offered and why.
- subjectivities: what the position is conditional on — surveys to be completed, controls to be confirmed, information to be received, warranties required. Derive these from the actual gaps and weak findings in the input. If genuinely none, return an empty array rather than inventing one.
- information_still_required: the outstanding items, taken from the missing-information list and any unresolved queries.
- recommendation: what the underwriter should do next, in one or two sentences.

Write in plain professional English. No marketing language, no hedging filler, no restating these instructions.` as const;

/**
 * Assembles the memo input. Everything here is already-computed fact — the
 * function does no arithmetic of its own beyond selecting what to show, so the
 * memo and the screen can never disagree about a number.
 */
export function buildMemoInput(opts: {
  line: LineConfig;
  extraction: unknown;
  dimensionScores: unknown;
  compositeScore: number;
  appetiteDecision: AppetiteDecision;
  decisionRationale: string;
  triggeredAdRules: string[];
  triggeredMcFailures: string[];
  pricing: unknown;
  stq: unknown;
  routing: { target: string; priority: string; reasons: string[] };
  surveyFindings: { finding: string; severity: string; support?: string; page?: number | null }[];
  lossSummary: Record<string, unknown> | null;
  exposureSummary: Record<string, unknown> | null;
  internalHistoryNotes: string[];
  guidelines: string;
}): string {
  return JSON.stringify({
    product_line: opts.line.label,
    submission: opts.extraction,
    dimension_scores: opts.dimensionScores,
    composite_score: opts.compositeScore,
    appetite_decision: opts.appetiteDecision,
    decision_rationale: opts.decisionRationale,
    triggered_auto_decline_rules: opts.triggeredAdRules,
    triggered_mandatory_control_failures: opts.triggeredMcFailures,
    pricing: opts.pricing,
    straight_through_quote: opts.stq,
    routing: opts.routing,
    survey_findings: opts.surveyFindings,
    loss_history: opts.lossSummary,
    exposure_schedule: opts.exposureSummary,
    internal_history_notes: opts.internalHistoryNotes,
    appetite_guidelines: opts.guidelines,
  });
}

/**
 * Renders the memo as the plain text an underwriter would paste into a file
 * note or an email. Kept in code rather than asked of the model so the layout
 * is identical every time and nothing can be quietly dropped from it.
 */
export function renderMemoText(
  memo: UwMemoOutput,
  meta: { applicantName: string | null; lineLabel: string; decision: string; composite: number; submissionId: number | null }
): string {
  const line = (s: string) => s.trim();
  const bullets = (items: string[]) =>
    items.length > 0 ? items.map((i) => `  - ${line(i)}`).join("\n") : "  - None identified.";

  return [
    `UNDERWRITING MEMO`,
    `${meta.applicantName ?? "Unnamed applicant"} — ${meta.lineLabel}`,
    meta.submissionId != null ? `Submission #${meta.submissionId}` : null,
    `Position: ${meta.decision} · composite ${meta.composite}/100`,
    ``,
    line(memo.headline),
    ``,
    `RISK`,
    line(memo.risk_summary),
    ``,
    `EXPOSURE`,
    line(memo.exposure_summary),
    ``,
    `LOSS HISTORY`,
    line(memo.loss_history_summary),
    ``,
    `KEY FINDINGS`,
    bullets(memo.key_findings),
    ``,
    `APPETITE POSITION`,
    line(memo.appetite_position),
    ``,
    `PRICING`,
    line(memo.pricing_rationale),
    ``,
    `SUBJECT TO`,
    bullets(memo.subjectivities),
    ``,
    `INFORMATION STILL REQUIRED`,
    bullets(memo.information_still_required),
    ``,
    `RECOMMENDATION`,
    line(memo.recommendation),
    ``,
    `— Drafted by the Underwriting Workbench from the assessment above. Every figure is taken from the`,
    `  assessment record; the memo is a draft for underwriter review and is not a quotation or a binder.`,
  ]
    .filter((l) => l !== null)
    .join("\n");
}
