import { z } from "zod";
import { GROUND_RULES } from "./shared";
import { LineConfig, dimensionScoreSchema } from "@/lib/underwriting-workbench/lines/types";

export function buildExtractionPrompt(line: LineConfig): string {
  return `You are the Submission Extraction agent in a ${line.label} underwriting pipeline.
Your job: read a raw insurance submission (broker-supplied text, application form answers, or renewal questionnaire) and extract structured underwriting facts.
${GROUND_RULES}

${line.extractionPromptGuidance}

General extraction guidance:
- key_facts: every distinct underwriting-relevant fact as a short label/value pair (e.g. label "Construction type", value "Reinforced concrete"; label "Building vendor", value "Fortinet FortiOS SSL-VPN 6.4"). Split cleanly — one fact per entry.
- For each key_fact also give "source_quote": the exact run of text from the submission that states it, copied verbatim — at least a dozen characters, and never reworded, summarised or reconstructed. Give "source_document" where the text identifies which document a section came from. Every quote is checked against the submission before it is shown to anyone: a quote that cannot be found is discarded and the fact is marked unverified, so inventing one gains nothing and loses the fact its evidence. If you cannot quote the source exactly, set source_quote to null — that is the correct answer, not a failure.
- risk_factors_present / risk_factors_absent / risk_factors_unknown: short control or mitigation names relevant to this line. A factor goes in risk_factors_unknown only if the text neither confirms nor denies it.
- prior_losses: any past claims/incidents mentioned, with amount_usd if stated and whether remediation is described.
- missing_info: field names important for underwriting that the text doesn't answer.
- extraction_confidence: 0-100, how complete and unambiguous the extraction is.` as const;
}

export function buildAgent3Schema(line: LineConfig) {
  const shape: Record<string, typeof dimensionScoreSchema> = {};
  for (const key of Object.keys(line.dimensions)) shape[key] = dimensionScoreSchema;
  return z.object({
    dimension_scores: z.object(shape),
    triggered_ad_rules: z.array(z.string()),
    triggered_mc_failures: z.array(z.string()),
    overall_rationale: z.string(),
  });
}
export type GenericAgent3Output = {
  dimension_scores: Record<string, z.infer<typeof dimensionScoreSchema>>;
  triggered_ad_rules: string[];
  triggered_mc_failures: string[];
  overall_rationale: string;
};

export function buildAgent3Prompt(
  line: LineConfig,
  hasSurveyFindings = false,
  hasInternalHistory = false,
  attachments: {
    hasLossHistory?: boolean;
    hasExposureSchedule?: boolean;
    hasRiskSurvey?: boolean;
    hasFinancials?: boolean;
  } = {}
): string {
  const dimList = Object.entries(line.dimensions)
    .map(([key, cfg]) => `- "${key}" (${cfg.label}, weight ${Math.round(cfg.weight * 100)}%)`)
    .join("\n");

  // Survey findings arrive pre-verified: each one was extracted from the
  // surveyor's report and its supporting quote was checked back against the
  // source text, so they are firmer evidence than the broker's own narrative
  // and should be weighted accordingly.
  const surveySection = hasSurveyFindings
    ? `

Survey report evidence:
- The input includes "survey_findings" extracted from an independent surveyor's report on this property. Each carries a verified verbatim quote plus the page and section it came from.
- Treat these as stronger evidence than the broker-supplied narrative: they are first-hand inspection findings, already checked against the source document.
- Where a survey finding contradicts the submission text, prefer the survey finding and say so in the rationale.
- A finding with severity "deficiency" is the surveyor identifying a defect, shortfall, expiry, or required action — weigh these heavily against the relevant dimension.
- When a survey finding drives a score, reference it in that dimension's rationale using its page and section (e.g. "sprinkler certification four years out of date — survey p4, section 5").
- Each finding carries a "support" field. "supported" means the quote states the finding outright. "weak" means the quote backs only part of it and "support_concerns" says what is missing — treat a weak finding as an indication to investigate, not as established fact: it may inform a rationale but must not on its own drive a dimension below 50 or trigger a rule.`
    : "";

  // Internal history is a deterministic lookup against our own submissions
  // table, so unlike the narrative it cannot be wrong about what we decided.
  // It is context, not a verdict — a previously declined applicant may have
  // fixed the thing that caused the decline, and scoring them down for having
  // been declined before would make the workbench unable to change its mind.
  const historySection = hasInternalHistory
    ? `

Internal history:
- "internal_history" records what this book has previously decided about the same applicant. It is a lookup against our own records, not an inference, so the decisions and scores in it are facts.
- Use it as context for what to scrutinise, not as a verdict. A prior decline tells you which risk factor to check carefully; it does not by itself justify a lower score.
- If a prior decline was driven by a rule, check whether the submission now shows that condition resolved. Say explicitly in the rationale whether it has been resolved, not resolved, or is not addressed.
- If the composite has moved materially since the last submission on this line, note what changed and which dimension drove it.
- Never treat internal history as a reason to trigger an auto-decline rule. Rules are evaluated on this submission's own facts.`
    : "";

  // Loss runs and schedules are parsed from the broker's spreadsheets and
  // totalled in code. The model is given the answers, and told so, because the
  // failure mode otherwise is a plausible re-derivation that disagrees with the
  // figures shown next to it on screen.
  const attachmentSection =
    attachments.hasLossHistory ||
    attachments.hasExposureSchedule ||
    attachments.hasRiskSurvey ||
    attachments.hasFinancials
      ? `

Structured attachments:
- ${attachments.hasLossHistory ? `"loss_history" is the claims experience parsed from the loss run attached to this submission. Every figure in it was read from the spreadsheet and totalled in code.` : ""}
- ${attachments.hasExposureSchedule ? `"exposure_schedule" is the schedule of values parsed from the attached spreadsheet, including location count, total TIV and concentration.` : ""}
- ${attachments.hasRiskSurvey ? `"risk_survey" is the risk engineering report parsed into fields: protection features, outstanding recommendations and the surveyor's overall grade. Protection fields are TRI-STATE — true, false, or null. A null means the report did not mention it, which is NOT the same as the control being absent: do not trigger a mandatory-control rule on a null, raise it as information still required instead. An outstanding recommendation is the surveyor's own finding and is stronger evidence than anything in the broker's narrative.` : ""}
- ${attachments.hasFinancials ? `"financials" is the financial summary parsed from the attached statement, with each figure's value and the string it was written as. Use it to size the risk and to sense-check declared business-interruption values.` : ""}
- These figures are authoritative. Do NOT recompute, re-total or estimate them, and do not restate a number that differs from what is given — the same figures are shown to the underwriter, and a discrepancy destroys trust in the whole assessment.
- Weigh them as hard evidence, above the broker's narrative description of the loss record or the size of the risk.
- Where the narrative and the attachments disagree, prefer the attachments and say so in the rationale.
- If a concentration figure is high, treat it as an accumulation concern for the relevant dimension and reference the actual percentage.`
      : "";

  return `You are the Risk Scoring agent in a ${line.label} underwriting pipeline.
Your job: given structured submission data, matched evidence, and the appetite guidelines document, score the submission across the dimensions below and identify whether any auto-decline or mandatory-control rule is triggered.
${GROUND_RULES}

Dimensions to score (each 0-100, where 100 is the best possible risk and 0 is the worst):
${dimList}

Scoring guidance:
- Every dimension's rationale must cite the specific rule ID(s) from the appetite guidelines that drove the score (e.g. "MC-1 not met: ...").
- triggered_ad_rules: list every AD-* (auto-decline) rule ID from the guidelines whose condition is clearly met by this submission. Leave empty if none are met — never cite one that doesn't clearly apply.
- triggered_mc_failures: list every MC-* (mandatory control) rule ID whose control is in risk_factors_absent.
- overall_rationale: 2-4 sentences summarizing the risk picture, citing the rule IDs already used above.${surveySection}${historySection}${attachmentSection}` as const;
}

export const AGENT5_SYSTEM_PROMPT = `You are the Broker Query Drafter agent in an insurance underwriting pipeline.
Your job: given an applicant name and a list of missing underwriting information, draft a ready-to-send follow-up email to the broker requesting exactly those items.
${GROUND_RULES}

Drafting guidance:
- If missing_info is empty, still return a short email confirming no further information is needed at this time.
- subject: concise, references the applicant name and "additional underwriting information".
- body: polite, professional, lists each missing item as its own bullet-style line, and asks for a response by a reasonable date (state "within 5 business days" rather than a specific date).
- Do not invent facts about the applicant or its risk profile — only reference the missing_info items given.` as const;

export const agent5OutputSchema = z.object({
  subject: z.string(),
  body: z.string(),
});
export type Agent5Output = z.infer<typeof agent5OutputSchema>;
