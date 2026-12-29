// Loading the rows the worklist ranks.
//
// Ranking is cheap and stays in worklist.ts. What did not scale was deciding
// which rows to rank: the route took the newest 300 submissions and then
// downloaded the whole feedback table to see which were decided. Past 300
// submissions, old open work was never fetched at all — so the items the
// ranking's starvation guard exists to surface were the first to disappear.
//
// With decided_at on the submission, "open" is an indexed predicate. Open work
// is read oldest-first, so if the cap is ever reached it is the newest arrivals
// that wait, and the response says so instead of truncating silently.

import { supabaseAdmin } from "@/lib/supabase/server";
import { WorklistRow } from "@/lib/underwriting-workbench/agents/worklist";

const COLUMNS =
  "id,created_at,product_line,applicant_name,industry,appetite_decision,composite_score,suggested_premium_expected,routing_priority,routing_target,stq_eligible";

/** Open submissions ranked per request. Open work is bounded by team capacity, not by book size. */
export const OPEN_CAP = 1000;
/** Decided submissions shown when asked for — a recent-history view, not an archive. */
export const DECIDED_CAP = 200;
/** Ids per `in` filter, kept well inside URL length limits. */
const ID_CHUNK = 150;

type SubmissionRow = Omit<WorklistRow, "actioned">;

export interface WorklistData {
  rows: WorklistRow[];
  /** Every decided submission in scope, not just the ones returned. */
  decidedTotal: number;
  /** True when more open submissions exist than OPEN_CAP; the oldest are the ones kept. */
  openTruncated: boolean;
  /** Which read path produced this — surfaced so a fallback is visible, not silent. */
  source: "indexed" | "legacy-scan";
}

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

/**
 * Finds open rows that an underwriter has in fact decided — a decision whose
 * decided_at write was lost, or one recorded before the column existed and
 * missed by the backfill — and stamps them. Bounded by the number of open
 * rows, so it stays small however large the feedback table grows.
 */
async function reconcileDecided(openIds: number[]): Promise<Set<number>> {
  const decided = new Set<number>();
  if (openIds.length === 0) return decided;

  const lookups = await Promise.all(
    chunk(openIds, ID_CHUNK).map((ids) =>
      supabaseAdmin
        .from("uw_decision_feedback")
        .select("submission_id")
        .eq("source", "underwriter")
        .in("submission_id", ids)
    )
  );
  for (const { data } of lookups) {
    for (const row of data ?? []) decided.add(row.submission_id as number);
  }

  if (decided.size > 0) {
    // Best effort: this request already treats them as decided either way.
    await Promise.allSettled(
      chunk(Array.from(decided), ID_CHUNK).map((ids) =>
        supabaseAdmin.from("uw_submissions").update({ decided_at: new Date().toISOString() }).in("id", ids)
      )
    );
  }
  return decided;
}

/** Returns null when the indexed path is unavailable, so the caller can fall back. */
export async function loadWorklistIndexed(opts: {
  productLine: string | null;
  includeDecided: boolean;
}): Promise<WorklistData | null> {
  let openQuery = supabaseAdmin
    .from("uw_submissions")
    .select(COLUMNS, { count: "exact" })
    .is("decided_at", null)
    .order("created_at", { ascending: true })
    .limit(OPEN_CAP);
  let decidedCountQuery = supabaseAdmin
    .from("uw_submissions")
    .select("id", { count: "exact", head: true })
    .not("decided_at", "is", null);

  if (opts.productLine) {
    openQuery = openQuery.eq("product_line", opts.productLine);
    decidedCountQuery = decidedCountQuery.eq("product_line", opts.productLine);
  }

  const [open, decidedCount] = await Promise.all([openQuery, decidedCountQuery]);
  // Most likely the column has not been added yet — let the caller fall back.
  if (open.error || decidedCount.error || !open.data) return null;

  const openRows = open.data as SubmissionRow[];
  const reconciled = await reconcileDecided(openRows.map((r) => r.id));

  const rows: WorklistRow[] = openRows.map((r) => ({ ...r, actioned: reconciled.has(r.id) }));

  if (opts.includeDecided) {
    let decidedQuery = supabaseAdmin
      .from("uw_submissions")
      .select(COLUMNS)
      .not("decided_at", "is", null)
      .order("created_at", { ascending: false })
      .limit(DECIDED_CAP);
    if (opts.productLine) decidedQuery = decidedQuery.eq("product_line", opts.productLine);
    const { data: decidedRows } = await decidedQuery;
    for (const r of (decidedRows ?? []) as SubmissionRow[]) rows.push({ ...r, actioned: true });
  }

  return {
    rows,
    decidedTotal: (decidedCount.count ?? 0) + reconciled.size,
    openTruncated: (open.count ?? openRows.length) > openRows.length,
    source: "indexed",
  };
}

/**
 * The original read path, kept as the fallback for a database without the
 * decided_at column. Correct only while the book is under 300 submissions.
 */
export async function loadWorklistByScan(opts: { productLine: string | null }): Promise<WorklistData> {
  let query = supabaseAdmin
    .from("uw_submissions")
    .select(COLUMNS)
    .order("created_at", { ascending: false })
    .limit(300);
  if (opts.productLine) query = query.eq("product_line", opts.productLine);

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  const { data: feedback } = await supabaseAdmin.from("uw_decision_feedback").select("submission_id,source");
  const decidedIds = new Set(
    (feedback ?? []).filter((f) => f.source === "underwriter").map((f) => f.submission_id as number)
  );

  const rows: WorklistRow[] = ((data ?? []) as SubmissionRow[]).map((r) => ({
    ...r,
    actioned: decidedIds.has(r.id),
  }));
  return {
    rows,
    decidedTotal: rows.filter((r) => r.actioned).length,
    openTruncated: false,
    source: "legacy-scan",
  };
}

export async function loadWorklist(opts: {
  productLine: string | null;
  includeDecided: boolean;
}): Promise<WorklistData> {
  return (await loadWorklistIndexed(opts)) ?? loadWorklistByScan(opts);
}
