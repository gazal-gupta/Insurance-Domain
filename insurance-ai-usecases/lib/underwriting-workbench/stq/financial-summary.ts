/**
 * The accounts as read, shaped for the charts: this year against last, and the
 * line each figure came from. No model is called and nothing is estimated —
 * last year's turnover is shown only when the accounts state a growth rate to
 * derive it from, and is marked as derived when it is.
 */
import type { SubmissionIntake, FinancialFigure } from "@/lib/underwriting-workbench/intake/types";

export interface FinancialPoint {
  label: string;
  value: number;
  source: string;
}

export interface FinancialSummary {
  available: boolean;
  document: string | null;
  period: string | null;
  figures: FinancialPoint[];
  revenue: { current: number | null; prior: number | null; priorDerived: boolean; growthPct: number | null };
}

const point = (label: string, f: FinancialFigure | null | undefined, doc: string): FinancialPoint | null =>
  f ? { label, value: f.value, source: `${doc} · ${f.sourceLine || f.label}` } : null;

export function summariseFinancials(intake: SubmissionIntake): FinancialSummary {
  const f = intake.financials[0];
  if (!f) return { available: false, document: null, period: null, figures: [], revenue: { current: null, prior: null, priorDerived: false, growthPct: null } };
  const gp = f.otherFigures.find((o) => /gross profit/i.test(o.label));
  const figures = [
    point("Turnover", f.revenue, f.fileName),
    point("Gross profit", gp, f.fileName),
    point("EBITDA", f.ebitda, f.fileName),
    point("Total assets", f.totalAssets, f.fileName),
    point("Net debt", f.netDebt, f.fileName),
  ].filter((x): x is FinancialPoint => x != null);
  const current = f.revenue?.value ?? null;
  const growth = f.revenueGrowthPct;
  // Stated beats derived: "Turnover: £92.1m (prior year £84.7m …)" says last year outright.
  const stated = (f.revenue?.sourceLine ?? "").match(/prior year[^£\d]*£?\s?([\d,.]+)\s*(m|bn)?/i);
  const statedPrior = stated ? Number(stated[1].replace(/,/g, "")) * (stated[2]?.toLowerCase() === "m" ? 1e6 : stated[2]?.toLowerCase() === "bn" ? 1e9 : 1) : null;
  const prior = statedPrior ?? (current != null && growth != null ? Math.round(current / (1 + growth / 100)) : null);
  const growthPct = growth ?? (current != null && statedPrior ? Math.round(((current - statedPrior) / statedPrior) * 1000) / 10 : null);
  return { available: figures.length > 0, document: f.fileName, period: f.periodLabel, figures, revenue: { current, prior, priorDerived: statedPrior == null && prior != null, growthPct } };
}
