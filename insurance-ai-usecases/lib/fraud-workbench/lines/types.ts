import { z } from "zod";

// One extraction schema shared by every line — line-specific entities live
// in `entities` as typed key/value pairs (keyed by the line's own
// entityTypes) rather than bespoke fields, so the pipeline, zod validation,
// and entity-linking code stay identical across lines while each line's
// system prompt still steers extraction toward the right entity types.
export const extractedEntitySchema = z.object({
  entity_type: z.string(), // must be one of the line's EntityTypeConfig.key values
  value: z.string(),
});
export type ExtractedEntity = z.infer<typeof extractedEntitySchema>;

export const extractionSchema = z.object({
  claimant_name: z.string().nullable(),
  incident_date: z.string().nullable(),
  incident_summary: z.string().nullable(),
  claimed_amount: z.number().nullable(),
  entities: z.array(extractedEntitySchema),
  extraction_confidence: z.number().min(0).max(100),
});
export type ExtractionOutput = z.infer<typeof extractionSchema>;

// Every dimension score must carry a verbatim quote from the narrative —
// this is the structural enforcement of UC3_SPEC.md section 10's "no flag
// without an exact quote" guardrail. schema.parse() fails (and runAgent
// retries) if a dimension is scored without one.
export const dimensionScoreSchema = z.object({
  score: z.number().min(0).max(100), // 0 = no concern, 100 = severe concern
  quote: z.string().min(10),
  rationale: z.string(),
});
export type DimensionScore = z.infer<typeof dimensionScoreSchema>;

export interface FraudDimensionConfig {
  label: string;
  weight: number; // fraction of composite score, must sum to 1 across a line's dimensions
  description: string; // steers Agent 2's prompt on what this dimension means for this line
}

export interface EntityTypeConfig {
  key: string; // e.g. "vehicle_reg", "contractor_name"
  label: string;
}

export interface FraudArchetype {
  id: string;
  label: string;
  description: string;
  signals: string[]; // keyword/phrase fragments used for deterministic matching
}

export interface MatchedScenario {
  scenario_id: string;
  label: string;
  confidence: number; // 0-100, deterministic signal-overlap score
  matched_signals: string[];
}

// Demographic proxies are synthetic labels attached to gold cases purely so
// the bias-testing protocol (UC3_Fraud_Detection.docx Step 10 — a mandatory
// pre-deployment gate) has something to test disparate impact against. They
// describe the fictional claimant in the narrative, never a real person.
export type AgeBand = "18-25" | "26-40" | "41-60" | "61+";
export type Gender = "male" | "female";

/**
 * Where a gold case came from. Absent means synthetic: a case authored to
 * exercise the pipeline, whose "ground truth" is the author's intent rather
 * than a settled outcome. Only `historical` cases — real claims with a known
 * result — can support a claim about field accuracy, so the default is the
 * conservative one and a case must be promoted deliberately.
 */
export type GoldCaseSource = "synthetic" | "historical";

export interface GoldCase {
  id: string;
  narrative: string;
  ground_truth: "fraud" | "legitimate";
  source?: GoldCaseSource;
  postcode_quintile?: 1 | 2 | 3 | 4 | 5; // 1 = least deprived, 5 = most deprived
  age_band?: AgeBand;
  gender?: Gender;
}

export interface DemoScenario {
  id: string;
  label: string;
  narrative: string;
}

export interface AgentMetric {
  agent: string;
  duration_ms: number;
  tokens: number;
  attempts: number;
}

export type RiskBand = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

// Everything a line of business needs to plug into the generic fraud
// pipeline. Adding a 4th line means writing one of these and registering it
// — no pipeline/agent code changes.
export interface FraudLineConfig {
  id: string;
  label: string;
  shortLabel: string;
  accentColor: string;
  isFullyWired: boolean;

  entityTypes: EntityTypeConfig[];

  // Agent 1 (Extraction) — guidance on what entities/facts to look for.
  extractionPromptGuidance: string;

  // Agent 2 (Dimension scoring) — the 6 fraud dimensions, weights must sum
  // to 1 across a line.
  dimensions: Record<string, FraudDimensionConfig>;

  // Agent 4 (Scenario matcher) — deterministic, never an LLM call, so a
  // model can never invent an archetype match.
  loadScenarioLibrary: () => Promise<FraudArchetype[]>;
  matchScenarios: (entities: ExtractedEntity[], narrative: string, archetypes: FraudArchetype[]) => MatchedScenario[];

  loadGoldTestSet: () => Promise<GoldCase[]>;
  demoScenarios: DemoScenario[];
}
