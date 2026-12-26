// Shared types for the Survey Report Analyser.
//
// Design note: commercial property survey reports have no standard format
// across the market — reports range from structured 80-page documents to
// 3-page handwritten notes. Everything here is therefore built around
// *detected* structure (heading/topic boundaries) rather than an assumed
// template, and every finding must carry a verifiable citation back to the
// source document.

export interface SurveyPage {
  num: number;
  text: string;
}

export interface SurveyChunk {
  id: string;
  page: number;
  /** Detected heading this chunk sits under, e.g. "4.2 Occupancy". Null if none found. */
  section: string | null;
  text: string;
  /** Risk categories this chunk appears relevant to (a chunk can serve several). */
  categories: string[];
}

export type FindingSeverity = "info" | "attention" | "deficiency";

export interface Citation {
  page: number;
  section: string | null;
  /** Verbatim supporting text from the survey — verified against the source chunk. */
  quote: string;
}

/**
 * Whether the quote actually states the finding, as opposed to merely being
 * real. "weak" findings are shown with their caveat; "unsupported" ones are
 * blocked and never reach the underwriter or the pipeline.
 */
export type SupportVerdict = "supported" | "weak" | "unsupported";

export interface SurveyFinding {
  category: string;
  finding: string;
  severity: FindingSeverity;
  citation: Citation | null;
  /** False when the quote could not be located in the cited source chunk. */
  verified: boolean;
  /** Result of the second guardrail: does the verified quote support this claim? */
  support: SupportVerdict;
  /** Plain-English reasons the support was graded below "supported". */
  supportNotes: string[];
}

export interface SurveyCategory {
  id: string;
  label: string;
  /** Lower-cased keywords used to route chunks to this category (deterministic). */
  keywords: string[];
  /** Extraction guidance handed to the model for this category. */
  guidance: string;
}

export interface SurveyAnalysis {
  documentHash: string;
  fileName: string;
  pageCount: number;
  chunkCount: number;
  /** True when the PDF carried too little extractable text and the vision path was used. */
  scanned: boolean;
  findings: SurveyFinding[];
  /** Findings the model produced that failed citation verification and were blocked. */
  blockedCount: number;
  /**
   * Findings whose quote was real but did not support the claim — blocked by
   * the support check. Counted apart from `blockedCount` because it is a
   * different failure: not a fabricated citation, an unfounded inference.
   */
  unsupportedCount: number;
  /** Findings shown but flagged as only partly supported by their quote. */
  weakCount: number;
  /** True when the support check could not run (e.g. provider quota exhausted). */
  supportCheckSkipped: boolean;
  categoriesWithNoContent: string[];
  totalTokens: number;
  processingTimeMs: number;
}
