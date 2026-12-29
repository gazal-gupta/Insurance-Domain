import type { BordereauType, FileProfile } from "../binders/types";
import {
  detectBasis,
  detectHeaderRow,
  pickDataSheet,
  readSheet,
  readWorkbook,
  type SheetGrid,
} from "../ingest/workbook";
import { candidatesForHeader } from "../crs/dictionary";

// Agent 2 — File Profiler. Deterministic.
//
// Structure detection has one right answer and it is checkable: where the sheet
// is, where the header row is, which columns are hidden, and — the one that
// actually matters — whether the file restates totals or reports movements.

export interface ProfileResult {
  profile: FileProfile;
  grid: SheetGrid;
  headers: Record<string, string>;
  basisEvidence: string[];
}

/**
 * Detects the bordereau type from the headers rather than the filename.
 *
 * Filenames lie: coverholders reuse last month's name, and "BDX" tells you
 * nothing. Claim-only fields are the signal, and their absence is not proof of
 * a risk bordereau — hence the explicit fallthrough rather than a default.
 */
function detectType(headers: Record<string, string>): BordereauType {
  const ids = new Set(Object.values(headers).flatMap((h) => candidatesForHeader(h)));
  const claimFields = ["CR0104", "CR0105", "CR0119", "CR0126", "CR0130"];
  if (claimFields.some((f) => ids.has(f))) return "claims";
  // A premium-paid bordereau reports settlement; a risk bordereau reports what
  // was written. Net-to-London is the clearest premium-paid marker.
  if (ids.has("CR0065") || ids.has("CR0059")) return "premium";
  return "risk";
}

export function profileWorkbook(data: Uint8Array, sheetHint?: string): ProfileResult {
  const wb = readWorkbook(data);
  const sheetName = sheetHint && wb.SheetNames.includes(sheetHint) ? sheetHint : pickDataSheet(wb);
  // The workbook is not used again after this, so its rows are released as the
  // grid is built rather than held alongside it.
  const grid = readSheet(wb, sheetName, { consume: true });

  const detection = detectHeaderRow(grid, (t) => candidatesForHeader(t).length > 0);
  const basis = detectBasis(detection.headers);
  const detectedType = detectType(detection.headers);

  // Currencies present, read from the values rather than assumed from the
  // programme: a UK binder can still carry a euro risk, and finding out at the
  // aggregation step is too late.
  const currencies = new Set<string>();
  for (const [column, header] of Object.entries(detection.headers)) {
    if (!candidatesForHeader(header).some((id) => ["CR0020", "CR0051", "CR0109", "CR0110"].includes(id))) continue;
    const position = grid.columns.indexOf(column);
    if (position < 0) continue;
    for (const row of grid.rows) {
      if (row.rowNumber < detection.dataStartRow) continue;
      const v = (row.cells[position]?.text ?? "").trim().toUpperCase();
      if (/^[A-Z]{3}$/.test(v)) currencies.add(v);
    }
  }

  const dataRows = grid.rows.filter(
    (r) => r.rowNumber >= detection.dataStartRow && r.cells.some((c) => String(c.text).trim() !== "")
  );

  const warnings = [...detection.warnings];
  if (detectedType === "claims" && basis.basis === "unknown") {
    // The one warning that stops a pipeline rather than decorating it.
    warnings.push(
      "Claims bordereau with no cumulative or movement marker in any header — the basis cannot be inferred, " +
        "and summing or de-duplicating this file without it would be wrong either way."
    );
  }
  if (currencies.size > 1) {
    warnings.push(`More than one currency present (${Array.from(currencies).join(", ")})`);
  }

  const profile: FileProfile = {
    sheet: sheetName,
    headerRowIndex: detection.headerRow,
    dataStartRowIndex: detection.dataStartRow,
    rowCount: dataRows.length,
    basis: basis.basis,
    detectedType,
    currencies: Array.from(currencies).sort(),
    hasMergedHeaderCells: detection.twoRowHeader || grid.merges.length > 0,
    hiddenColumns: grid.hiddenColumns,
    warnings,
  };

  return { profile, grid, headers: detection.headers, basisEvidence: basis.evidence };
}
