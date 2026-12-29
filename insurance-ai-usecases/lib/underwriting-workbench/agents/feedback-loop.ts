import { z } from "zod";
import { callLlmWithRetry } from "@/lib/underwriting-workbench/llm";
import { GROUND_RULES } from "@/lib/underwriting-workbench/prompts/shared";
import { LineConfig } from "@/lib/underwriting-workbench/lines/types";

export interface FeedbackRow {
  id: number;
  product_line: string;
  ai_decision: string;
  ai_composite_score: number | null;
  ai_triggered_ad_rules: string[] | null;
  ai_triggered_mc_failures: string[] | null;
  ai_routing_target: string | null;
  ai_stq_eligible: boolean | null;
  underwriter_decision: string;
  agreed: boolean;
  override_reason: string | null;
  override_category: string | null;
  disputed_rules: string[] | null;
  outcome: string | null;
  created_at: string;
  /**
   * 'underwriter' = a human reviewed a real recommendation and this is
   * calibration signal. 'seed' = inserted to exercise the code.
   */
  source: FeedbackSource | null;
}

export type FeedbackSource = "underwriter" | "seed";

/**
 * Calibration reads real underwriter decisions only. Seeded rows exist to
 * exercise the statistics and the prompt; feeding them to the analyst would
 * produce confident conclusions about a book that was never underwritten, and
 * the output reads identically to the real thing — which is precisely the
 * failure mode this loop is supposed to catch elsewhere.
 */
export function partitionBySource(rows: FeedbackRow[]): {
  real: FeedbackRow[];
  seeded: FeedbackRow[];
} {
  const real: FeedbackRow[] = [];
  const seeded: FeedbackRow[] = [];
  for (const r of rows) {
    // Rows written before `source` existed are treated as seeded, not real.
    // Defaulting the other way would silently promote test data to signal.
    (r.source === "underwriter" ? real : seeded).push(r);
  }
  return { real, seeded };
}

/** Real decisions needed before any calibration claim is worth making. */
export const MIN_REAL_DECISIONS = 10;
/** Real overrides needed on top of that — a book with no disagreement teaches nothing. */
export const MIN_REAL_OVERRIDES = 3;

export interface CalibrationReadiness {
  ready: boolean;
  realTotal: number;
  realOverrides: number;
  seededTotal: number;
  reason: string | null;
}

export function assessCalibrationReadiness(
  rows: FeedbackRow[],
  lineLabel: string
): CalibrationReadiness {
  const { real, seeded } = partitionBySource(rows);
  const realOverrides = real.filter((r) => !r.agreed).length;
  const base = { realTotal: real.length, realOverrides, seededTotal: seeded.length };

  if (real.length === 0) {
    return {
      ...base,
      ready: false,
      reason:
        seeded.length > 0
          ? `No real underwriter decisions recorded for ${lineLabel}. The ${seeded.length} row(s) in the table are seeded test data and are excluded — calibrating on them would describe a book that was never underwritten.`
          : `No decisions recorded for ${lineLabel} yet.`,
    };
  }
  if (real.length < MIN_REAL_DECISIONS) {
    return {
      ...base,
      ready: false,
      reason: `Only ${real.length} real decision(s) recorded for ${lineLabel}; at least ${MIN_REAL_DECISIONS} are needed before an override rate is meaningful.`,
    };
  }
  if (realOverrides < MIN_REAL_OVERRIDES) {
    return {
      ...base,
      ready: false,
      reason: `${real.length} real decision(s) recorded for ${lineLabel} but only ${realOverrides} override(s); at least ${MIN_REAL_OVERRIDES} are needed before a disagreement pattern can be distinguished from noise.`,
    };
  }
  return { ...base, ready: true, reason: null };
}

export interface FeedbackStats {
  total: number;
  agreedCount: number;
  overrideCount: number;
  overrideRatePct: number;
  /** Override counts split by the direction the underwriter moved the decision. */
  directionCounts: { harsher: number; softer: number; lateral: number };
  byAiDecision: Record<string, { total: number; overrides: number; overrideRatePct: number }>;
  overrideCategories: Record<string, number>;
  /** Rule IDs the underwriter explicitly judged misapplied, most disputed first. */
  disputedRules: { rule: string; count: number }[];
  outcomes: Record<string, number>;
  /** Overrides that moved a Decline to something else — the highest-stakes disagreement. */
  overturnedDeclines: number;
}

const SEVERITY_ORDER: Record<string, number> = { Accept: 0, Refer: 1, Decline: 2 };

/**
 * All statistics are computed in code. The model that later interprets them
 * never counts anything itself — it is handed the arithmetic and asked only to
 * explain it, so a calibration claim can always be checked against the numbers
 * shown next to it.
 */
export function computeFeedbackStats(rows: FeedbackRow[]): FeedbackStats {
  const total = rows.length;
  const overrides = rows.filter((r) => !r.agreed);

  const directionCounts = { harsher: 0, softer: 0, lateral: 0 };
  for (const r of overrides) {
    const ai = SEVERITY_ORDER[r.ai_decision] ?? 1;
    const uw = SEVERITY_ORDER[r.underwriter_decision] ?? 1;
    if (uw > ai) directionCounts.harsher++;
    else if (uw < ai) directionCounts.softer++;
    else directionCounts.lateral++;
  }

  const byAiDecision: FeedbackStats["byAiDecision"] = {};
  for (const r of rows) {
    const bucket = (byAiDecision[r.ai_decision] ??= { total: 0, overrides: 0, overrideRatePct: 0 });
    bucket.total++;
    if (!r.agreed) bucket.overrides++;
  }
  for (const bucket of Object.values(byAiDecision)) {
    bucket.overrideRatePct = bucket.total > 0 ? Math.round((bucket.overrides / bucket.total) * 100) : 0;
  }

  const overrideCategories: Record<string, number> = {};
  for (const r of overrides) {
    if (r.override_category) overrideCategories[r.override_category] = (overrideCategories[r.override_category] ?? 0) + 1;
  }

  const disputedCounts = new Map<string, number>();
  for (const r of overrides) {
    for (const rule of r.disputed_rules ?? []) {
      disputedCounts.set(rule, (disputedCounts.get(rule) ?? 0) + 1);
    }
  }
  const disputedRules = Array.from(disputedCounts, ([rule, count]) => ({ rule, count })).sort(
    (a, b) => b.count - a.count
  );

  const outcomes: Record<string, number> = {};
  for (const r of rows) {
    if (r.outcome) outcomes[r.outcome] = (outcomes[r.outcome] ?? 0) + 1;
  }

  return {
    total,
    agreedCount: total - overrides.length,
    overrideCount: overrides.length,
    overrideRatePct: total > 0 ? Math.round((overrides.length / total) * 100) : 0,
    directionCounts,
    byAiDecision,
    overrideCategories,
    disputedRules,
    outcomes,
    overturnedDeclines: overrides.filter((r) => r.ai_decision === "Decline").length,
  };
}

export const calibrationSchema = z.object({
  headline: z.string(),
  patterns: z.array(
    z.object({
      observation: z.string(),
      evidence: z.string(),
      suggested_change: z.string(),
      confidence: z.enum(["low", "medium", "high"]),
    })
  ),
  data_sufficiency: z.string(),
});

export type CalibrationOutput = z.infer<typeof calibrationSchema>;

// The statistics travel in the user message, not the system prompt, so they are not a parameter here.
function buildPrompt(line: LineConfig): string {
  return `You are the Underwriting Feedback Loop analyst for the ${line.label} book.

Underwriters review each workbench recommendation and either agree with it or override it. You are given the aggregated statistics of those decisions, already computed. Your job is to say what they imply about how the workbench is calibrated.
${GROUND_RULES}

Analysis rules:
1. Every observation must quote the specific figure from the statistics that supports it. Do not describe a pattern the numbers do not show.
2. Do not compute or estimate your own statistics. Use only the values given.
3. Be explicit about sample size. With fewer than 10 overrides, a "pattern" is usually noise — say so in data_sufficiency and set confidence to "low" rather than implying a finding is actionable.
4. suggested_change must be a concrete, checkable change to a rule, threshold, or dimension weight — not "monitor" or "review further". If the data does not support a concrete change, say that instead of inventing one.
5. A high override rate on Decline decisions is the most serious signal: the guidelines force those automatically, so persistent disagreement means a rule is miscalibrated. Call it out if the numbers show it.
6. You do not change any rule yourself. You recommend; a human decides.

Available dimensions for this line: ${Object.entries(line.dimensions)
    .map(([k, c]) => `${k} (weight ${Math.round(c.weight * 100)}%)`)
    .join(", ")}.` as const;
}

export async function runCalibrationAnalysis(
  line: LineConfig,
  stats: FeedbackStats,
  sampleOverrides: { ai_decision: string; underwriter_decision: string; override_reason: string | null; override_category: string | null; disputed_rules: string[] | null }[]
): Promise<{ analysis: CalibrationOutput; tokens: number }> {
  const { text, totalTokens } = await callLlmWithRetry(
    buildPrompt(line),
    JSON.stringify({ statistics: stats, sample_override_reasons: sampleOverrides.slice(0, 25) }),
    calibrationSchema
  );
  return { analysis: calibrationSchema.parse(JSON.parse(text)), tokens: totalTokens };
}
