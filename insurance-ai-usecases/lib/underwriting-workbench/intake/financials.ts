// Financial statements and summaries.
//
// Two underwriting jobs, both currently done by hoping a model reads the prose.
//
// First, cross-document consistency. Revenue on the application and revenue in
// the financials are the classic pair that disagree, and business-interruption
// values depend on which is right. Validation can only compare two figures if
// both were actually read — so this reads the financial side properly rather
// than relying on a model to have surfaced it.
//
// Second, context: turnover, EBITDA and asset base size the risk and sanity-check
// a declared BI figure.
//
// Figures keep the string they were written as. An underwriter challenged on
// "605M" wants to see "USD 605M" as the document had it, not a normalised
// 605000000 they then have to trust.

import { FinancialFigure, ParsedFinancials } from "@/lib/underwriting-workbench/intake/types";
import { parseAmount } from "@/lib/underwriting-workbench/stq/validation";

interface FieldSpec {
  key: "revenue" | "ebitda" | "totalAssets" | "netDebt";
  patterns: RegExp[];
}

// Ordered: the first match wins, so the more specific label is listed first.
// "net debt" must beat a bare "debt", and "EBITDA" must not be caught by a
// generic "earnings" rule that would also match "retained earnings".
const FIELDS: FieldSpec[] = [
  {
    key: "ebitda",
    patterns: [/\bebitda\b/i, /\bearnings before interest\b/i],
  },
  {
    key: "netDebt",
    patterns: [/\bnet debt\b/i, /\bnet borrowings\b/i],
  },
  {
    key: "totalAssets",
    patterns: [/\btotal assets\b/i, /\bbalance sheet total\b/i, /\bgross assets\b/i],
  },
  {
    key: "revenue",
    patterns: [/\b(revenue|turnover|net sales|total sales|gross income)\b/i],
  },
];

/** A money figure on a line, with the label that introduced it. */
function figureOnLine(line: string): { value: number; raw: string } | null {
  // Currency-prefixed or suffixed amounts, with optional scale word.
  const m = line.match(
    /((?:USD|GBP|EUR|\$|£|€)\s*-?[\d,]+(?:\.\d+)?\s*(?:bn|billion|b|m|million|k|thousand)?|-?[\d,]+(?:\.\d+)?\s*(?:bn|billion|m|million|k|thousand)\b)/i
  );
  if (!m) return null;
  const raw = m[1].trim();
  const value = parseAmount(raw);
  return value == null ? null : { value, raw };
}

export function parseFinancials(text: string, fileName: string): ParsedFinancials {
  const warnings: string[] = [];
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const found: Partial<Record<FieldSpec["key"], FinancialFigure>> = {};
  const otherFigures: FinancialFigure[] = [];

  for (const line of lines) {
    const fig = figureOnLine(line);
    if (!fig) continue;

    // The label is whatever precedes the figure on the line.
    const label = line.slice(0, line.indexOf(fig.raw)).replace(/[:\-–—]\s*$/, "").trim() || line;

    const spec = FIELDS.find((f) => f.patterns.some((p) => p.test(label)));
    if (spec && !found[spec.key]) {
      found[spec.key] = { value: fig.value, raw: fig.raw, label, sourceLine: line };
      continue;
    }
    if (!spec) {
      // A percentage is not a money figure; growth is captured separately.
      if (!/%/.test(fig.raw)) otherFigures.push({ value: fig.value, raw: fig.raw, label, sourceLine: line });
    }
  }

  // Period: "FY2025", "year ended 31 December 2025".
  const periodMatch = text.match(/\bFY\s?(\d{4})\b/i) ?? text.match(/year ended[^\n]*?(\d{4})/i);

  // "Turnover growth" in a UK set of accounts, "revenue growth" in a US one.
  const growthMatch = text.match(/(-?\d{1,3}(?:\.\d+)?)\s*%\s*(?:(?:revenue|turnover)\s*)?growth/i)
    ?? text.match(/(?:revenue|turnover)\s*growth[^\n]*?(-?\d{1,3}(?:\.\d+)?)\s*%/i);

  if (!found.revenue) {
    warnings.push("No revenue figure could be read — cross-document revenue checks cannot run against this document.");
  }

  return {
    fileName,
    periodLabel: periodMatch ? (periodMatch[0].trim().startsWith("FY") ? periodMatch[0].trim() : `FY${periodMatch[1]}`) : null,
    revenue: found.revenue ?? null,
    ebitda: found.ebitda ?? null,
    totalAssets: found.totalAssets ?? null,
    netDebt: found.netDebt ?? null,
    otherFigures: otherFigures.slice(0, 20),
    revenueGrowthPct: growthMatch ? Number(growthMatch[1]) : null,
    warnings,
  };
}

/** Compact shape for the agents. */
export function financialsForAgents(parsed: ParsedFinancials[]): Record<string, unknown> | null {
  if (parsed.length === 0) return null;
  const f = parsed[0];
  return {
    source_document: f.fileName,
    period: f.periodLabel,
    revenue: f.revenue ? { value: f.revenue.value, as_written: f.revenue.raw } : null,
    ebitda: f.ebitda ? { value: f.ebitda.value, as_written: f.ebitda.raw } : null,
    total_assets: f.totalAssets ? { value: f.totalAssets.value, as_written: f.totalAssets.raw } : null,
    net_debt: f.netDebt ? { value: f.netDebt.value, as_written: f.netDebt.raw } : null,
    revenue_growth_pct: f.revenueGrowthPct,
    ebitda_margin_pct:
      f.revenue && f.ebitda && f.revenue.value > 0
        ? Math.round((f.ebitda.value / f.revenue.value) * 1000) / 10
        : null,
  };
}
