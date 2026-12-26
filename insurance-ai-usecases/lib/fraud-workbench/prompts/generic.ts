import { z } from "zod";
import { GROUND_RULES } from "./shared";
import { FraudLineConfig, dimensionScoreSchema } from "@/lib/fraud-workbench/lines/types";

export function buildExtractionPrompt(line: FraudLineConfig): string {
  const entityKeys = line.entityTypes.map((e) => `"${e.key}" (${e.label})`).join(", ");
  return `You are the Claim Extraction agent in a ${line.label} fraud detection pipeline.
Your job: read a raw claim narrative and extract structured entities and facts.
${GROUND_RULES}

${line.extractionPromptGuidance}

General extraction guidance:
- entities: every distinct entity mentioned, each with entity_type set to exactly one of: ${entityKeys}. One entity per array entry — split cleanly (e.g. two phone numbers become two entries).
- claimant_name, incident_date, incident_summary, claimed_amount: null if not stated.
- extraction_confidence: 0-100, how complete and unambiguous the extraction is.` as const;
}

export function buildAgent2Schema(line: FraudLineConfig) {
  const shape: Record<string, typeof dimensionScoreSchema> = {};
  for (const key of Object.keys(line.dimensions)) shape[key] = dimensionScoreSchema;
  return z.object({
    dimension_scores: z.object(shape),
    overall_summary: z.string(),
  });
}
export type GenericAgent2Output = {
  dimension_scores: Record<string, z.infer<typeof dimensionScoreSchema>>;
  overall_summary: string;
};

export function buildAgent2Prompt(line: FraudLineConfig): string {
  const dimList = Object.entries(line.dimensions)
    .map(([key, cfg]) => `- "${key}" (${cfg.label}, weight ${Math.round(cfg.weight * 100)}%): ${cfg.description}`)
    .join("\n");

  return `You are the Fraud Dimension Scorer agent in a ${line.label} fraud detection pipeline.
Your job: given the raw claim narrative and its extracted entities, score the claim across the six dimensions below, each 0-100 where 0 = no concern and 100 = severe concern.
${GROUND_RULES}

Dimensions to score:
${dimList}

Scoring guidance:
- Every dimension MUST include a "quote" field containing the exact verbatim phrase from the raw claim narrative that justifies the score. If you cannot find a supporting quote in the narrative, score that dimension 0 and quote the single most neutral factual sentence from the narrative (e.g. the incident_summary sentence) rather than inventing evidence.
- "rationale": 1-2 sentences explaining why the quote supports this score.
- overall_summary: 2-3 sentences a fraud analyst can read at a glance, referencing which dimensions drove the concern.` as const;
}

export const siuCaseFileSchema = z.object({
  summary: z.string(),
  fraud_type_classification: z.string(),
  evidence_inventory: z.array(z.object({ item: z.string(), source: z.string() })),
  investigation_plan: z.array(z.string()),
  interview_questions: z.array(z.string()),
  document_requests: z.array(z.string()),
});
export type SiuCaseFile = z.infer<typeof siuCaseFileSchema>;

export function buildSiuCaseFilePrompt(line: FraudLineConfig): string {
  return `You are the SIU Copilot agent in a ${line.label} fraud detection pipeline. This claim has been flagged MEDIUM risk or above and is being referred to a Special Investigations Unit analyst.
Your job: given the claim narrative, extracted entities, dimension scores (with quotes), entity connections, and any matched fraud scenario, draft a complete SIU case file.
${GROUND_RULES}

Drafting guidance:
- summary: 3-4 sentences a new investigator can read to understand the case immediately.
- fraud_type_classification: the most likely fraud type given the evidence (e.g. "Staged collision — suspected ring", "Invoice inflation").
- evidence_inventory: every distinct piece of evidence gathered so far, each with its source (e.g. "Agent 2 dimension score: timing_anomaly", "Agent 3 entity link: shared repairer").
- investigation_plan: 3-6 concrete next steps for the SIU analyst, in priority order.
- interview_questions: 4-8 specific questions to ask the claimant or witnesses that would help confirm or clear the flagged concerns.
- document_requests: specific documents to request (e.g. "Itemised repair invoice", "CCTV footage retention confirmation").
- This case file is supporting evidence only — never state a fraud finding as confirmed; frame everything as "requires investigation."` as const;
}
