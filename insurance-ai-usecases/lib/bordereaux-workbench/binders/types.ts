import { z } from "zod";

// UC5 contract types. Written in Phase 1 alongside docs/UC5-bordereaux-spec.md,
// before any agent code, so the shape of a finding — and in particular the fact
// that a finding cannot exist without a source cell — is fixed by the type
// system rather than by convention.
//
// Types only. No logic lives in this file.

// ---------------------------------------------------------------------------
// Source coordinates — the UC5 form of a citation
// ---------------------------------------------------------------------------

/**
 * Where a value came from in the uploaded workbook. UC4 cites a page and a
 * verbatim quote; a bordereau has no prose, so the equivalent is a cell
 * coordinate plus the raw value as it appeared *before* normalisation.
 *
 * `raw_value` is deliberately the pre-parse string ("£1,200.00", "45,231",
 * "(500)"), not the parsed number. Verification re-reads the cell and compares
 * against this, so it catches a normalisation bug as well as a fabrication.
 */
export interface CellRef {
  sheet: string;
  /** 1-based, as the user sees it in Excel — not the 0-based array index. */
  row: number;
  /** Source column letter/header as it appeared in the file, not the CRS field name. */
  column: string;
  raw_value: string;
}

// ---------------------------------------------------------------------------
// CRS v5.2 field dictionary
// ---------------------------------------------------------------------------

export type CrsFieldType =
  | "string"
  | "number"
  | "currency_amount"
  | "date"
  | "boolean"
  | "enum"
  | "code"; // UMR, risk code, class code — validated against a pattern or list

export type BordereauType = "risk" | "premium" | "claims" | "technical_account";

/**
 * One field of the Lloyd's Coverholder Reporting Standards v5.2 core dataset.
 * Loaded from data/bordereaux-workbench/ — never hand-written into agent code,
 * so the standard stays a data file that can be diffed when it finally moves.
 */
export interface CrsField {
  id: string;
  label: string;
  type: CrsFieldType;
  bordereauTypes: BordereauType[];
  /** Mandatory for these classes of business; empty means mandatory for all. */
  mandatoryForClasses: string[];
  /** Regex for code/pattern fields (UMR, postcode, ISO currency, ISO country). */
  pattern?: string;
  /** Permitted values for enum fields. */
  allowedValues?: string[];
  /** Header strings actually seen in the wild for this field, used to score a proposed mapping. */
  knownAliases: string[];
  notes?: string;
}

/**
 * A proposed mapping from a source column to a CRS field.
 *
 * `confidence` is the model's, and is advisory only: the mapping is accepted or
 * rejected by running the target field's validator over `sampleValues`.
 * Confidence never overrides the validator (spec §3.1, prompts/README.md).
 */
export const columnMappingSchema = z.object({
  source_column: z.string(),
  source_header: z.string(),
  crs_field_id: z.string().nullable(),
  confidence: z.number().min(0).max(100),
  rationale: z.string(),
  sample_values: z.array(z.string()),
});
export type ColumnMapping = z.infer<typeof columnMappingSchema>;

export type MappingVerdict = "accepted" | "rejected_by_validator" | "needs_human" | "confirmed_by_human";

// ---------------------------------------------------------------------------
// Binder terms — ground truth for every breach
// ---------------------------------------------------------------------------

export type BinderTermKind =
  | "limit"
  | "sum_insured_max"
  | "deductible_min"
  | "territory"
  | "class_of_business"
  | "excluded_trade"
  | "period"
  | "epi"
  | "gpil"
  | "aggregate_cap"
  | "commission"
  | "reporting_deadline";

/**
 * One term extracted from the binding authority agreement, with the clause text
 * it came from. `verified` is set by code that located the quote in the source
 * document — an unverified term is blocked, never shown with a caveat, because
 * a fabricated limit produces fabricated breaches against a real coverholder.
 */
export interface BinderTerm {
  id: string;
  kind: BinderTermKind;
  /**
   * Machine-readable value: a number, an ISO code, a list of them, or a period
   * as `{ from, to }`. Shape depends on `kind`.
   */
  value: string | number | string[] | { from: string; to: string };
  /**
   * The numeric form, denormalised for the kinds that are compared against a
   * figure. Present so a limit check is arithmetic rather than a cast.
   */
  value_number?: number;
  currency?: string;
  clause_ref: string;
  clause_quote: string;
  verified: boolean;
  page: number | null;
}

// ---------------------------------------------------------------------------
// Findings
// ---------------------------------------------------------------------------

export type FindingSeverity = "critical" | "major" | "minor" | "info";

export type FindingType =
  | "mapping"
  | "data_quality"
  | "binder_breach"
  | "accumulation"
  | "sanctions"
  | "tax"
  | "reconciliation"
  | "timeliness"
  | "outcome";

/** Guardrail outcome, following the method's blocked / weak / clean split. */
export type FindingSupport = "verified" | "weak" | "blocked";

/**
 * Every finding names the cell it came from. A finding with no `cell` is a
 * file-level finding (late submission, missing mandatory column) and must say so
 * via `scope`, rather than pointing at an arbitrary row.
 */
export interface Finding {
  id: string;
  type: FindingType;
  severity: FindingSeverity;
  scope: "cell" | "row" | "file" | "programme";
  message: string;
  cell: CellRef | null;
  /** Which binder term was breached, for type === "binder_breach". */
  binder_term_id: string | null;
  /** Which rule produced this, so the UI can expand it to the rule's own wording. */
  rule_id: string | null;
  support: FindingSupport;
  /** Set when support is "weak" — the specific reason, shown to the reader. */
  support_reason: string | null;
}

// ---------------------------------------------------------------------------
// File profile
// ---------------------------------------------------------------------------

/**
 * `basis` is the trap that makes or breaks a claims bordereau. Cumulative files
 * restate paid-to-date every month; summing them double-counts, and duplicate
 * detection flags the whole file because a risk reference legitimately recurs.
 * Detected in Agent 2 and branched on everywhere downstream. See spec §9.
 */
export type BordereauBasis = "cumulative" | "incremental" | "unknown";

export interface FileProfile {
  sheet: string;
  headerRowIndex: number;
  dataStartRowIndex: number;
  rowCount: number;
  basis: BordereauBasis;
  detectedType: BordereauType;
  currencies: string[];
  hasMergedHeaderCells: boolean;
  hiddenColumns: string[];
  warnings: string[];
}

// ---------------------------------------------------------------------------
// The acceptance decision — made in code, mid-pipeline (spec §5)
// ---------------------------------------------------------------------------

export type FileDecision =
  | "Rejected — cannot process"
  | "Rejected — returned to coverholder"
  | "Accepted with exceptions — escalate"
  | "Accepted with queries"
  | "Accepted clean";

// ---------------------------------------------------------------------------
// Binder programme configuration
// ---------------------------------------------------------------------------

export interface DemoFile {
  id: string;
  label: string;
  /** What this file is meant to demonstrate, e.g. "3 territory breaches, 1 aggregate overrun". */
  expectation: string;
  path: string;
}

/**
 * Everything a binder programme needs to plug into the generic pipeline. Adding
 * a programme means writing one of these, not touching agent code — the UC3/UC4
 * config-driven pattern.
 */
export interface BinderConfig {
  id: string;
  label: string;
  shortLabel: string;
  accentColor: string;
  /** false = config stub with illustrative terms only. Surfaced on screen, not just here. */
  isFullyWired: boolean;

  classOfBusiness: string;
  /** Which CRS fields this class must report, beyond the universal core set. */
  additionalMandatoryFields: string[];
  /** Bordereau types this programme submits. */
  bordereauTypes: BordereauType[];

  /** Agent 1 — the binding authority agreement this programme's rows are checked against. */
  binderDocumentPath: string;
  /** Extraction guidance specific to how this class words its schedule. */
  binderPromptGuidance: string;

  /** Agent 3 — header vocabulary this class actually uses, to score proposed mappings. */
  expectedColumnVocabulary: Record<string, string[]>;

  /** Agent 6 — how exposure is accumulated for this class (postcode, CRESTA, vehicle, voyage). */
  accumulationBasis: "postcode" | "cresta" | "none";

  /** Agent 7 — territories in scope, for the premium-tax rate check. */
  territories: string[];

  demoFiles: DemoFile[];
}
