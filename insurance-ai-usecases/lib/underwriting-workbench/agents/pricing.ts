import { ExtractionOutput, DimensionScore, LineConfig, PricingOutput } from "@/lib/underwriting-workbench/lines/types";

function revenueBandIndex(revenue: string | null): number {
  const t = (revenue ?? "").replace(/,/g, "");
  const match = t.match(/([\d.]+)\s*([MB])/i);
  let millions = 25; // default mid-small band if unparseable
  if (match) {
    const value = parseFloat(match[1]);
    millions = match[2].toUpperCase() === "B" ? value * 1000 : value;
  }
  if (millions < 10) return 0;
  if (millions < 50) return 1;
  if (millions < 250) return 2;
  return 3;
}

// Fully generic across every line: base rate comes from the line's own
// class/revenue table (never model-invented, per appetite guidelines PR-1),
// and each dimension's multiplier is a direct formula over its agent 3
// score, scaled by that dimension's configured max price load — traceable
// back to the exact score and cited rules (PR-2).
export function computePricing(
  line: LineConfig,
  extraction: ExtractionOutput,
  dimensionScores: Record<string, DimensionScore>
): PricingOutput {
  const industryClass = line.classifyIndustry(extraction.industry);
  const table = line.baseRateTable[industryClass] ?? line.baseRateTable["general"];
  const bandIdx = revenueBandIndex(extraction.annual_revenue);
  return computePricingFromBaseRate(line, table[bandIdx], dimensionScores);
}

/**
 * The multiplier half of the rating, over a base rate already looked up.
 *
 * Split out so a what-if re-prices through **this** function rather than a
 * second copy of the arithmetic. Two implementations of a rate calculation
 * drift the first time one of them is corrected, and the one that would carry
 * on quoting the old number is the one an underwriter is looking at.
 */
export function computePricingFromBaseRate(
  line: LineConfig,
  base_rate: number,
  dimensionScores: Record<string, DimensionScore>
): PricingOutput {
  const dimension_multipliers: Record<string, number> = {};
  const loadings: { label: string; multiplier: number; driven_by: string[] }[] = [];

  let totalMultiplier = 1;
  for (const [dim, cfg] of Object.entries(line.dimensions)) {
    const ds = dimensionScores[dim];
    if (!ds) continue;
    const multiplier = 1 + ((100 - ds.score) / 100) * cfg.maxPriceLoad;
    dimension_multipliers[dim] = Number(multiplier.toFixed(3));
    totalMultiplier *= multiplier;
    loadings.push({
      label: `${cfg.label} multiplier ${multiplier.toFixed(2)}x`,
      multiplier,
      driven_by: ds.cited_rules,
    });
  }

  loadings.sort((a, b) => b.multiplier - a.multiplier);
  const key_loadings = loadings.slice(0, 3);

  const suggested_premium_expected = Math.round(base_rate * totalMultiplier);
  return {
    base_rate,
    dimension_multipliers,
    key_loadings,
    suggested_premium_min: Math.round(suggested_premium_expected * 0.85),
    suggested_premium_expected,
    suggested_premium_max: Math.round(suggested_premium_expected * 1.25),
  };
}
