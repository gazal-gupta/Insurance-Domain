import type { Finding, FindingSeverity, FindingType } from "../binders/types";
import type { NormalisedRow } from "./mapping";

// Building a finding, with the citation attached at construction time.
//
// The database refuses a cell-scoped finding without coordinates and a breach
// without a binder term. These builders make the correct thing the easy thing,
// so that constraint is a backstop rather than something code trips over daily.

let counter = 0;
function nextId(prefix: string): string {
  counter += 1;
  return `${prefix}-${String(counter).padStart(5, "0")}`;
}

/** Resets the id sequence. Called at the start of a pipeline run so ids are stable per file. */
export function resetFindingIds(): void {
  counter = 0;
}

export interface CellFindingArgs {
  type: FindingType;
  severity: FindingSeverity;
  message: string;
  ruleId: string;
  sheet: string;
  row: NormalisedRow;
  /** CRS field the finding is about. Its column and raw value become the citation. */
  fieldId: string;
  binderTermId?: string;
}

/**
 * A finding about one cell. The raw value is taken from the normalised row, not
 * passed in, so a caller cannot cite a value the cell never held.
 */
export function cellFinding(args: CellFindingArgs): Finding {
  const v = args.row.values[args.fieldId];
  return {
    id: nextId("F"),
    type: args.type,
    severity: args.severity,
    scope: "cell",
    message: args.message,
    cell: {
      sheet: args.sheet,
      row: args.row.sourceRow,
      column: v?.column ?? "?",
      raw_value: v?.raw ?? "",
    },
    binder_term_id: args.binderTermId ?? null,
    rule_id: args.ruleId,
    support: "verified",
    support_reason: null,
  };
}

/** A finding about a row as a whole — a duplicate reference, a failed cross-field sum. */
export function rowFinding(args: {
  type: FindingType;
  severity: FindingSeverity;
  message: string;
  ruleId: string;
  sheet: string;
  row: NormalisedRow;
  /** Optional anchor field, so the UI can still highlight where to look. */
  fieldId?: string;
  binderTermId?: string;
}): Finding {
  const v = args.fieldId ? args.row.values[args.fieldId] : undefined;
  return {
    id: nextId("F"),
    type: args.type,
    severity: args.severity,
    scope: "row",
    message: args.message,
    cell: v
      ? { sheet: args.sheet, row: args.row.sourceRow, column: v.column, raw_value: v.raw }
      : { sheet: args.sheet, row: args.row.sourceRow, column: "-", raw_value: "" },
    binder_term_id: args.binderTermId ?? null,
    rule_id: args.ruleId,
    support: "verified",
    support_reason: null,
  };
}

/** A finding about the file: a missing mandatory column, a late submission, an aggregate breach. */
export function fileFinding(args: {
  type: FindingType;
  severity: FindingSeverity;
  message: string;
  ruleId: string;
  binderTermId?: string;
}): Finding {
  return {
    id: nextId("F"),
    type: args.type,
    severity: args.severity,
    scope: "file",
    message: args.message,
    cell: null,
    binder_term_id: args.binderTermId ?? null,
    rule_id: args.ruleId,
    support: "verified",
    support_reason: null,
  };
}

/** Formats an amount the way the finding text should read it. */
export function money(n: number, currency = "GBP"): string {
  return `${currency} ${n.toLocaleString("en-GB", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function countBySeverity(findings: Finding[]): Record<FindingSeverity, number> {
  return findings.reduce(
    (acc, f) => {
      acc[f.severity] += 1;
      return acc;
    },
    { critical: 0, major: 0, minor: 0, info: 0 } as Record<FindingSeverity, number>
  );
}
