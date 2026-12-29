// "What would it take to quote this?"
//
// The question an underwriter asks after reading a referral, and the one a
// workbench is most tempted to answer with a model: it sounds like a question
// about judgement. It is not. Every input to this rating is a number, the rate
// table is code, and the composite and its thresholds are code, so the honest
// answer is arithmetic — and arithmetic is reproducible, which a paragraph
// from a model is not.
//
// Three rules hold the feature honest:
//
// 1. **It re-prices through the production functions.** `computePricingFromBaseRate`
//    and `computeCompositeAndDecision` are the same ones the pipeline used for
//    the position being compared against. A second copy of the arithmetic
//    would drift the first time one was corrected, and the copy still quoting
//    the old number would be the one on screen.
//
// 2. **It says what it cannot answer.** The rate table is driven by industry,
//    revenue band and the dimension scores. It does not read the deductible,
//    the limit or the attachment point, so "what if we doubled the excess"
//    has no answer here, and inventing a plausible one is the single most
//    dangerous thing this file could do. Those levers are returned in
//    `notAnswerable`, named, with the reason.
//
// 3. **A scenario cannot talk its way past a decline.** An AD rule or two
//    mandatory-criteria failures force Decline whatever the composite, and a
//    what-if runs through that same logic — so "score protection at 100 and it
//    becomes acceptable" is refused where the refusal is real.

import { computePricingFromBaseRate } from "@/lib/underwriting-workbench/agents/pricing";
import { decideFromComposite } from "@/lib/underwriting-workbench/agents/pipeline";
import { LineConfig, DimensionScore } from "@/lib/underwriting-workbench/lines/types";

/** One change to test, always expressed as a dimension score the rating reads. */
export interface WhatIfChange {
  dimension: string;
  /** 0-100. The score the scenario assumes. */
  score: number;
  /** Why an underwriter would assume it — carried onto the result. */
  assumption: string;
}

export interface WhatIfScenario {
  key: string;
  label: string;
  changes: WhatIfChange[];
}

export interface WhatIfPosition {
  compositeScore: number;
  decision: string;
  premium: number | null;
  /** Dimension → score, so the two positions can be compared line by line. */
  scores: Record<string, number>;
}

export interface WhatIfResult {
  scenario: WhatIfScenario;
  before: WhatIfPosition;
  after: WhatIfPosition;
  premiumDelta: number | null;
  compositeDelta: number;
  decisionChanged: boolean;
  /** What the scenario assumed, for the record beside the numbers. */
  assumptions: string[];
  /** Changes naming a dimension this line does not score. */
  ignored: { dimension: string; reason: string }[];
  /** Always populated: the levers this rating cannot answer for. */
  notAnswerable: { lever: string; reason: string }[];
  /** True when a rule forces Decline regardless of the scores. */
  blockedByRule: string[];
  /** Set by the route: said on every answer, never only when asked. */
  disclaimer?: string;
}

/**
 * Levers people will ask about that this rating does not read.
 *
 * Kept as data and returned on every result, because the absence of an answer
 * has to be as visible as the answers: an underwriter who asks about the
 * deductible and is shown a premium for a different question will believe it.
 */
export const NOT_ANSWERABLE: { lever: string; reason: string }[] = [
  {
    lever: "Deductible or excess",
    reason:
      "The indicative rating is built from industry, revenue band and the dimension scores. It does not read the deductible, so this workbench cannot tell you what moving it would do to the price.",
  },
  {
    lever: "Limit or attachment point",
    reason:
      "The base rate table is not banded by limit in this POC, so a change of limit would return the same premium — which would be a wrong answer rather than no answer.",
  },
  {
    lever: "Policy wording, sub-limits and extensions",
    reason: "Nothing in the pipeline prices coverage terms; they reach the dossier as text for a human.",
  },
];

export interface WhatIfInputs {
  line: LineConfig;
  /** The base rate the run itself used, so the comparison holds it constant. */
  baseRate: number;
  dimensionScores: Record<string, DimensionScore>;
  /**
   * The rules the run itself triggered, carried forward unchanged.
   *
   * They come from facts in the documents — a loss that was never remediated
   * does not stop having happened because a scenario assumes better
   * protection — so a what-if must never re-derive them and must never clear
   * them.
   */
  triggeredAdRules: string[];
  triggeredMcFailures: string[];
  overallRationale: string;
}

function position(inputs: WhatIfInputs, scores: Record<string, DimensionScore>): WhatIfPosition {
  // The composite is the line's own weighted sum, written here once and
  // matching the pipeline's because both read line.dimensions[].weight.
  let composite = 0;
  for (const [dim, cfg] of Object.entries(inputs.line.dimensions)) {
    const ds = scores[dim];
    if (ds) composite += ds.score * cfg.weight;
  }
  const { compositeScore, appetiteDecision } = decideFromComposite(
    Math.round(composite),
    inputs.triggeredAdRules,
    inputs.triggeredMcFailures,
    inputs.overallRationale
  );
  const pricing = computePricingFromBaseRate(inputs.line, inputs.baseRate, scores);
  return {
    compositeScore,
    decision: appetiteDecision,
    premium: pricing.suggested_premium_expected,
    scores: Object.fromEntries(Object.entries(scores).map(([k, v]) => [k, v.score])),
  };
}

/**
 * Runs one scenario against a position the pipeline produced.
 *
 * Deterministic end to end: the same scenario over the same run gives the same
 * answer every time, which is the property that makes it usable in a file
 * review rather than only in a demo.
 */
export function runWhatIf(inputs: WhatIfInputs, scenario: WhatIfScenario): WhatIfResult {
  const before = position(inputs, inputs.dimensionScores);

  const after: Record<string, DimensionScore> = { ...inputs.dimensionScores };
  const assumptions: string[] = [];
  const ignored: { dimension: string; reason: string }[] = [];

  for (const change of scenario.changes) {
    const current = inputs.dimensionScores[change.dimension];
    if (!current || !inputs.line.dimensions[change.dimension]) {
      // Silently scoring a dimension this line does not have would show a
      // premium change nothing in the rating could have produced.
      ignored.push({
        dimension: change.dimension,
        reason: `${inputs.line.label} does not score ${change.dimension}, so this change was not applied.`,
      });
      continue;
    }
    const score = Math.max(0, Math.min(100, Math.round(change.score)));
    after[change.dimension] = {
      ...current,
      score,
      // The rationale says the figure is assumed. A what-if score is nobody's
      // assessment, and it must never read like one computed from a document.
      rationale: `What-if, not an assessment: ${change.assumption}`,
      cited_rules: [],
    };
    assumptions.push(
      `${inputs.line.dimensions[change.dimension].label}: ${current.score} → ${score}, assuming ${change.assumption}`
    );
  }

  const after_ = position(inputs, after);

  return {
    scenario,
    before,
    after: after_,
    premiumDelta: before.premium != null && after_.premium != null ? after_.premium - before.premium : null,
    compositeDelta: after_.compositeScore - before.compositeScore,
    decisionChanged: after_.decision !== before.decision,
    assumptions,
    ignored,
    notAnswerable: NOT_ANSWERABLE,
    blockedByRule: inputs.triggeredAdRules,
  };
}

/**
 * The scenarios worth offering, built from the run's own weakest scores.
 *
 * Generated rather than listed, so a run whose problem is catastrophe exposure
 * is not offered a what-if about sprinklers. Each one names the assumption an
 * underwriter would be making, because that assumption is the part somebody has
 * to agree with before the number means anything.
 */
export function suggestScenarios(
  line: LineConfig,
  dimensionScores: Record<string, DimensionScore>,
  limit = 3
): WhatIfScenario[] {
  const weakest = Object.entries(dimensionScores)
    .filter(([dim]) => line.dimensions[dim])
    .sort((a, b) => a[1].score - b[1].score)
    .slice(0, limit);

  const scenarios: WhatIfScenario[] = weakest
    .filter(([, ds]) => ds.score < 100)
    .map(([dim, ds]) => ({
      key: `lift_${dim}`,
      label: `If ${line.dimensions[dim].label.toLowerCase()} were remediated to good (${ds.score} → 85)`,
      changes: [
        {
          dimension: dim,
          score: 85,
          assumption: `${line.dimensions[dim].label.toLowerCase()} is brought to the standard this appetite treats as good`,
        },
      ],
    }));

  if (weakest.length >= 2) {
    scenarios.push({
      key: "lift_all_weak",
      label: `If the ${weakest.length} weakest areas were all remediated to good`,
      changes: weakest.map(([dim]) => ({
        dimension: dim,
        score: 85,
        assumption: `${line.dimensions[dim].label.toLowerCase()} is brought to the standard this appetite treats as good`,
      })),
    });
  }

  return scenarios;
}
