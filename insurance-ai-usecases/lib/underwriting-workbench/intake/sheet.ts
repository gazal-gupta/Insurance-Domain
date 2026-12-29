// Reading spreadsheets into rows a parser can work with.
//
// Broker spreadsheets are not clean. A loss run typically has the carrier's
// name in A1, a blank row, a merged title, then the real header — so taking
// row 0 as the header, which is what every naive reader does, produces a table
// whose columns are all named "__EMPTY_3". Header detection is therefore the
// whole job, and it is done by scoring candidate rows rather than assuming.

import type { WorkBook } from "xlsx";

export interface SheetTable {
  sheetName: string;
  /** Header labels as they appear in the sheet, trimmed. */
  headers: string[];
  /** One record per data row, keyed by header label. */
  rows: Record<string, unknown>[];
  /** Index of the row used as the header, for diagnostics. */
  headerRowIndex: number;
}

/** How many rows from the top to consider as a possible header. */
const MAX_HEADER_SEARCH_ROWS = 15;

async function loadWorkbook(buffer: Buffer): Promise<WorkBook> {
  const XLSX = await import("xlsx");
  // cellDates so date cells arrive as Date objects rather than Excel serials,
  // which would otherwise be parsed as meaningless five-digit numbers.
  return XLSX.read(buffer, { type: "buffer", cellDates: true });
}

function cellToString(v: unknown): string {
  if (v == null) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return String(v).trim();
}

/**
 * Scores a row on how much it looks like a header: mostly non-empty, mostly
 * text rather than numbers, no duplicates, and reasonably short labels. A data
 * row scores badly because it is full of numbers and dates.
 */
function headerScore(row: unknown[]): number {
  const cells = row.map(cellToString);
  const filled = cells.filter((c) => c.length > 0);
  if (filled.length < 2) return 0;

  const numeric = filled.filter((c) => /^-?[\d,.$£€\s]+$/.test(c)).length;
  const dateLike = filled.filter((c) => /^\d{1,4}[-/]\d{1,2}[-/]\d{1,4}$/.test(c)).length;
  const longLabels = filled.filter((c) => c.length > 40).length;
  const unique = new Set(filled.map((c) => c.toLowerCase())).size;

  let score = filled.length * 2;
  score -= numeric * 3; // headers are rarely numbers
  score -= dateLike * 4; // a row of dates is data
  score -= longLabels * 2; // long strings are prose, not labels
  score -= (filled.length - unique) * 3; // duplicate labels are suspicious
  return score;
}

/**
 * Reads every sheet in a workbook into a table with a detected header row.
 * Sheets with no plausible header are returned with an empty row set rather
 * than dropped, so nothing disappears without being reported.
 */
export async function readWorkbook(buffer: Buffer): Promise<SheetTable[]> {
  const XLSX = await import("xlsx");
  const wb = await loadWorkbook(buffer);
  const tables: SheetTable[] = [];

  for (const sheetName of wb.SheetNames) {
    const sheet = wb.Sheets[sheetName];
    if (!sheet) continue;

    // header:1 gives raw positional arrays, which is what header detection needs.
    const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      blankrows: false,
      defval: null,
    });
    if (matrix.length === 0) {
      tables.push({ sheetName, headers: [], rows: [], headerRowIndex: -1 });
      continue;
    }

    let bestIndex = 0;
    let bestScore = -Infinity;
    for (let i = 0; i < Math.min(MAX_HEADER_SEARCH_ROWS, matrix.length); i++) {
      const score = headerScore(matrix[i] ?? []);
      if (score > bestScore) {
        bestScore = score;
        bestIndex = i;
      }
    }

    if (bestScore <= 0) {
      tables.push({ sheetName, headers: [], rows: [], headerRowIndex: -1 });
      continue;
    }

    const headerRow = (matrix[bestIndex] ?? []).map(cellToString);
    // Unlabelled columns still need a stable key so their data is reachable.
    const headers = headerRow.map((h, i) => (h.length > 0 ? h : `column_${i + 1}`));

    const rows: Record<string, unknown>[] = [];
    for (let r = bestIndex + 1; r < matrix.length; r++) {
      const raw = matrix[r] ?? [];
      if (raw.every((c) => cellToString(c).length === 0)) continue;
      const record: Record<string, unknown> = {};
      headers.forEach((h, c) => {
        record[h] = raw[c] ?? null;
      });
      rows.push(record);
    }

    tables.push({ sheetName, headers, rows, headerRowIndex: bestIndex });
  }

  return tables;
}

/** CSV goes through the same path, so header detection behaves identically. */
export async function readCsv(buffer: Buffer): Promise<SheetTable[]> {
  const XLSX = await import("xlsx");
  const wb = XLSX.read(buffer.toString("utf8"), { type: "string", raw: false });
  const tables: SheetTable[] = [];
  for (const sheetName of wb.SheetNames) {
    const buf = XLSX.write({ SheetNames: [sheetName], Sheets: { [sheetName]: wb.Sheets[sheetName] } }, {
      type: "buffer",
      bookType: "xlsx",
    });
    tables.push(...(await readWorkbook(buf as Buffer)));
  }
  return tables;
}

export function isSpreadsheet(fileName: string, mimeType?: string): boolean {
  const lower = fileName.toLowerCase();
  return (
    lower.endsWith(".xlsx") ||
    lower.endsWith(".xlsm") ||
    lower.endsWith(".xls") ||
    lower.endsWith(".csv") ||
    mimeType === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    mimeType === "application/vnd.ms-excel" ||
    mimeType === "text/csv"
  );
}

export async function readSpreadsheet(buffer: Buffer, fileName: string): Promise<SheetTable[]> {
  return fileName.toLowerCase().endsWith(".csv") ? readCsv(buffer) : readWorkbook(buffer);
}

// ---------------------------------------------------------------------------
// Shared cell coercion
// ---------------------------------------------------------------------------

/**
 * Money as written by brokers: "1,250,000", "£1.25m", "(4,500)" for a credit,
 * "-", "n/a". Returns null rather than 0 for absent values — a missing reserve
 * and a zero reserve mean different things to an underwriter.
 */
/**
 * Every sheet as a raw grid of strings, with no header detection at all.
 *
 * readWorkbook is the right reader for a table of records. It is the wrong one
 * for a summary sheet, which is a column of labels beside a column of values:
 * header scoring picks whichever row looks most like a header and discards the
 * rest, taking the declared totals with it. Reconciliation needs those figures,
 * so it reads the cells as they are laid out.
 */
export async function readSheetGrids(buffer: Buffer): Promise<{ sheetName: string; grid: string[][] }[]> {
  const XLSX = await import("xlsx");
  const wb = await loadWorkbook(buffer);
  return wb.SheetNames.map((sheetName) => {
    const raw = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[sheetName], {
      header: 1,
      blankrows: true,
      defval: "",
    });
    return { sheetName, grid: raw.map((row) => (row ?? []).map((cell) => cellToString(cell))) };
  });
}

export function parseMoney(v: unknown): number | null {
  if (v == null) return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;

  let s = String(v).trim().toLowerCase();
  if (s === "" || s === "-" || s === "n/a" || s === "na" || s === "nil" || s === "tbc") return null;

  const negated = /^\(.*\)$/.test(s);
  s = s.replace(/[()]/g, "");

  let multiplier = 1;
  if (/\d\s*m(illion)?$/.test(s)) multiplier = 1_000_000;
  else if (/\d\s*k$/.test(s)) multiplier = 1_000;
  else if (/\d\s*bn?$/.test(s)) multiplier = 1_000_000_000;

  s = s.replace(/[£$€,\s]/g, "").replace(/(m(illion)?|k|bn?)$/, "");
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return (negated ? -n : n) * multiplier;
}

/** Returns an ISO date string, or null. Handles Excel dates and common formats. */
export function parseDate(v: unknown): string | null {
  if (v == null) return null;
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v.toISOString().slice(0, 10);

  const s = String(v).trim();
  if (!s) return null;

  // Prefer explicit day-first parsing: "05/03/2024" is 5 March in every market
  // this workbench targets, and Date.parse would read it as 3 May.
  const dmy = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/);
  if (dmy) {
    const [, d, m, y] = dmy;
    const year = y.length === 2 ? 2000 + Number(y) : Number(y);
    const dt = new Date(Date.UTC(year, Number(m) - 1, Number(d)));
    return Number.isNaN(dt.getTime()) ? null : dt.toISOString().slice(0, 10);
  }

  const parsed = new Date(s);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString().slice(0, 10);
}

export function parseInteger(v: unknown): number | null {
  const n = parseMoney(v);
  return n == null ? null : Math.round(n);
}

/** Tri-state: yes / no / not stated. "Unknown" must not collapse to "no". */
export function parseYesNo(v: unknown): boolean | null {
  if (v == null) return null;
  if (typeof v === "boolean") return v;
  const s = String(v).trim().toLowerCase();
  if (!s) return null;
  if (["y", "yes", "true", "1", "sprinklered", "fully", "full"].includes(s)) return true;
  if (["n", "no", "false", "0", "none", "unsprinklered", "not sprinklered"].includes(s)) return false;

  // A qualified answer is still an answer. UK schedules rarely say a bare
  // "Yes" against sprinklers — they say "Yes — LPC rules, LPS 1048
  // certificated", because the standard is the point. Read only as an exact
  // match, every one of those became "status unknown", the protection score
  // lost its anchor, and the price moved back onto the model's opinion. A
  // negation anywhere in the text is respected first, so "Yes, but not to LPC
  // rules" is never read as a clean yes.
  if (/\bnot\b|\bno\b|\bnil\b|\bnone\b/.test(s)) {
    return /^\s*(y|yes|true)\b/.test(s) ? null : false;
  }
  if (/^\s*(y|yes|true)\b/.test(s)) return true;
  return null;
}
