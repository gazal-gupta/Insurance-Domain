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

import { supabaseAdmin } from "@/lib/supabase/server";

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

  // Candidate set is fetched broadly and matched in code — the normalisation
  // above cannot be expressed as a SQL predicate without a stored generated
  // column, and doing it here keeps one definition of "same applicant".
  const { data, error } = await supabaseAdmin
    .from("uw_submissions")
    .select(
      "id,created_at,product_line,applicant_name,appetite_decision,composite_score,suggested_premium_expected,triggered_ad_rules"
    )
    .not("applicant_name", "is", null)
    .order("created_at", { ascending: false })
    .limit(500);

  if (error || !data) return EMPTY_HISTORY;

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
