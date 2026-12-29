import { NextRequest } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { RUN_COLUMNS, type StqRunRow } from "@/lib/underwriting-workbench/stq/run-view";

export const dynamic = "force-dynamic";

/**
 * The Submission-to-Quote book, aggregated — this workbench's own Portfolio,
 * reading uw_stq_runs rather than uw_submissions.
 *
 * Submission-to-Issuance's Portfolio (`/underwriting/portfolio`,
 * `/api/underwriting-workbench/portfolio`) answers "what does the assessed
 * book look like" from a different table. Sharing one endpoint between the
 * two pipelines would mean one of them reads a column the other wrote, which
 * is exactly the kind of drift CLAUDE.md's "different pipelines, different
 * tables" rule exists to prevent.
 *
 * Real and synthetic runs are aggregated separately and never combined, the
 * same rule the ledger and the KPI endpoint already follow — a metric drawn
 * from the demo book must never read as authoritative as one drawn from
 * actual transactions.
 */

interface NameValue {
  name: string;
  value: number;
}

interface ScorePoint {
  date: string;
  submissionRef: string;
  compositeScore: number;
}

interface PremiumPoint {
  date: string;
  submissionRef: string;
  premium: number;
}

interface PortfolioAggregates {
  total: number;
  productLineMix: NameValue[];
  triageBandMix: NameValue[];
  appetiteMix: NameValue[];
  quoteStatusMix: NameValue[];
  compositeTrend: ScorePoint[];
  premiumTrend: PremiumPoint[];
}

function countBy(rows: StqRunRow[], pick: (r: StqRunRow) => string | null): NameValue[] {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const key = pick(row) ?? "Unknown";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

function aggregates(rows: StqRunRow[]): PortfolioAggregates {
  const sorted = [...rows].sort((a, b) => a.created_at.localeCompare(b.created_at));
  return {
    total: rows.length,
    productLineMix: countBy(rows, (r) => r.product_line),
    triageBandMix: countBy(rows, (r) => r.triage_band),
    appetiteMix: countBy(rows, (r) => r.appetite_decision),
    quoteStatusMix: countBy(rows, (r) => r.quote_status),
    compositeTrend: sorted
      .filter((r): r is StqRunRow & { composite_score: number } => r.composite_score != null)
      .map((r) => ({
        date: r.created_at,
        submissionRef: r.submission_ref ?? `RUN-${r.id}`,
        compositeScore: r.composite_score,
      })),
    premiumTrend: sorted
      .filter((r): r is StqRunRow & { suggested_premium_expected: number } => r.suggested_premium_expected != null)
      .map((r) => ({
        date: r.created_at,
        submissionRef: r.submission_ref ?? `RUN-${r.id}`,
        premium: r.suggested_premium_expected,
      })),
  };
}

export async function GET(req: NextRequest) {
  const line = req.nextUrl.searchParams.get("line");

  // Returned before the query is built: constructing one touches the
  // Supabase client. An empty book with a stated reason is the honest
  // answer — there genuinely is nothing to aggregate without somewhere the
  // runs were kept.
  if (!isSupabaseConfigured()) {
    return Response.json({
      databaseConfigured: false,
      real: aggregates([]),
      synthetic: aggregates([]),
      unavailable:
        "No database is configured, so Submission-to-Quote runs are not recorded and there is no book to aggregate. Run npm run db:bundle and apply supabase/bundle.sql, then run a submission.",
    });
  }

  let query = supabaseAdmin.from("uw_stq_runs").select(RUN_COLUMNS);
  if (line) query = query.eq("product_line", line);

  const { data, error } = await query;
  if (error) return Response.json({ error: error.message }, { status: 500 });

  const rows = (data ?? []) as unknown as StqRunRow[];

  return Response.json({
    databaseConfigured: true,
    real: aggregates(rows.filter((r) => !r.is_synthetic)),
    synthetic: aggregates(rows.filter((r) => r.is_synthetic)),
    note: "Real and synthetic runs are aggregated separately and never combined.",
  });
}
