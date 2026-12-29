// Portfolio aggregates for the UC4 portfolio page.
//
// The route used to select every submission — key_facts JSON included — and
// count in the application, then send a trend point per submission to the
// browser. Work and payload both grew linearly with the book. The counts now
// come from one database function, and the trend is the most recent slice.
//
// summariseInApp is the original logic, kept for two reasons: it is the
// fallback when the database function is not installed, and it is the
// reference the SQL is checked against (scripts/verify-uw-scale.ts).

import { supabaseAdmin } from "@/lib/supabase/server";

interface KeyFact {
  label: string;
  value: string;
}

export interface PortfolioRow {
  id: number;
  created_at: string;
  industry: string | null;
  composite_score: number | null;
  appetite_decision: string;
  key_facts: unknown;
  applicant_name: string | null;
}

export interface PortfolioSummary {
  total: number;
  industryConcentration: { name: string; value: number }[];
  compositeTrend: { date: string; applicant_name: string | null; composite_score: number | null }[];
  keyFactFrequency: { name: string; value: number }[];
  decisionMix: { name: string; value: number; pct: number }[];
  /** True when the trend shows only the most recent TREND_CAP submissions. */
  trendTruncated: boolean;
  source: "database" | "in-app";
}

/**
 * Points on the composite trend. A line chart cannot show more than a few
 * hundred points meaningfully, so beyond this the oldest are left out and the
 * response says so.
 */
export const TREND_CAP = 500;

const TREND_COLUMNS = "created_at,applicant_name,composite_score";

function decisionMixFrom(counts: Record<string, number>, total: number) {
  const denominator = total || 1;
  return (["Accept", "Refer", "Decline"] as const).map((name) => {
    const value = counts[name] ?? 0;
    return { name, value, pct: Math.round((value / denominator) * 100) };
  });
}

/** The original aggregation, unchanged in behaviour. Rows must be oldest-first. */
export function summariseInApp(rows: PortfolioRow[]): Omit<PortfolioSummary, "trendTruncated" | "source"> {
  const industryCounts = new Map<string, number>();
  for (const r of rows) {
    const key = r.industry?.trim() || "Unknown";
    industryCounts.set(key, (industryCounts.get(key) ?? 0) + 1);
  }

  const factCounts = new Map<string, number>();
  for (const r of rows) {
    const facts = (Array.isArray(r.key_facts) ? r.key_facts : []) as KeyFact[];
    for (const f of facts) {
      // A fact with no label has nothing to be counted under.
      if (f?.label == null) continue;
      factCounts.set(f.label, (factCounts.get(f.label) ?? 0) + 1);
    }
  }

  const decisionCounts: Record<string, number> = { Accept: 0, Refer: 0, Decline: 0 };
  for (const r of rows) {
    if (r.appetite_decision in decisionCounts) decisionCounts[r.appetite_decision]++;
  }

  return {
    total: rows.length,
    industryConcentration: Array.from(industryCounts, ([name, value]) => ({ name, value })),
    compositeTrend: rows.map((r) => ({
      date: r.created_at,
      applicant_name: r.applicant_name,
      composite_score: r.composite_score,
    })),
    keyFactFrequency: Array.from(factCounts, ([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 15),
    decisionMix: decisionMixFrom(decisionCounts, rows.length),
  };
}

interface SqlSummary {
  total: number;
  industries: { name: string; value: number }[];
  facts: { name: string; value: number }[];
  decisions: Record<string, number>;
}

/** Returns null when the database function is unavailable, so the caller can fall back. */
export async function loadPortfolioFromDatabase(productLine: string | null): Promise<PortfolioSummary | null> {
  let trendQuery = supabaseAdmin
    .from("uw_submissions")
    .select(TREND_COLUMNS)
    // Newest first so the cap keeps the recent end of the trend; reversed below.
    .order("created_at", { ascending: false })
    .limit(TREND_CAP);
  if (productLine) trendQuery = trendQuery.eq("product_line", productLine);

  const [summary, trend] = await Promise.all([
    supabaseAdmin.rpc("uw_portfolio_summary", { p_line: productLine }),
    trendQuery,
  ]);
  if (summary.error || trend.error || !summary.data || !trend.data) return null;

  const s = summary.data as SqlSummary;
  const total = Number(s.total);
  const points = [...trend.data].reverse();

  return {
    total,
    industryConcentration: s.industries.map((i) => ({ name: i.name, value: Number(i.value) })),
    compositeTrend: points.map((r) => ({
      date: r.created_at as string,
      applicant_name: r.applicant_name as string | null,
      composite_score: r.composite_score as number | null,
    })),
    keyFactFrequency: s.facts.map((f) => ({ name: f.name, value: Number(f.value) })),
    decisionMix: decisionMixFrom(
      Object.fromEntries(Object.entries(s.decisions).map(([k, v]) => [k, Number(v)])),
      total
    ),
    trendTruncated: total > points.length,
    source: "database",
  };
}

/** The original read path: every row, counted in the application. */
export async function loadPortfolioInApp(productLine: string | null): Promise<PortfolioSummary> {
  let query = supabaseAdmin
    .from("uw_submissions")
    .select("id,created_at,industry,composite_score,appetite_decision,key_facts,applicant_name")
    .order("created_at", { ascending: true });
  if (productLine) query = query.eq("product_line", productLine);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return { ...summariseInApp((data ?? []) as PortfolioRow[]), trendTruncated: false, source: "in-app" };
}

export async function loadPortfolio(productLine: string | null): Promise<PortfolioSummary> {
  return (await loadPortfolioFromDatabase(productLine)) ?? loadPortfolioInApp(productLine);
}
