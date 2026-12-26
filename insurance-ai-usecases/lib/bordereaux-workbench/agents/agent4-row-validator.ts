import type { CrsContext } from "../crs/dictionary";
import { getField, mandatoryFields } from "../crs/dictionary";
import type { Finding } from "../binders/types";
import { cellFinding, fileFinding, money, rowFinding } from "./findings";
import type { MappingResult, NormalisedRow, NormalisedTable } from "./mapping";
import { numberOf, textOf } from "./mapping";

// Agent 4 — Row Validator. Deterministic.
//
// Validation against a published standard. A model that "mostly" applies a
// format rule produces a file that "mostly" passes DDM, which is the same as
// failing — so every rule here is code, and every failure cites the cell.

/** Tolerance on the premium identity, in currency units. Rounding, not error. */
const ARITHMETIC_TOLERANCE = 0.02;

export interface RowValidationResult {
  findings: Finding[];
  validRowCount: number;
  failedRowPct: number;
  /** Mandatory CRS fields the file has no column for at all. */
  missingMandatoryFields: string[];
  /**
   * Mandatory fields a column probably IS present for, but which the
   * deterministic mapper deliberately left for Agent 3 to settle.
   *
   * These are not defects and must never become findings: the file may be
   * perfectly compliant and simply carry a header the alias index cannot
   * disambiguate on its own. Reporting them as missing columns would reject a
   * good file for the crime of being mid-pipeline.
   */
  pendingMandatoryFields: string[];
}

export function validateRows(
  table: NormalisedTable,
  mapping: MappingResult,
  context: CrsContext,
  sheet: string,
  extraMandatory: string[] = []
): RowValidationResult {
  const findings: Finding[] = [];
  const mappedIds = new Set(mapping.resolved.map((r) => r.crsFieldId));
  const pendingIds = new Set(mapping.unresolved.flatMap((u) => u.candidates));

  // -- File level: mandatory columns that are simply absent -----------------

  const required = new Set([...mandatoryFields(context).map((f) => f.id), ...extraMandatory]);
  const unmapped = Array.from(required).filter((id) => !mappedIds.has(id));
  const pendingMandatoryFields = unmapped.filter((id) => pendingIds.has(id));
  const missingMandatoryFields = unmapped.filter((id) => !pendingIds.has(id));

  for (const id of missingMandatoryFields) {
    const field = getField(id);
    findings.push(
      fileFinding({
        type: "data_quality",
        severity: "critical",
        ruleId: "DQ-MANDATORY-COLUMN",
        message: `No column maps to ${id} (${field?.label ?? "unknown field"}), which is mandatory for a ${context.replace(/_/g, " ")} bordereau.`,
      })
    );
  }

  // -- Row level -------------------------------------------------------------

  const badRows = new Set<number>();
  const fail = (row: NormalisedRow, f: Finding) => {
    findings.push(f);
    if (f.severity === "critical" || f.severity === "major") badRows.add(row.sourceRow);
  };

  const seenReferences = new Map<string, number>();

  for (const row of table.rows) {
    // Mandatory values missing on a column that does exist.
    for (const id of Array.from(required)) {
      if (!mappedIds.has(id)) continue; // already reported at file level
      const v = row.values[id];
      if (!v || v.value === null || v.value === "") {
        fail(
          row,
          cellFinding({
            type: "data_quality",
            severity: "major",
            ruleId: "DQ-MANDATORY-VALUE",
            message: `${id} (${getField(id)?.label ?? id}) is mandatory but empty.`,
            sheet,
            row,
            fieldId: id,
          })
        );
      }
    }

    // A value that survived mapping but could not be parsed — a number column
    // holding "see attached", a date column holding a comment.
    for (const [id, v] of Object.entries(row.values)) {
      if (v.raw.trim() !== "" && v.value === null) {
        fail(
          row,
          cellFinding({
            type: "data_quality",
            severity: "major",
            ruleId: "DQ-UNPARSEABLE",
            message: `"${v.raw.trim()}" could not be read as a ${getField(id)?.validator?.type ?? "value"} for ${id}.`,
            sheet,
            row,
            fieldId: id,
          })
        );
      }
      if (v.dateAmbiguous) {
        findings.push(
          cellFinding({
            type: "data_quality",
            severity: "minor",
            ruleId: "DQ-DATE-AMBIGUOUS",
            message: `"${v.raw.trim()}" could be read day-first or month-first; the column's other values decided it. Confirm with the coverholder.`,
            sheet,
            row,
            fieldId: id,
          })
        );
      }
    }

    // Inception must precede expiry. Reversed dates are common and they break
    // every downstream period calculation silently.
    const inception = textOf(row, "CR0030");
    const expiry = textOf(row, "CR0031");
    if (inception && expiry && expiry <= inception) {
      fail(
        row,
        rowFinding({
          type: "data_quality",
          severity: "major",
          ruleId: "DQ-DATE-ORDER",
          message: `Risk expiry ${expiry} is not after inception ${inception}.`,
          sheet,
          row,
          fieldId: "CR0031",
        })
      );
    }

    // The premium identity. Gross - commission - tax should reconcile to net;
    // where net is absent, commission is still checkable against its own
    // percentage. A mismatch here is either a mapping error or a real one, and
    // both need saying.
    const gross = numberOf(row, "CR0021");
    const commissionAmt = numberOf(row, "CR0062");
    const commissionPct = numberOf(row, "CR0061");
    const tax = numberOf(row, "CR0064");
    const net = numberOf(row, "CR0065");

    if (gross !== null && commissionPct !== null && commissionAmt !== null) {
      const expected = (gross * commissionPct) / 100;
      if (Math.abs(expected - commissionAmt) > Math.max(ARITHMETIC_TOLERANCE, gross * 0.0001)) {
        fail(
          row,
          rowFinding({
            type: "data_quality",
            severity: "major",
            ruleId: "DQ-COMMISSION-ARITHMETIC",
            message: `Commission ${money(commissionAmt)} is not ${commissionPct}% of gross ${money(gross)} (expected ${money(expected)}).`,
            sheet,
            row,
            fieldId: "CR0062",
          })
        );
      }
    }

    if (gross !== null && net !== null) {
      const expected = gross - (commissionAmt ?? 0) - (tax ?? 0);
      if (Math.abs(expected - net) > Math.max(ARITHMETIC_TOLERANCE, gross * 0.0001)) {
        fail(
          row,
          rowFinding({
            type: "data_quality",
            severity: "major",
            ruleId: "DQ-PREMIUM-ARITHMETIC",
            message: `Net premium ${money(net)} does not reconcile: gross ${money(gross)} less commission ${money(commissionAmt ?? 0)} less tax ${money(tax ?? 0)} is ${money(expected)}.`,
            sheet,
            row,
            fieldId: "CR0065",
          })
        );
      }
    }

    // A negative gross premium is legitimate (a refund or cancellation) but only
    // when the transaction says so. Silence plus a negative is an error.
    const transaction = textOf(row, "CR0022") ?? textOf(row, "CR0056");
    if (gross !== null && gross < 0 && !/cancel|refund|return/i.test(transaction ?? "")) {
      fail(
        row,
        rowFinding({
          type: "data_quality",
          severity: "major",
          ruleId: "DQ-NEGATIVE-PREMIUM",
          message: `Negative gross premium ${money(gross)} on a "${transaction ?? "unstated"}" transaction. A negative premium needs a cancellation or refund transaction type.`,
          sheet,
          row,
          fieldId: "CR0021",
        })
      );
    }

    // Duplicate certificate references. On an incremental risk bordereau the
    // same reference twice in one file is a duplicate; on a cumulative file it
    // would be normal, which is why the caller passes the basis-aware context.
    const ref = textOf(row, "CR0029");
    if (ref) {
      const first = seenReferences.get(ref);
      if (first !== undefined) {
        fail(
          row,
          rowFinding({
            type: "data_quality",
            severity: "major",
            ruleId: "DQ-DUPLICATE-REFERENCE",
            message: `Certificate reference ${ref} already appears at row ${first} of this file.`,
            sheet,
            row,
            fieldId: "CR0029",
          })
        );
      } else {
        seenReferences.set(ref, row.sourceRow);
      }
    }
  }

  const total = table.rows.length;
  const failed = badRows.size;
  return {
    findings,
    validRowCount: total - failed,
    failedRowPct: total === 0 ? 0 : Math.round((failed / total) * 1000) / 10,
    missingMandatoryFields,
    pendingMandatoryFields,
  };
}
