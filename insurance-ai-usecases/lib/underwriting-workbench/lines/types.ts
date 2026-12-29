import { z } from "zod";

// One extraction schema shared by every product line. Line-specific facts
// (tech stack for Cyber, construction type for Property, fleet size for
// Casualty, etc.) live in key_facts as label/value pairs rather than as
// bespoke typed fields — this is what lets the pipeline, UI, and zod
// validation stay identical across lines while each line's system prompt
// still steers the model toward the right facts to extract.
export const keyFactSchema = z.object({
  label: z.string(),
  value: z.string(),
  /**
   * Where the fact was read from, and how sure we are.
   *
   * Optional because the model is not always able to give it, and a fact
   * without a source is still worth having — it is a fact with an unknown
   * source, which is different from no fact at all. What must never happen is
   * an *invented* source, so anything a model supplies here is verified against
   * the submission text before it is kept (see verifyKeyFactSources).
   */
  source_document: z.string().nullish(),
  source_quote: z.string().nullish(),
  confidence: z.number().min(0).max(100).nullish(),
});

export const priorLossSchema = z.object({
  date: z.string().nullable(),
  amount_usd: z.number().nullable(),
  description: z.string(),
  remediated: z.boolean().nullable(),
});

export const extractionSchema = z.object({
  applicant_name: z.string().nullable(),
  industry: z.string().nullable(),
  employee_count: z.number().nullable(),
  annual_revenue: z.string().nullable(),
  key_facts: z.array(keyFactSchema),
  risk_factors_present: z.array(z.string()),
  risk_factors_absent: z.array(z.string()),
  risk_factors_unknown: z.array(z.string()),
  prior_losses: z.array(priorLossSchema),
  missing_info: z.array(z.string()),
  extraction_confidence: z.number().min(0).max(100),
});

export type ExtractionOutput = z.infer<typeof extractionSchema>;
export type KeyFact = z.infer<typeof keyFactSchema>;

export const dimensionScoreSchema = z.object({
  score: z.number().min(0).max(100),
  rationale: z.string(),
  cited_rules: z.array(z.string()),
});
export type DimensionScore = z.infer<typeof dimensionScoreSchema>;

export interface DimensionConfig {
  label: string;
  weight: number; // fraction of composite score, must sum to 1 across a line's dimensions
  maxPriceLoad: number; // max multiplier swing this dimension can add to price
}

export interface MatchedEvidence {
  id: string; // e.g. CVE ID, hazard zone code — must come from the reference corpus, never invented
  label: string; // short heading, e.g. "CVE-2023-46805" or "Flood Zone 3 (high)"
  detail: string; // e.g. vulnerability name, or hazard description
  severity_flag: boolean; // e.g. known_ransomware_use, or "high severity zone"
  matched_key_fact: string;
  relevance_rationale: string;
}

export interface AgentMetric {
  agent: string;
  duration_ms: number;
  tokens: number;
  attempts: number;
}

export interface PricingOutput {
  base_rate: number;
  dimension_multipliers: Record<string, number>;
  key_loadings: { label: string; multiplier: number; driven_by: string[] }[];
  suggested_premium_min: number;
  suggested_premium_expected: number;
  suggested_premium_max: number;
}

export interface DemoScenario {
  id: string;
  label: string;
  expectedDecision: "Accept" | "Refer" | "Decline";
  submissionText: string;
}

export type AppetiteDecision = "Accept" | "Refer" | "Decline";

// Everything a product line needs to plug into the generic pipeline. Adding
// a 6th line means writing one of these, not touching pipeline/run/pricing
// code.
export interface LineConfig {
  id: string;
  label: string;
  shortLabel: string;
  accentColor: string; // hex, used in the UI for this line's badges/highlights
  isFullyWired: boolean; // false = config stub, no real guidelines/data yet

  // Agent 1 (Extraction) — system prompt guidance specific to this line's
  // domain (what key_facts and risk_factors to look for).
  extractionPromptGuidance: string;

  // Agent 2 (Evidence retrieval) — deterministic, never an LLM call, so a
  // model can never invent an evidence ID (CVE, hazard zone code, etc.).
  // Lines without a reference corpus yet (stubs) omit this.
  loadEvidenceCorpus?: () => Promise<unknown[]>;
  matchEvidence?: (extraction: ExtractionOutput, corpus: unknown[]) => MatchedEvidence[];
  evidencePanelLabel: string; // e.g. "Threat Intelligence (CISA KEV match)"

  // Agent 3 (Risk scoring) — dimension set is entirely config-driven; the
  // zod schema and system prompt are built dynamically from this.
  dimensions: Record<string, DimensionConfig>;
  loadAppetiteGuidelines: () => Promise<string>;

  // Optional per-line correction for auto-decline rules a small local model
  // is prone to misapply (e.g. Cyber's AD-5 partial-vs-total MFA gap).
  sanitizeAdRules?: (extraction: ExtractionOutput, triggeredAdRules: string[]) => string[];

  /**
   * Dimensions whose score is arithmetic over parsed figures rather than a
   * model's judgement, keyed by dimension. The model still writes the
   * rationale; code sets the number. See agents/anchored-scores.ts for why —
   * in short, the score feeds the price, and a price must not move between
   * two runs on the same documents.
   */
  scoreAnchors?: Record<string, import("@/lib/underwriting-workbench/agents/anchored-scores").AnchorFormula>;

  // Agent 4 (Pricing) — deterministic, never an LLM call (guidelines PR-1:
  // base rate must never be model-invented).
  classifyIndustry: (industry: string | null) => string;
  baseRateTable: Record<string, [number, number, number, number]>; // by class -> [<$10M, $10-50M, $50-250M, >$250M]

  /** Max indicative premium that may be auto-quoted without an underwriter (STQ-9). */
  stqAuthorityLimit?: number;

  demoScenarios: DemoScenario[];
}
