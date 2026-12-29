import type { DimensionScore, LineConfig } from "@/lib/underwriting-workbench/lines/types";

/**
 * Anchors the dimension scores that have structured inputs to code.
 *
 * Two runs of the same pack through the same model at temperature 0 scored
 * loss history 15 and then 12, and the composite moved 43 → 40. That would be a
 * curiosity if scores were only read; they are not — every dimension score
 * feeds a price multiplier, and the indicative premium moved by £34,000 (6%)
 * between two runs on identical documents. The rate table is deterministic; its
 * input was not.
 *
 * The repo's rule is that a decision which must be reproducible does not go to
 * a model. Three property dimensions never needed one: the loss run is a
 * spreadsheet, the sprinkler flag is a column, the catastrophe share is TIV in
 * named regions. Those scores are now arithmetic over parsed figures, and the
 * model's job on them is to write the rationale — which is what it is good at.
 *
 * What stays with the model is what genuinely needs judgement: occupancy
 * nuance, construction quality from prose, management. And a dimension is only
 * anchored when its structured input actually exists: a pack with no loss run
 * keeps the model's score, and the dossier says so. Silently anchoring to
 * nothing would be worse than the wobble.
 *
 * The model's score is kept beside the anchored one. When they disagree, that
 * disagreement is itself evidence — a model scoring loss history 60 against a
 * loss run showing 1.5 claims a year is a prompt problem worth knowing about.
 */

// ---------------------------------------------------------------------------
// Inputs — built by the caller from parsed documents, never by a model
// ---------------------------------------------------------------------------

export interface LossAnchorInput {
  claimCount: number;
  /** Years the loss run spans. */
  yearsCovered: number;
  frequencyPerYear: number | null;
  totalIncurred: number;
  /** Total insured value, for a burning-cost view. Null when no schedule came in. */
  tiv: number | null;
  /** Share of total incurred in the single largest loss. */
  largestLossSharePct: number | null;
  openCount: number;
  trend: "improving" | "stable" | "worsening" | "insufficient_data";
}

export interface ProtectionAnchorInput {
  locationCount: number;
  sprinkleredCount: number;
  unsprinkleredCount: number;
  sprinklerUnknownCount: number;
}

export interface CatAnchorInput {
  totalTiv: number;
  /** TIV sitting in the line's catastrophe-exposed regions. */
  catTiv: number;
  /** The regions counted, so the basis can name them. */
  catRegions: string[];
}

export interface ScheduleAnchorInput {
  /** One entry per location row, as parsed. Nulls are what the column held. */
  locations: { construction: string | null; occupancy: string | null; tiv: number | null }[];
}

export interface CargoAnchorInput {
  annualSendings: number;
  theftAttractiveSendings: number;
  poorPackingSendings: number;
  transits: number;
  overLimitTransits: number;
}

export interface AnchorInputs {
  loss?: LossAnchorInput;
  protection?: ProtectionAnchorInput;
  cat?: CatAnchorInput;
  schedule?: ScheduleAnchorInput;
  cargo?: CargoAnchorInput;
}

/** One formula's answer, or null when its input is missing or too thin. */
export interface AnchorResult {
  score: number;
  /** The arithmetic, in plain English with the figures in it. */
  basis: string;
}

export type AnchorFormula = (inputs: AnchorInputs) => AnchorResult | null;

// ---------------------------------------------------------------------------
// Outputs
// ---------------------------------------------------------------------------

export interface DimensionAnchor {
  dimension: string;
  /** The score now in force. */
  score: number;
  basis: string;
  /** What the model said before the anchor replaced it. */
  modelScore: number;
}

export interface AnchoredDimensionScore extends DimensionScore {
  /** Present when the score is code's. Absent means the model's score stands. */
  anchor?: { source: "code"; basis: string; modelScore: number };
}

export interface AnchoringResult {
  scores: Record<string, AnchoredDimensionScore>;
  anchored: DimensionAnchor[];
  /** Dimensions a formula exists for but could not run, with the reason. */
  notAnchored: { dimension: string; reason: string }[];
}

function clamp(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

// ---------------------------------------------------------------------------
// The formulas
// ---------------------------------------------------------------------------

/**
 * Loss history, 100 = clean. Frequency, burning cost, severity concentration,
 * open claims and trend each take a stated deduction. The numbers are POC
 * calibration and are printed in the basis so an underwriter can disagree with
 * a specific one rather than with "the score".
 */
export const lossHistoryAnchor: AnchorFormula = ({ loss }) => {
  if (!loss) return null;
  if (loss.claimCount === 0) {
    return { score: 100, basis: "No claims in the loss run supplied." };
  }
  const parts: string[] = [];
  let score = 100;

  const freq = loss.frequencyPerYear ?? loss.claimCount / Math.max(1, loss.yearsCovered);
  const freqPenalty = Math.min(45, Math.round(freq * 15));
  score -= freqPenalty;
  parts.push(`${loss.claimCount} claim(s) over ${loss.yearsCovered} year(s) = ${freq.toFixed(2)}/yr, −${freqPenalty}`);

  if (loss.tiv && loss.tiv > 0) {
    const burn = (loss.totalIncurred / loss.tiv) * 100;
    const burnPenalty = burn > 3 ? 35 : burn > 1 ? 20 : burn > 0.25 ? 8 : 0;
    score -= burnPenalty;
    parts.push(`incurred is ${burn.toFixed(2)}% of TIV, −${burnPenalty}`);
  } else {
    parts.push("no TIV to size incurred against, burning cost not assessed");
  }

  if (loss.largestLossSharePct != null && loss.largestLossSharePct > 70) {
    score -= 10;
    parts.push(`largest loss is ${loss.largestLossSharePct.toFixed(0)}% of incurred (severity record), −10`);
  }

  const openPenalty = Math.min(15, loss.openCount * 5);
  if (openPenalty > 0) {
    score -= openPenalty;
    parts.push(`${loss.openCount} open claim(s), −${openPenalty}`);
  }

  if (loss.trend === "worsening") {
    score -= 10;
    parts.push("trend worsening, −10");
  } else if (loss.trend === "improving") {
    score += 5;
    parts.push("trend improving, +5");
  }

  return { score: clamp(score), basis: parts.join("; ") + "." };
};

/**
 * Protection systems, from the sprinkler column. Refuses to anchor when more
 * than half the schedule is unknown: a score computed over a minority of
 * locations would carry the authority of the whole schedule.
 */
export const protectionAnchor: AnchorFormula = ({ protection }) => {
  if (!protection || protection.locationCount === 0) return null;
  const known = protection.sprinkleredCount + protection.unsprinkleredCount;
  if (known === 0 || protection.sprinklerUnknownCount > protection.locationCount / 2) {
    return null;
  }
  const pct = (protection.sprinkleredCount / known) * 100;
  return {
    score: clamp(pct),
    basis:
      `${protection.sprinkleredCount} of ${known} location(s) with a known status are sprinklered (${pct.toFixed(0)}%)` +
      (protection.sprinklerUnknownCount > 0 ? `; ${protection.sprinklerUnknownCount} unknown, excluded.` : "."),
  };
};

/** Catastrophe exposure: the share of TIV not in a catastrophe-exposed region. */
export const catExposureAnchor: AnchorFormula = ({ cat }) => {
  if (!cat || cat.totalTiv <= 0) return null;
  const share = (cat.catTiv / cat.totalTiv) * 100;
  return {
    score: clamp(100 - share),
    basis: `${share.toFixed(1)}% of TIV sits in ${cat.catRegions.join(", ") || "catastrophe-exposed regions"}.`,
  };
};

/**
 * Construction and occupancy are columns on the schedule, and two live runs
 * on the same pack scored them 60 then 75, and 50 then 70 — enough to move the
 * composite six points and flip Refer to Decline on its own. So they are class
 * tables now, TIV-weighted across the schedule: a fire-resistive head office
 * and a wood-frame outbuilding are scored by what they are worth, not counted
 * one each.
 *
 * The tables are POC calibration, printed in the basis. The underwriter's
 * argument is then with "masonry at 65", which is a conversation, rather than
 * with "the model said 60", which is not.
 */
const CONSTRUCTION_CLASSES: { pattern: RegExp; label: string; score: number }[] = [
  { pattern: /fire.?resist|reinforced concrete|RC|concrete frame/i, label: "fire-resistive / reinforced concrete", score: 92 },
  { pattern: /non.?combust|steel|metal|tilt.?up|concrete/i, label: "non-combustible / steel / concrete", score: 80 },
  { pattern: /masonry|brick|block/i, label: "masonry", score: 65 },
  { pattern: /timber|wood|frame/i, label: "wood frame", score: 35 },
];

const OCCUPANCY_CLASSES: { pattern: RegExp; label: string; score: number }[] = [
  { pattern: /chemical|plastic|foam|woodwork|sawmill|paint|solvent|fireworks|recycl/i, label: "hazardous process", score: 30 },
  { pattern: /manufactur|industrial|factory|processing|plant/i, label: "manufacturing", score: 55 },
  { pattern: /warehouse|storage|distribution|logistics/i, label: "warehouse / distribution", score: 65 },
  { pattern: /retail|shop|store|showroom/i, label: "retail", score: 70 },
  { pattern: /apartment|condo|residential|habitational|hotel/i, label: "habitational", score: 50 },
  { pattern: /office|admin|headquarters|hq/i, label: "office", score: 85 },
];

function classTableAnchor(
  field: "construction" | "occupancy",
  table: { pattern: RegExp; label: string; score: number }[],
  input: ScheduleAnchorInput | undefined
): AnchorResult | null {
  if (!input || input.locations.length === 0) return null;
  let weighted = 0;
  let knownTiv = 0;
  let unknownTiv = 0;
  const byClass = new Map<string, number>();
  for (const loc of input.locations) {
    const w = loc.tiv ?? 0;
    const raw = loc[field];
    const cls = raw ? table.find((c) => c.pattern.test(raw)) : undefined;
    if (!cls) {
      unknownTiv += w;
      continue;
    }
    weighted += cls.score * w;
    knownTiv += w;
    byClass.set(cls.label, (byClass.get(cls.label) ?? 0) + w);
  }
  // Refuses over a minority, for the same reason the sprinkler anchor does.
  if (knownTiv === 0 || unknownTiv > knownTiv) return null;
  const score = clamp(weighted / knownTiv);
  const mix = Array.from(byClass.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([label, w]) => `${label} ${((w / knownTiv) * 100).toFixed(0)}%`)
    .join(", ");
  return {
    score,
    basis: `TIV-weighted by ${field} class: ${mix}` + (unknownTiv > 0 ? `; ${((unknownTiv / (knownTiv + unknownTiv)) * 100).toFixed(0)}% of TIV unclassified, excluded.` : "."),
  };
}

/**
 * Commodity risk on a cargo account, 100 = goods nobody targets, packed well.
 * The share of sendings in theft-attractive goods and the share in exposed
 * packing each take a stated deduction. POC calibration, printed in the basis.
 */
export const cargoCommodityAnchor: AnchorFormula = ({ cargo }) => {
  if (!cargo || cargo.annualSendings <= 0) return null;
  const theft = (cargo.theftAttractiveSendings / cargo.annualSendings) * 100;
  const packing = (cargo.poorPackingSendings / cargo.annualSendings) * 100;
  const score = clamp(100 - theft * 0.6 - packing * 0.3);
  return {
    score,
    basis: `100, less 0.6 per point of sendings in theft-attractive goods (${theft.toFixed(0)}%) and 0.3 per point in exposed packing (${packing.toFixed(0)}%) = ${score}.`,
  };
};

/**
 * Transit exposure on a cargo account, 100 = every lane within its
 * conveyance limit. Each lane over its limit costs 25 points: one over-limit
 * conveyance is a single loss larger than we agreed to carry.
 */
export const cargoTransitAnchor: AnchorFormula = ({ cargo }) => {
  if (!cargo || cargo.transits === 0) return null;
  const score = clamp(100 - cargo.overLimitTransits * 25);
  return { score, basis: `100, less 25 for each of ${cargo.overLimitTransits} lane(s) carrying more in one conveyance than our limit = ${score}.` };
};

export const constructionAnchor: AnchorFormula = ({ schedule }) =>
  classTableAnchor("construction", CONSTRUCTION_CLASSES, schedule);

export const occupancyAnchor: AnchorFormula = ({ schedule }) =>
  classTableAnchor("occupancy", OCCUPANCY_CLASSES, schedule);

// ---------------------------------------------------------------------------
// Application
// ---------------------------------------------------------------------------

/**
 * Overlays code-computed scores onto the model's, dimension by dimension.
 *
 * Only dimensions the line names in `scoreAnchors` are touched. Everything
 * else passes through untouched, so a line with no anchors behaves exactly as
 * before — and a dimension whose formula returns null keeps the model's score
 * and is listed under `notAnchored` with the reason.
 */
export function anchorDimensionScores(
  line: Pick<LineConfig, "dimensions" | "scoreAnchors">,
  modelScores: Record<string, DimensionScore>,
  inputs: AnchorInputs
): AnchoringResult {
  const scores: Record<string, AnchoredDimensionScore> = {};
  const anchored: DimensionAnchor[] = [];
  const notAnchored: { dimension: string; reason: string }[] = [];

  for (const dimension of Object.keys(line.dimensions)) {
    const model = modelScores[dimension];
    if (!model) continue;

    const formula = line.scoreAnchors?.[dimension];
    if (!formula) {
      scores[dimension] = { ...model };
      continue;
    }

    const result = formula(inputs);
    if (!result) {
      scores[dimension] = { ...model };
      notAnchored.push({
        dimension,
        reason: "The structured input this score is computed from was not in the pack, so the model's score stands.",
      });
      continue;
    }

    scores[dimension] = {
      ...model,
      score: result.score,
      anchor: { source: "code", basis: result.basis, modelScore: model.score },
    };
    anchored.push({ dimension, score: result.score, basis: result.basis, modelScore: model.score });
  }

  return { scores, anchored, notAnchored };
}
