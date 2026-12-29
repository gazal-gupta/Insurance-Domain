/**
 * What underwriters actually did with the recommendations.
 *
 * This is the only honest source for an "AI acceptance rate", and it is easy to
 * get wrong in the direction that flatters the product. Three rules hold it
 * straight:
 *
 *  1. **Silence is not agreement.** A run nobody has looked at is undecided,
 *     not accepted. Undecided runs are reported separately and never enter the
 *     numerator or the denominator.
 *  2. **A decision on a synthetic run is a demo action.** It is somebody
 *     clicking through the sample pack, and it says nothing about underwriting
 *     judgement. Counted separately, exactly as synthetic runs are.
 *  3. **Agreement means the same decision, not a similar one.** `Amend` is an
 *     override even when the underwriter kept the risk: the workbench said
 *     quote at this price and a human changed the price.
 *
 * A rate is only published once there are enough decisions for it to mean
 * anything. Below the floor the count is returned and the rate is null, because
 * "100% agreement" over two decisions is not a finding — it is two decisions.
 */

/** Below this, a percentage describes the sample rather than the system. */
export const MIN_DECISIONS_FOR_RATE = 10;

export interface DecisionStatRow {
  decision: string;
  override_flag: boolean;
  ai_recommendation: string | null;
  is_synthetic: boolean;
  triage_band: string | null;
}

export interface DecisionStats {
  /** Decisions recorded on real runs. */
  decisions: number;
  /** Runs with a recommendation that nobody has decided on yet. */
  undecided: number;
  /** Agreed decisions over all decisions, or null below the reporting floor. */
  agreementRatePct: number | null;
  overrides: number;
  /** Why a rate is absent, when it is. Never left blank. */
  rateUnavailableReason: string | null;
  /** Overrides by the position the workbench took, so a pattern is visible. */
  overridesByRecommendation: Record<string, { decisions: number; overrides: number }>;
  overridesByBand: Record<string, { decisions: number; overrides: number }>;
  /** Decisions taken against the sample pack. Never mixed into the above. */
  syntheticDecisions: number;
}

function bucket(
  into: Record<string, { decisions: number; overrides: number }>,
  key: string | null,
  override: boolean
): void {
  const k = key ?? "Unrecorded";
  const slot = (into[k] ??= { decisions: 0, overrides: 0 });
  slot.decisions += 1;
  if (override) slot.overrides += 1;
}

export function computeDecisionStats(rows: DecisionStatRow[], undecidedRuns: number): DecisionStats {
  const real = rows.filter((r) => !r.is_synthetic);
  const synthetic = rows.filter((r) => r.is_synthetic);

  const overrides = real.filter((r) => r.override_flag).length;
  const overridesByRecommendation: DecisionStats["overridesByRecommendation"] = {};
  const overridesByBand: DecisionStats["overridesByBand"] = {};
  for (const r of real) {
    bucket(overridesByRecommendation, r.ai_recommendation, r.override_flag);
    bucket(overridesByBand, r.triage_band, r.override_flag);
  }

  const enough = real.length >= MIN_DECISIONS_FOR_RATE;

  return {
    decisions: real.length,
    undecided: undecidedRuns,
    overrides,
    agreementRatePct: enough
      ? Math.round(((real.length - overrides) / real.length) * 1000) / 10
      : null,
    rateUnavailableReason: enough
      ? null
      : real.length === 0
        ? "No underwriter has recorded a decision on a real run yet. The capture exists; the decisions do not."
        : `Only ${real.length} decision(s) recorded on real runs. A rate is published from ${MIN_DECISIONS_FOR_RATE}, because a percentage over a handful describes the sample rather than the system.`,
    overridesByRecommendation,
    overridesByBand,
    syntheticDecisions: synthetic.length,
  };
}
