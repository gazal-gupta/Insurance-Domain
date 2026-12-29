// Structured submission intake — the shapes a broker's attachments become.
//
// A submission does not arrive as one narrative. It arrives as an ACORD form,
// a loss run, a schedule of values, a survey and a covering email, and the
// numbers that matter live in the spreadsheets. Reading all of it as prose
// throws away the structure that makes it useful: a loss run flattened to text
// can be summarised but not counted.
//
// Everything here is produced by deterministic parsers. Figures are read from
// cells and arithmetic is done in code, for the same reason pricing is:
// a model asked for a total incurred will produce a plausible number.

export type DocumentKind =
  | "loss_run"
  | "sov_schedule"
  | "acord_form"
  | "survey_report"
  | "financial_statement"
  | "narrative"
  // Reference documents: recognised and shown, read as prose, not scored.
  // A London-market slip (LMA MRC): parsed, and drives the follow-lead analysis.
  | "mrc_slip"
  // A marine cargo declaration: the insured's transits and annual sendings.
  | "cargo_declaration"
  | "sprinkler_certificate"
  | "policy_schedule"
  | "draft_slip"
  | "flood_screening"
  | "attachment_index"
  | "unknown";

export interface ClassifiedDocument {
  fileName: string;
  kind: DocumentKind;
  /** 0-100. Below CLASSIFY_REVIEW_THRESHOLD the underwriter is asked to confirm. */
  confidence: number;
  /** Plain-English signals that drove the classification, shown in the UI. */
  reasons: string[];
  /** True when the file is tabular and was read as rows rather than prose. */
  tabular: boolean;
  /**
   * Set when the file had no usable text layer. A scan a vision model
   * transcribed carries `transcribed: true`; one nobody could read carries the
   * reason, and nothing on it has been relied on.
   */
  scan?: {
    pageCount: number;
    transcribed: boolean;
    transcribedBy: string | null;
    pagesTranscribed: number;
    unreadableReason: string | null;
    partialReason: string | null;
  };
}

// ---------------------------------------------------------------------------
// Loss runs
// ---------------------------------------------------------------------------

export interface LossRecord {
  claimRef: string | null;
  dateOfLoss: string | null;
  /** ISO year, derived from dateOfLoss. Null when the date could not be parsed. */
  year: number | null;
  description: string | null;
  cause: string | null;
  status: "open" | "closed" | "unknown";
  paid: number | null;
  reserve: number | null;
  /** Read from an incurred column when present, otherwise paid + reserve. */
  incurred: number | null;
  /** True when incurred was computed rather than read from the sheet. */
  incurredDerived: boolean;
}

export interface LossRunSummary {
  claimCount: number;
  openCount: number;
  closedCount: number;
  totalPaid: number;
  totalReserve: number;
  totalIncurred: number;
  largestLoss: { amount: number; claimRef: string | null; description: string | null } | null;
  /** Distinct years covered, ascending. */
  years: number[];
  /** Claims per year over the period covered. */
  frequencyPerYear: number | null;
  /** Mean incurred per claim. */
  averageSeverity: number | null;
  /** Claims by year, for a movement view. */
  byYear: { year: number; count: number; incurred: number }[];
  /** Rows the parser could not make sense of — surfaced, never silently dropped. */
  unparsedRowCount: number;
}

export interface ParsedLossRun {
  fileName: string;
  records: LossRecord[];
  summary: LossRunSummary;
  /**
   * True when the file states that there were no claims, as opposed to a file
   * whose rows could not be read. Brokers send nil loss runs routinely, and a
   * clean record must not be reported as an unreadable one — the first is the
   * best news an underwriter gets, the second is a question for the broker.
   */
  nilDeclared: boolean;
  /** The line that declared it, so the finding can cite it. */
  nilDeclaration: string | null;
  /** Which sheet column supplied each field, so a mapping error is visible. */
  columnMapping: Record<string, string>;
  warnings: string[];
}

// ---------------------------------------------------------------------------
// Schedules of values
// ---------------------------------------------------------------------------

export interface LocationRecord {
  ref: string | null;
  address: string | null;
  buildingValue: number | null;
  contentsValue: number | null;
  businessInterruption: number | null;
  /** Read from a TIV column when present, otherwise the sum of the components. */
  tiv: number | null;
  tivDerived: boolean;
  construction: string | null;
  occupancy: string | null;
  yearBuilt: number | null;
  storeys: number | null;
  sprinklered: boolean | null;
}

export interface SovSummary {
  locationCount: number;
  totalTiv: number;
  largestLocation: { tiv: number; ref: string | null; address: string | null } | null;
  /** Share of total TIV in the five largest locations — the accumulation question. */
  topFiveConcentrationPct: number | null;
  sprinkleredCount: number;
  unsprinkleredCount: number;
  sprinklerUnknownCount: number;
  oldestYearBuilt: number | null;
  unparsedRowCount: number;
}

export interface ParsedSov {
  fileName: string;
  locations: LocationRecord[];
  summary: SovSummary;
  columnMapping: Record<string, string>;
  warnings: string[];
}

// ---------------------------------------------------------------------------
// ACORD
// ---------------------------------------------------------------------------

export interface AcordExtraction {
  fileName: string;
  /** e.g. "125" (commercial application), "126" (liability), "140" (property). */
  formVariant: string | null;
  fields: Record<string, string>;
  /** Fields the form defines that were found empty — a completeness signal. */
  emptyFields: string[];
  warnings: string[];
}

// ---------------------------------------------------------------------------
// Risk survey / engineering inspection reports
// ---------------------------------------------------------------------------

export type RecommendationStatus = "outstanding" | "in_progress" | "completed" | "unknown";
export type RecommendationPriority = "high" | "medium" | "low" | "unstated";

export interface SurveyRecommendation {
  ref: string;
  text: string;
  status: RecommendationStatus;
  priority: RecommendationPriority;
  /** When it was first raised, where the report says so. */
  raisedOn: string | null;
  /** The line it was read from, so the finding can be shown in the surveyor's words. */
  sourceLine: string;
}

/**
 * Protection features, tri-state throughout. `null` means the report did not
 * say — which is not the same as "absent", and the difference decides whether a
 * mandatory-control rule fires or a question goes back to the broker.
 */
export interface SurveyProtection {
  sprinklered: boolean | null;
  fireAlarm: boolean | null;
  centrallyMonitored: boolean | null;
  securitySystem: boolean | null;
  /** Minutes, as stated. */
  fireBrigadeResponseMinutes: number | null;
  hydrantCoverage: boolean | null;
  sourceLines: string[];
}

export interface ParsedSurveyReport {
  fileName: string;
  /** Location this survey covers, where it names one — surveys are per-site. */
  propertyRef: string | null;
  propertyName: string | null;
  address: string | null;
  inspectionDate: string | null;
  /** Whole months since the inspection, for currency checks. */
  ageMonths: number | null;
  surveyor: string | null;
  occupancy: string | null;
  construction: string | null;
  yearBuilt: number | null;
  protection: SurveyProtection;
  recommendations: SurveyRecommendation[];
  overallGrade: string | null;
  warnings: string[];
}

// ---------------------------------------------------------------------------
// Financial statements
// ---------------------------------------------------------------------------

export interface FinancialFigure {
  value: number;
  /** As written, e.g. "USD 605M" — the figure a broker will quote back. */
  raw: string;
  label: string;
  sourceLine: string;
}

export interface ParsedFinancials {
  fileName: string;
  periodLabel: string | null;
  revenue: FinancialFigure | null;
  ebitda: FinancialFigure | null;
  totalAssets: FinancialFigure | null;
  netDebt: FinancialFigure | null;
  /** Other labelled money figures, kept rather than discarded. */
  otherFigures: FinancialFigure[];
  revenueGrowthPct: number | null;
  warnings: string[];
}

// ---------------------------------------------------------------------------
// The combined result
// ---------------------------------------------------------------------------

export interface SubmissionIntake {
  documents: ClassifiedDocument[];
  lossRuns: ParsedLossRun[];
  schedules: ParsedSov[];
  acordForms: AcordExtraction[];
  surveyReports: ParsedSurveyReport[];
  financials: ParsedFinancials[];
  /** London-market slips (LMA MRC), parsed. Empty for a direct submission. */
  slips: import("./mrc-slip").MrcSlip[];
  /** Marine cargo declarations (transits and sendings), parsed. Empty for any other line. */
  cargoDeclarations: import("./cargo-declaration").CargoDeclaration[];
  /** Text of everything that was prose rather than tabular, concatenated. */
  narrativeText: string;
  /** Documents whose classification was too weak to route automatically. */
  needsReview: ClassifiedDocument[];
  /**
   * Scanned documents nobody could read, with the reason. Kept separately from
   * `needsReview` because the two ask different things of an underwriter:
   * confirm what this is, versus this could not be opened at all.
   */
  unreadable: { fileName: string; reason: string }[];
}

/** Below this, the classifier defers to the underwriter rather than guessing. */
export const CLASSIFY_REVIEW_THRESHOLD = 50;
