import {
  candidatesWithSpecificity,
  checkValue,
  getField,
  parseAmount,
  type CrsContext,
} from "../crs/dictionary";
import { columnPositions, parseCellDate, resolveColumnDates, type Cell, type SheetGrid } from "../ingest/workbook";

// Deterministic column mapping, and the normalisation that follows it.
//
// The spec says the column mapper is the one genuinely AI-shaped step, and it
// is — but only for the headers the alias index cannot settle. Most real
// headers resolve to exactly one field whose validator the sample values pass,
// and spending a model call on "Certificate Reference" would be spending quota
// to reproduce a lookup.
//
// So this runs first and hands Agent 3 only what it could not resolve:
// ambiguous headers, and headers with no candidate at all. That keeps the model
// on the part that needs judgement and keeps the rest reproducible.

export interface ResolvedColumn {
  column: string;
  header: string;
  crsFieldId: string;
  /** How it was settled, so the mapping-review screen can show its reasoning. */
  basis: "unique_alias" | "validator_disambiguated";
  sampleValues: string[];
}

export interface UnresolvedColumn {
  column: string;
  header: string;
  candidates: string[];
  sampleValues: string[];
  reason: "ambiguous" | "no_candidate" | "all_candidates_rejected";
  /** Per-candidate validator failures, so Agent 3 is told what code already ruled out. */
  rejections: Record<string, string>;
}

export interface MappingResult {
  resolved: ResolvedColumn[];
  unresolved: UnresolvedColumn[];
}

const SAMPLE_SIZE = 5;

function sampleColumn(grid: SheetGrid, column: string, dataStartRow: number): string[] {
  const out: string[] = [];
  const position = grid.columns.indexOf(column);
  if (position < 0) return out;
  for (const row of grid.rows) {
    if (row.rowNumber < dataStartRow) continue;
    const cell = row.cells[position];
    const text = (cell?.text ?? "").trim();
    if (text) out.push(text);
    if (out.length >= SAMPLE_SIZE) break;
  }
  return out;
}

/**
 * Resolves what code can resolve. Nothing here consults a model.
 *
 * A candidate is kept only if the sample values pass that field's validator.
 * That is what disambiguates "Original Currency" between the premium and claims
 * fields when the context narrows it, and what rejects a confident-looking
 * alias match whose values are the wrong shape entirely.
 */
export function mapColumns(
  grid: SheetGrid,
  headers: Record<string, string>,
  dataStartRow: number,
  /**
   * The contexts this file's fields may belong to. A combined risk-and-premium
   * bordereau — which is what most binders actually require — spans three, so
   * narrowing to one drops legitimate fields and leaves genuine ambiguities
   * unresolved.
   */
  contexts: CrsContext | CrsContext[]
): MappingResult {
  const resolved: ResolvedColumn[] = [];
  const unresolved: UnresolvedColumn[] = [];
  const contextList = Array.isArray(contexts) ? contexts : [contexts];

  for (const [column, header] of Object.entries(headers)) {
    const samples = sampleColumn(grid, column, dataStartRow);
    const specificity = candidatesWithSpecificity(header);
    const candidates = Array.from(specificity.keys());

    if (candidates.length === 0) {
      unresolved.push({ column, header, candidates: [], sampleValues: samples, reason: "no_candidate", rejections: {} });
      continue;
    }

    // Narrow by bordereau context first: a claims-only field cannot be the
    // answer on a risk bordereau, and vice versa.
    const inContext = candidates.filter((id) =>
      contextList.some((c) => getField(id)?.contexts[c])
    );
    const pool = inContext.length > 0 ? inContext : candidates;

    const rejections: Record<string, string> = {};
    let survivors = pool.filter((id) => {
      const field = getField(id);
      if (!field) return false;
      for (const s of samples) {
        const res = checkValue(field, s);
        if (!res.ok) {
          rejections[id] = res.reason!;
          return false;
        }
      }
      return true;
    });

    // Specificity tiebreak. A string-typed field accepts every sample value, so
    // it can never be eliminated by the validator — without this, a one-word
    // alias like "insured" survives against "total sum insured" indefinitely.
    if (survivors.length > 1) {
      const best = Math.max(...survivors.map((id) => specificity.get(id) ?? 0));
      const sharper = survivors.filter((id) => (specificity.get(id) ?? 0) === best);
      if (sharper.length < survivors.length) {
        for (const id of survivors) {
          if (!sharper.includes(id)) {
            rejections[id] = `matched on a ${specificity.get(id)}-word alias where another field matched on ${best}`;
          }
        }
        survivors = sharper;
      }
    }

    if (survivors.length === 1) {
      resolved.push({
        column,
        header,
        crsFieldId: survivors[0],
        basis: pool.length === 1 ? "unique_alias" : "validator_disambiguated",
        sampleValues: samples,
      });
    } else if (survivors.length === 0) {
      unresolved.push({
        column,
        header,
        candidates: pool,
        sampleValues: samples,
        reason: "all_candidates_rejected",
        rejections,
      });
    } else {
      // Genuinely ambiguous — every survivor accepts these values. This is the
      // case Agent 3 exists for, and guessing here would be the bug the whole
      // design is built to avoid.
      unresolved.push({ column, header, candidates: survivors, sampleValues: samples, reason: "ambiguous", rejections });
    }
  }

  return { resolved, unresolved };
}

// ---------------------------------------------------------------------------
// Normalisation
// ---------------------------------------------------------------------------

export interface NormalisedValue {
  /** Parsed: number for amounts, ISO string for dates, trimmed string otherwise. */
  value: string | number | null;
  /** Exactly what the cell displayed. This is what a finding cites. */
  raw: string;
  column: string;
  /** Set when a date could be read either way round. */
  dateAmbiguous?: boolean;
}

export interface NormalisedRow {
  sourceRow: number;
  /** Keyed by CRS field id. */
  values: Record<string, NormalisedValue>;
}

export interface NormalisedTable {
  rows: NormalisedRow[];
  /** Field id -> source column, for building citations. */
  columnOf: Record<string, string>;
  dateBasis: Record<string, string>;
}

export function normaliseRows(
  grid: SheetGrid,
  mapping: MappingResult,
  dataStartRow: number
): NormalisedTable {
  const columnOf: Record<string, string> = {};
  for (const r of mapping.resolved) columnOf[r.crsFieldId] = r.column;

  // Resolved once per column rather than once per cell: where each mapped
  // column sits in a row, and what type its field is. The loop below runs
  // rows × columns times — a million iterations on a 50,000-row file.
  const positions = columnPositions(grid);
  const resolvedPositions = mapping.resolved.map((r) => positions.get(r.column) ?? -1);
  const resolvedTypes = mapping.resolved.map((r) => getField(r.crsFieldId)?.validator?.type);

  // Date format is decided once per column, from the whole column, before any
  // row is read. Deciding per cell lets one column hold two interpretations,
  // which is worse than being wrong consistently.
  const dateFields = mapping.resolved.filter((r) => getField(r.crsFieldId)?.validator?.type === "date");
  const dayFirstByColumn: Record<string, boolean> = {};
  const dateBasis: Record<string, string> = {};
  for (const f of dateFields) {
    const cells = grid.rows
      .filter((r) => r.rowNumber >= dataStartRow)
      .map((r) => r.cells[positions.get(f.column) ?? -1])
      .filter((c): c is Cell => !!c);
    const decision = resolveColumnDates(cells);
    dayFirstByColumn[f.column] = decision.dayFirst;
    dateBasis[f.column] = decision.decidedBy;
  }

  const rows: NormalisedRow[] = [];
  for (const row of grid.rows) {
    if (row.rowNumber < dataStartRow) continue;
    // A row with nothing in it is the end of the data, not a row of failures.
    if (row.cells.every((c) => String(c.text).trim() === "")) continue;

    const values: Record<string, NormalisedValue> = {};
    for (let ri = 0; ri < mapping.resolved.length; ri++) {
      const r = mapping.resolved[ri];
      const cell = row.cells[resolvedPositions[ri]];
      const raw = (cell?.text ?? "").toString();
      const type = resolvedTypes[ri];

      let value: string | number | null = null;
      let dateAmbiguous: boolean | undefined;

      if (raw.trim() === "") {
        value = null;
      } else if (type === "currency_amount" || type === "number") {
        value = parseAmount(raw);
      } else if (type === "date" && cell) {
        const parsed = parseCellDate(cell, dayFirstByColumn[r.column] ?? true);
        value = parsed.iso;
        dateAmbiguous = parsed.ambiguous;
      } else if (type === "code") {
        value = raw.trim().toUpperCase();
      } else {
        value = raw.trim();
      }

      values[r.crsFieldId] = { value, raw, column: r.column, dateAmbiguous };
    }
    rows.push({ sourceRow: row.rowNumber, values });
  }

  return { rows, columnOf, dateBasis };
}

export function valueOf(row: NormalisedRow, fieldId: string): string | number | null {
  return row.values[fieldId]?.value ?? null;
}

export function numberOf(row: NormalisedRow, fieldId: string): number | null {
  const v = row.values[fieldId]?.value;
  return typeof v === "number" ? v : null;
}

export function textOf(row: NormalisedRow, fieldId: string): string | null {
  const v = row.values[fieldId]?.value;
  return typeof v === "string" && v !== "" ? v : null;
}
