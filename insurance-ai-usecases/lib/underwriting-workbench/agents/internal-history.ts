// Internal-data enrichment: what do we already know about this applicant?
//
// Until now a submission was assessed as if the book had never seen the
// applicant before. That is wrong in the two situations underwriters care most
// about: a risk declined three months ago arriving again through a different
// broker, and a renewal whose score has drifted since last year. Both are
// visible in our own submissions table and neither was being looked at.
//
// This runs entirely in code. Matching an applicant to prior business is a
// lookup with a right answer, and a model that "recognises" a company name it
// has merely seen something similar to would fabricate history — the most
// damaging kind of enrichment, because a fabricated prior decline reads
// exactly like a real one.

import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";

export interface PriorSubmission {
  id: number;
  created_at: string;
  product_line: string;
  applicant_name: string | null;
  appetite_decision: string;
  composite_score: number | null;
  suggested_premium_expected: number | null;
  triggered_ad_rules: string[] | null;
  sameLine: boolean;
}

export interface InternalHistory {
  /** Prior submissions from the same applicant, newest first. */
  priorSubmissions: PriorSubmission[];
  priorCount: number;
  /** Declines are the highest-signal history — a re-presented declined risk. */
  priorDeclineCount: number;
  /** Most recent prior submission on the same line, if any — the renewal candidate. */
  mostRecentSameLine: PriorSubmission | null;
  /** Composite movement against the most recent same-line submission. */
  compositeDelta: number | null;
  /** Plain-English notes for the underwriter and the risk scorer. */
  notes: string[];
}

export const EMPTY_HISTORY: InternalHistory = {
  priorSubmissions: [],
  priorCount: 0,
  priorDeclineCount: 0,
  mostRecentSameLine: null,
  compositeDelta: null,
  notes: [],
};

/**
 * Normalises a company name for matching. Deliberately conservative: it strips
 * punctuation, collapses whitespace and removes common suffixes, and stops
 * there. Fuzzy matching is not used, for the same reason it is not used in the
 * fraud workbench's entity linking — inventing a link between two different
 * companies is a worse error than missing one, and here it would attach
 * another company's decline history to an innocent submission.
 */
export function normaliseApplicant(name: string | null | undefined): string | null {
  if (!name) return null;
  const cleaned = name
    .toLowerCase()
    .replace(/[.,'"()]/g, " ")
    .replace(/\b(limited|ltd|plc|llp|llc|inc|incorporated|corp|corporation|company|co|group|holdings|the)\b/g, " ")
    .replace(/[^a-z0-9&\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  // Two characters is not an identity. Better no match than a wrong one.
  return cleaned.length >= 3 ? cleaned : null;
}

const HISTORY_COLUMNS =
  "id,created_at,product_line,applicant_name,appetite_decision,composite_score,suggested_premium_expected,triggered_ad_rules";

interface HistoryRow {
  id: number;
  created_at: string;
  product_line: string;
  applicant_name: string | null;
  appetite_decision: string;
  composite_score: number | null;
  suggested_premium_expected: number | null;
  triggered_ad_rules: string[] | null;
}

/** Most prior submissions considered for one applicant. */
const MAX_KEYED_MATCHES = 500;
/** Unkeyed rows examined per lookup — equal to the old scan window, so never worse than it. */
const UNKEYED_SWEEP_LIMIT = 500;

/**
 * The original lookup: the newest 500 named submissions, matched in the
 * application. Correct only while the book is under 500 rows — beyond that an
 * older decline for the same applicant is never seen. Kept as the fallback for
 * a database where the applicant_key column has not been added yet, so the
 * feature degrades to its old behaviour instead of to nothing.
 */
export async function fetchCandidateRowsByScan(): Promise<HistoryRow[] | null> {
  const { data, error } = await supabaseAdmin
    .from("uw_submissions")
    .select(HISTORY_COLUMNS)
    .not("applicant_name", "is", null)
    .order("created_at", { ascending: false })
    .limit(500);
  return error || !data ? null : (data as HistoryRow[]);
}

/**
 * Indexed lookup. Every row carrying this applicant's key is fetched directly,
 * however old — so the size of the book no longer decides whether a prior
 * decline is found.
 *
 * Keys are written by this function rather than at insert. Any row without one
 * (new since the last lookup, or written by a code path that knows nothing
 * about keys) is picked up by the sweep, matched in the application with the
 * one definition of "same applicant", and keyed for next time. In steady state
 * the sweep finds nothing and costs one empty indexed query.
 */
export async function fetchCandidateRowsByKey(key: string): Promise<HistoryRow[] | null> {
  const [keyed, unkeyed] = await Promise.all([
    supabaseAdmin
      .from("uw_submissions")
      .select(HISTORY_COLUMNS)
      .eq("applicant_key", key)
      .order("created_at", { ascending: false })
      .limit(MAX_KEYED_MATCHES),
    supabaseAdmin
      .from("uw_submissions")
      .select(HISTORY_COLUMNS)
      .is("applicant_key", null)
      .not("applicant_name", "is", null)
      .order("created_at", { ascending: false })
      .limit(UNKEYED_SWEEP_LIMIT),
  ]);

  // A failure here most likely means the column does not exist yet. Signal the
  // caller to fall back rather than report "no history", which would be a
  // silent wrong answer.
  if (keyed.error || unkeyed.error || !keyed.data || !unkeyed.data) return null;

  const swept = unkeyed.data as HistoryRow[];
  if (swept.length > 0) await keyRows(swept);

  const rows = [...(keyed.data as HistoryRow[]), ...swept.filter((r) => normaliseApplicant(r.applicant_name) === key)];
  // Newest first, as callers rely on the first same-line row being the latest.
  rows.sort((a, b) => (a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : b.id - a.id));
  return rows;
}

/** Groups rows by computed key so keying N rows costs one update per distinct applicant. */
export function groupIdsByKey(rows: { id: number; applicant_name: string | null }[]): Map<string, number[]> {
  const groups = new Map<string, number[]>();
  for (const row of rows) {
    // A name too short to normalise gets an empty key: it is then no longer
    // "unkeyed", so it stops being re-examined, and "" never equals a real key.
    const k = normaliseApplicant(row.applicant_name) ?? "";
    const ids = groups.get(k);
    if (ids) ids.push(row.id);
    else groups.set(k, [row.id]);
  }
  return groups;
}

async function keyRows(rows: HistoryRow[]): Promise<void> {
  const updates: PromiseLike<unknown>[] = [];
  groupIdsByKey(rows).forEach((ids, k) => {
    updates.push(supabaseAdmin.from("uw_submissions").update({ applicant_key: k }).in("id", ids));
  });
  // Keying is an optimisation for the next lookup. This one already has the
  // rows in hand, so a failed write must not fail the lookup.
  await Promise.allSettled(updates);
}

async function fetchCandidateRows(key: string): Promise<HistoryRow[] | null> {
  const keyed = await fetchCandidateRowsByKey(key);
  return keyed ?? fetchCandidateRowsByScan();
}

/**
 * Looks up prior submissions for the same applicant. `excludeId` keeps a
 * submission from matching itself when history is recomputed after insert.
 */
export async function loadInternalHistory(opts: {
  applicantName: string | null;
  productLine: string;
  excludeId?: number | null;
}): Promise<InternalHistory> {
  const key = normaliseApplicant(opts.applicantName);
  if (!key) return EMPTY_HISTORY;
  // No database means no book to check, which is the same answer as a book
  // with nothing in it: treat the applicant as new business.
  if (!isSupabaseConfigured()) return EMPTY_HISTORY;

  const data = await fetchCandidateRows(key);
  if (!data) return EMPTY_HISTORY;

  const priorSubmissions: PriorSubmission[] = data
    .filter((row) => row.id !== opts.excludeId && normaliseApplicant(row.applicant_name) === key)
    .map((row) => ({
      id: row.id,
      created_at: row.created_at,
      product_line: row.product_line,
      applicant_name: row.applicant_name,
      appetite_decision: row.appetite_decision,
      composite_score: row.composite_score,
      suggested_premium_expected: row.suggested_premium_expected,
      triggered_ad_rules: row.triggered_ad_rules,
      sameLine: row.product_line === opts.productLine,
    }));

  if (priorSubmissions.length === 0) return EMPTY_HISTORY;

  const priorDeclineCount = priorSubmissions.filter((p) => p.appetite_decision === "Decline").length;
  const mostRecentSameLine = priorSubmissions.find((p) => p.sameLine) ?? null;

  const notes: string[] = [];
  notes.push(
    `${priorSubmissions.length} prior submission(s) recorded for this applicant` +
      (priorSubmissions.some((p) => !p.sameLine) ? ", including other product lines." : ".")
  );

  if (priorDeclineCount > 0) {
    const declines = priorSubmissions.filter((p) => p.appetite_decision === "Decline");
    const rules = Array.from(
      new Set(declines.flatMap((d) => d.triggered_ad_rules ?? []))
    );
    notes.push(
      `Previously declined ${priorDeclineCount} time(s)` +
        (rules.length > 0 ? ` — auto-decline rule(s) ${rules.join(", ")} were triggered.` : ".") +
        " Check whether the circumstances that drove the decline have changed."
    );
  }

  const compositeDelta: number | null = null;
  if (mostRecentSameLine?.composite_score != null) {
    notes.push(
      `Most recent ${mostRecentSameLine.product_line} submission scored ${mostRecentSameLine.composite_score}/100 ` +
        `and the outcome was ${mostRecentSameLine.appetite_decision}.`
    );
  }

  return {
    priorSubmissions,
    priorCount: priorSubmissions.length,
    priorDeclineCount,
    mostRecentSameLine,
    compositeDelta,
    notes,
  };
}

/**
 * Fills in the composite movement once this submission has been scored. Kept
 * separate from the lookup because the current score does not exist yet when
 * history is first loaded, and a delta is only meaningful against the same line.
 */
export function withCompositeDelta(history: InternalHistory, currentComposite: number): InternalHistory {
  const prior = history.mostRecentSameLine?.composite_score;
  if (prior == null) return history;

  const delta = Math.round((currentComposite - prior) * 10) / 10;
  const notes = [...history.notes];
  if (Math.abs(delta) >= 5) {
    notes.push(
      delta < 0
        ? `Composite score has fallen ${Math.abs(delta)} points since the last submission — the risk has deteriorated.`
        : `Composite score has improved ${delta} points since the last submission.`
    );
  }
  return { ...history, compositeDelta: delta, notes };
}
