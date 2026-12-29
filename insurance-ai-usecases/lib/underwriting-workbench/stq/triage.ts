// Triage — how much underwriting attention does this submission need?
//
// The blueprint's confidence-driven autonomy model. GREEN is not "safe" and RED
// is not "bad risk": both are statements about how much human judgement the
// submission requires before anyone can quote it. A clean, simple, unattractive
// risk is GREEN and gets declined quickly, which is itself a good outcome.
//
// Deterministic by design. A complexity band decides how much scrutiny a risk
// receives, so it has to produce the same answer twice on the same pack, and an
// underwriting manager has to be able to see exactly which component moved it.
// Weights and thresholds come from the line's JSON config, not from this file.

import {
  StqContext,
  TriageBand,
  TriageComponentResult,
  TriageResult,
  ValidationResult,
  AutonomyMode,
} from "@/lib/underwriting-workbench/stq/types";
import { parseAmount } from "@/lib/underwriting-workbench/stq/validation";

/**
 * What a component scores when its input is absent. Not zero: zero is what a
 * genuinely simple risk scores, and a pack that supplied nothing must not be
 * mistaken for one. The midpoint keeps the band honest until the data comes.
 */
const UNKNOWN_SCORE = 50;

/** Scales a value onto 0-100, saturating at the ceiling. */
function scale(value: number, ceiling: number): number {
  if (ceiling <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((value / ceiling) * 100)));
}

const BAND_AUTONOMY: Record<TriageBand, AutonomyMode> = {
  GREEN: "Accelerated",
  AMBER: "Assisted",
  RED: "Human-led",
};

/**
 * On a cargo line, exposure is what moves as well as what sits: annual
 * sendings against the value ceiling, and every lane or warehouse over its
 * limit. A breach is a single loss larger than the line agreed to carry, so it
 * raises complexity however small the account.
 */
function cargoExposureComplexity(ctx: StqContext): TriageComponentResult {
  const c = ctx.cargo!;
  const value = Math.max(c.totals.annualSendings, c.stock.totalStock);
  const sizeScore = scale(value, ctx.config.triage.tivComplexityCeiling);
  const over = c.breaches.filter((b) => b.kind !== "route").length;
  const score = Math.min(100, Math.max(sizeScore, over * 30));
  return {
    key: "exposure",
    label: "Exposure complexity",
    weight: ctx.config.triage.weights.exposure ?? 0,
    score,
    rationale: `${c.totals.transits} transit lane(s), annual sendings ${c.totals.annualSendings.toLocaleString("en-GB", { maximumFractionDigits: 0 })}, stock ${c.stock.totalStock.toLocaleString("en-GB", { maximumFractionDigits: 0 })}${over > 0 ? `; ${over} lane(s) or location(s) over our limits (30 points each)` : ""}.`,
  };
}

/** Exposure size and spread: how much value, across how many sites. */
function exposureComplexity(ctx: StqContext): TriageComponentResult {
  if (ctx.cargo?.available) return cargoExposureComplexity(ctx);
  const schedule = ctx.intake?.schedules[0];
  const declaredTiv = parseAmount(
    ctx.extraction.key_facts.find((f) => /total insured value|^tiv\b|sum insured/i.test(f.label))?.value ?? null
  );
  const tiv = schedule?.summary.totalTiv ?? declaredTiv ?? 0;
  const locations = schedule?.summary.locationCount ?? 0;

  const tivScore = scale(tiv, ctx.config.triage.tivComplexityCeiling);
  const locScore = scale(locations, ctx.config.triage.locationComplexityCeiling);
  // With no schedule and no declared TIV there is nothing to scale. Zero here
  // would read "no figures" as "small risk" and wave the pack through; the
  // midpoint says "unknown" and keeps the accelerated path closed until a
  // schedule arrives.
  const unknown = !schedule && declaredTiv == null;
  const score = unknown ? UNKNOWN_SCORE : Math.round(tivScore * 0.7 + locScore * 0.3);

  const parts: string[] = [];
  if (tiv > 0) parts.push(`total insured value ${tiv.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`);
  if (locations > 0) parts.push(`${locations} location(s)`);
  return {
    key: "exposure",
    label: "Exposure complexity",
    weight: ctx.config.triage.weights.exposure ?? 0,
    score,
    rationale: parts.length
      ? `${parts.join(", ")} — scored against a ceiling of ${ctx.config.triage.tivComplexityCeiling.toLocaleString("en-GB")} TIV and ${ctx.config.triage.locationComplexityCeiling} locations.`
      : "No schedule of values — exposure is unknown, not small. Scored at the midpoint until the schedule arrives; a pack with no figures must not read as a simple one.",
  };
}

/** Geographic complexity: spread, and how much sits in a catastrophe region. */
function geographicComplexity(ctx: StqContext): TriageComponentResult {
  const schedule = ctx.intake?.schedules[0];
  const weight = ctx.config.triage.weights.geography ?? 0;
  if (!schedule || schedule.locations.length === 0) {
    return {
      key: "geography",
      label: "Geographic complexity",
      weight,
      score: UNKNOWN_SCORE,
      rationale: "No schedule of values — geographic spread and catastrophe share are unknown, not nil. Scored at the midpoint until a schedule arrives.",
    };
  }

  const regionOf = ctx.profile.regionOf;
  const catRegions = (ctx.profile.catRegions ?? []).map((r) => r.toLowerCase());
  const totalTiv = schedule.summary.totalTiv || 1;

  const regions = new Set<string>();
  let catTiv = 0;
  for (const loc of schedule.locations) {
    const region = regionOf ? regionOf(loc.address, loc.ref) : "Unknown";
    regions.add(region);
    if (catRegions.includes(region.toLowerCase())) catTiv += loc.tiv ?? 0;
  }
  const catSharePct = Math.round((catTiv / totalTiv) * 1000) / 10;

  // Spread and catastrophe concentration are different problems; both make a
  // submission harder, so take the larger rather than averaging them away.
  const spreadScore = scale(regions.size, 8);
  const catScore = Math.min(100, Math.round(catSharePct * 2));
  const score = Math.max(spreadScore, catScore);

  return {
    key: "geography",
    label: "Geographic complexity",
    weight,
    score,
    rationale: `${regions.size} distinct region(s); ${catSharePct}% of TIV in region(s) this line treats as catastrophe-exposed${catRegions.length ? ` (${ctx.profile.catRegions?.join(", ")})` : ""}.`,
  };
}

/** Severity concentration means nothing over fewer claims than this. */
const MIN_CLAIMS_FOR_CONCENTRATION = 3;

/** Loss complexity: frequency, and how concentrated the severity is. */
function lossComplexity(ctx: StqContext): TriageComponentResult {
  const weight = ctx.config.triage.weights.loss ?? 0;
  const lossRun = ctx.intake?.lossRuns[0];
  const declaredLosses = ctx.extraction.prior_losses.length;

  if (lossRun && lossRun.records.length === 0 && lossRun.nilDeclared) {
    return {
      key: "loss",
      label: "Loss complexity",
      weight,
      score: 0,
      rationale: `Nil loss run declared by the broker: "${lossRun.nilDeclaration ?? "no claims"}".`,
    };
  }
  if (!lossRun || lossRun.records.length === 0) {
    // Unknown, not clean. A missing loss run scored zero would make the pack
    // with the least information look like the best risk.
    const score = Math.min(100, UNKNOWN_SCORE + declaredLosses * 15);
    return {
      key: "loss",
      label: "Loss complexity",
      weight,
      score,
      rationale: lossRun
        ? "Loss run supplied but no claim rows could be read — loss history is unknown, scored at the midpoint."
        : `No loss run supplied — loss history is unknown, not clean; scored at the midpoint${declaredLosses > 0 ? ` plus ${declaredLosses} prior loss(es) mentioned in the narrative` : ""}.`,
    };
  }

  const s = lossRun.summary;
  const frequencyScore = scale(s.frequencyPerYear ?? 0, 6);
  const largestShare =
    s.totalIncurred > 0 && s.largestLoss ? (s.largestLoss.amount / s.totalIncurred) * 100 : 0;
  // A single loss carrying most of the incurred is the harder underwriting
  // question, not the easier one — it is a severity risk, not an attritional one.
  // It needs a record to be concentrated in: with one claim the largest is
  // always 100% of the total, so a single £8,000 shortage scored as maximal
  // loss complexity. Below three claims, frequency speaks for the record.
  const severityScore = s.claimCount >= MIN_CLAIMS_FOR_CONCENTRATION ? Math.round(largestShare) : 0;
  const score = Math.max(frequencyScore, severityScore);

  return {
    key: "loss",
    label: "Loss complexity",
    weight,
    score,
    rationale: `${s.claimCount} claim(s) over ${s.years.length} year(s) (${(s.frequencyPerYear ?? 0).toFixed(1)}/year); ${s.claimCount >= MIN_CLAIMS_FOR_CONCENTRATION ? `largest single loss is ${largestShare.toFixed(0)}% of total incurred` : `too few claims for the largest loss's share of the total to mean anything`}.`,
  };
}

/** Coverage complexity: how far the request departs from a standard placement. */
function coverageComplexity(ctx: StqContext): TriageComponentResult {
  const weight = ctx.config.triage.weights.coverage ?? 0;
  const signals: string[] = [];
  let score = 10;

  const limit = parseAmount(
    ctx.extraction.key_facts.find((f) => /requested limit|limit of liability|policy limit/i.test(f.label))?.value ?? null
  );
  if (limit != null && limit >= 100_000_000) {
    score += 35;
    signals.push(`requested limit ${limit.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`);
  }
  const unusual = ctx.extraction.key_facts.filter((f) =>
    /business interruption|contingent|stock throughput|cyber extension|difference in conditions|excess layer/i.test(
      `${f.label} ${f.value}`
    )
  );
  if (unusual.length > 0) {
    score += unusual.length * 10;
    signals.push(`${unusual.length} non-standard coverage element(s)`);
  }
  if (ctx.extraction.risk_factors_unknown.length > 3) {
    score += 15;
    signals.push(`${ctx.extraction.risk_factors_unknown.length} risk factors undetermined`);
  }

  return {
    key: "coverage",
    label: "Coverage complexity",
    weight,
    score: Math.min(100, score),
    rationale: signals.length ? signals.join("; ") + "." : "Coverage request appears standard for this line.",
  };
}

/** Data quality: the validation verdict, inverted. */
function dataQualityComplexity(ctx: StqContext, validation: ValidationResult): TriageComponentResult {
  return {
    key: "data_quality",
    label: "Data quality",
    weight: ctx.config.triage.weights.data_quality ?? 0,
    score: 100 - validation.dataQualityScore,
    rationale: `Validation verdict ${validation.verdict}; data quality ${validation.dataQualityScore}/100 (${validation.counts.critical} critical, ${validation.counts.major} major, ${validation.counts.minor} minor finding(s)).`,
  };
}

/** Appetite uncertainty: how confident we are that we know what this risk is. */
function appetiteUncertainty(ctx: StqContext): TriageComponentResult {
  const weight = ctx.config.triage.weights.appetite ?? 0;
  const confidenceGap = 100 - ctx.extraction.extraction_confidence;
  const unknownPenalty = Math.min(40, ctx.extraction.risk_factors_unknown.length * 8);
  const missingPenalty = Math.min(30, ctx.extraction.missing_info.length * 6);
  const score = Math.min(100, Math.round(confidenceGap * 0.5 + unknownPenalty + missingPenalty));
  return {
    key: "appetite",
    label: "Appetite uncertainty",
    weight,
    score,
    rationale: `Extraction confidence ${ctx.extraction.extraction_confidence}/100, ${ctx.extraction.risk_factors_unknown.length} risk factor(s) undetermined, ${ctx.extraction.missing_info.length} item(s) of information outstanding.`,
  };
}

export function runTriage(ctx: StqContext, validation: ValidationResult): TriageResult {
  const components = [
    exposureComplexity(ctx),
    geographicComplexity(ctx),
    lossComplexity(ctx),
    coverageComplexity(ctx),
    dataQualityComplexity(ctx, validation),
    appetiteUncertainty(ctx),
  ];

  const weightSum = components.reduce((s, c) => s + c.weight, 0);
  // A config whose weights do not sum to 1 would silently rescale every score.
  // Normalise instead, and the check in verify-uw-stq.ts catches the config error.
  const complexityScore =
    weightSum > 0 ? Math.round(components.reduce((s, c) => s + c.score * c.weight, 0) / weightSum) : 0;

  const { green, amber } = ctx.config.triage.bands;
  let band: TriageBand = complexityScore <= green ? "GREEN" : complexityScore <= amber ? "AMBER" : "RED";

  // The accelerated path is for a pack that is complete and understood. A
  // critical gap, or a document the classifier could not place, means neither
  // — whatever the weighted score says. The floor is stated on the result so
  // the dossier can say why a low-complexity pack is not GREEN.
  const deferred = ctx.intake?.needsReview.length ?? 0;
  const criticalGap = validation.counts.critical > 0 || validation.missingDocuments.some((m) => m.critical);
  let floorReason: string | null = null;
  // Cargo: a lane through a restricted territory is never routine work, and a
  // lane or warehouse over its limit is never accelerated.
  const cargoRoutes = ctx.cargo?.available ? ctx.cargo.breaches.filter((b) => b.kind === "route").length : 0;
  const cargoLimits = ctx.cargo?.available ? ctx.cargo.breaches.filter((b) => b.kind !== "route").length : 0;
  if (cargoRoutes > 0 && band !== "RED") {
    band = "RED";
    floorReason = `${cargoRoutes} transit lane(s) pass through a restricted territory; that is never routine work, whatever the complexity score.`;
  } else if (band === "GREEN" && cargoLimits > 0) {
    band = "AMBER";
    floorReason = `${cargoLimits} lane(s) or location(s) exceed our cargo limits, so this is not accelerated whatever its complexity score.`;
  }
  if (band === "GREEN" && (criticalGap || deferred > 0)) {
    band = "AMBER";
    floorReason = criticalGap
      ? "A critical validation finding or a missing required document keeps this off the accelerated path whatever its complexity score."
      : `${deferred} document(s) could not be classified with confidence; a pack the workbench has not fully understood is not accelerated.`;
  }

  // What actually moved the band: the components contributing most weighted
  // score, so the UI headline names causes rather than restating the number.
  const drivers = [...components]
    .sort((a, b) => b.score * b.weight - a.score * a.weight)
    .slice(0, 3)
    .filter((c) => c.score > 0)
    .map((c) => `${c.label} (${c.score}/100): ${c.rationale}`);

  return {
    complexityScore,
    band,
    autonomy: BAND_AUTONOMY[band],
    components,
    drivers: floorReason ? [floorReason, ...drivers] : drivers,
    bands: ctx.config.triage.bands,
    floorReason,
  };
}
