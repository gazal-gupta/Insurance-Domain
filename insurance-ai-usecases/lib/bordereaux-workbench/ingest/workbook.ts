import * as XLSX from "xlsx";

// Reads a bordereau workbook into a grid that keeps BOTH the parsed value and
// the string the user saw in the cell.
//
// That pairing is the whole point. UC5's citation is a cell coordinate plus the
// value as displayed, so `raw` has to survive ingestion untouched — otherwise a
// finding cites a number the coverholder never typed, and the verification step
// checks our own normalisation against itself.
//
// Dates are deliberately NOT converted through JavaScript's Date constructor
// here. SheetJS's cellDates option builds Dates in the local timezone, which
// shifts every date in the file by a day west of UTC. Serial numbers are decoded
// with SheetJS's own SSF parser, which is calendar arithmetic and has no
// timezone at all.

export interface Cell {
  /** Column letter as Excel shows it: A, B, ... AA. */
  column: string;
  /** The parsed value: number, string or boolean. Dates stay as serial numbers. */
  value: string | number | boolean | null;
  /** What the cell displayed — "£1,200.00", "01/06/2026", "(500)". This is what a finding cites. */
  text: string;
  /** SheetJS cell type: n number, s string, b bool, d date, e error. */
  type: string | null;
}

export interface SheetGrid {
  sheetName: string;
  /** 1-based Excel row numbers, so grid.rows[0].rowNumber === 1. */
  rows: { rowNumber: number; cells: Cell[] }[];
  columns: string[];
  merges: { from: string; to: string }[];
  hiddenColumns: string[];
}

export interface HeaderDetection {
  /** 1-based Excel row number of the header row. */
  headerRow: number;
  /** 1-based Excel row number of the first data row. */
  dataStartRow: number;
  /** Header text per column letter, joined if the header spans two rows. */
  headers: Record<string, string>;
  /** Rows above the header that carry no field data — titles, logos, notes. */
  junkRowCount: number;
  twoRowHeader: boolean;
  confidence: number;
  warnings: string[];
}

// ---------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------

export function readWorkbook(data: Uint8Array): XLSX.WorkBook {
  // cellNF + cellText keep the number format and the displayed string. raw:false
  // asks SheetJS to populate `w` for every cell it can.
  //
  // dense: SheetJS stores cells as row arrays instead of one object property
  // per "A1"-style address. Measured on a 50,000-row × 20-column bordereau
  // (scripts/bench-uc5.ts): parse time 5.5s -> 4.3s and retained heap
  // 186MB -> 134MB. Parsing is ~80% of the deterministic pipeline, so this is
  // the single setting that matters most at scale.
  return XLSX.read(data, { cellNF: true, cellText: true, cellStyles: true, raw: false, dense: true });
}

export function sheetNames(wb: XLSX.WorkBook): string[] {
  return wb.SheetNames;
}

/**
 * Picks the sheet most likely to hold the bordereau. Files routinely carry a
 * cover sheet, a notes tab and a pivot; the data tab is the widest one with the
 * most populated rows.
 */
export function pickDataSheet(wb: XLSX.WorkBook): string {
  let best = wb.SheetNames[0];
  let bestScore = -1;
  for (const name of wb.SheetNames) {
    const ws = wb.Sheets[name];
    if (!ws?.["!ref"]) continue;
    const r = XLSX.utils.decode_range(ws["!ref"]!);
    const rows = r.e.r - r.s.r + 1;
    const cols = r.e.c - r.s.c + 1;
    // Width matters more than length: a 40-column × 20-row bordereau is the
    // data, a 2-column × 500-row lookup list is not.
    const score = cols * 3 + Math.min(rows, 500);
    if (score > bestScore) {
      bestScore = score;
      best = name;
    }
  }
  return best;
}

export function readSheet(
  wb: XLSX.WorkBook,
  sheetName: string,
  /**
   * consume: release each workbook row as soon as it has been copied into the
   * grid. The workbook is unusable for that sheet afterwards, so this is only
   * for a caller that is finished with it — the profiler is. Without it the
   * parsed workbook and the grid are both fully in memory at the same moment,
   * which is the pipeline's peak.
   */
  opts: { consume?: boolean } = {}
): SheetGrid {
  const ws = wb.Sheets[sheetName];
  if (!ws || !ws["!ref"]) throw new Error(`Sheet "${sheetName}" is empty or missing`);

  const range = XLSX.utils.decode_range(ws["!ref"]!);
  const columns: string[] = [];
  for (let c = range.s.c; c <= range.e.c; c++) columns.push(XLSX.utils.encode_col(c));

  // Dense sheets keep cells in ws["!data"][row][col]; a workbook opened without
  // the dense option keeps them as ws["A1"]. Both are read, so a caller that
  // built a workbook another way still works.
  const dense = (ws as { "!data"?: (XLSX.CellObject | undefined)[][] })["!data"];
  const width = columns.length;

  const rows: SheetGrid["rows"] = [];
  for (let r = range.s.r; r <= range.e.r; r++) {
    const denseRow = dense?.[r];
    const cells: Cell[] = new Array(width);
    for (let i = 0; i < width; i++) {
      // Column letters are computed once above, not once per cell: at a million
      // cells the per-cell encode_cell/encode_col calls were a third of this
      // function's time.
      const cell = dense
        ? denseRow?.[range.s.c + i]
        : (ws[columns[i] + (r + 1)] as XLSX.CellObject | undefined);
      cells[i] = {
        column: columns[i],
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- SheetJS cell values are untyped
        value: (cell?.v as any) ?? null,
        // `w` is the displayed string. When SheetJS cannot format a cell it is
        // absent, so fall back to the raw value's own string form rather than
        // inventing a format.
        text: cell?.w ?? (cell?.v != null ? String(cell.v) : ""),
        type: cell?.t ?? null,
      };
    }
    rows.push({ rowNumber: r + 1, cells });
    if (opts.consume && dense) dense[r] = undefined as never;
  }

  const merges = (ws["!merges"] ?? []).map((m) => ({
    from: XLSX.utils.encode_cell(m.s),
    to: XLSX.utils.encode_cell(m.e),
  }));

  const hiddenColumns: string[] = [];
  const cols = (ws["!cols"] ?? []) as XLSX.ColInfo[];
  cols.forEach((info, i) => {
    if (info?.hidden) hiddenColumns.push(XLSX.utils.encode_col(i));
  });

  return { sheetName, rows, columns, merges, hiddenColumns };
}

/**
 * Column letter -> position in every row's `cells` array.
 *
 * Rows are positional — cells[i] is always grid.columns[i] — so a cell is an
 * index away. Looking it up with `cells.find(c => c.column === x)` instead is a
 * linear scan per cell per row, which is what the row-level passes used to do.
 */
export function columnPositions(grid: SheetGrid): Map<string, number> {
  const out = new Map<string, number>();
  grid.columns.forEach((c, i) => out.set(c, i));
  return out;
}

// ---------------------------------------------------------------------------
// Header detection
// ---------------------------------------------------------------------------

const HEADER_SCAN_ROWS = 25;

/** "D5" -> 5 (1-based Excel row). */
function decodeRow(address: string): number {
  return XLSX.utils.decode_cell(address).r + 1;
}

/** "D5" -> "D". */
function decodeCol(address: string): string {
  return XLSX.utils.encode_col(XLSX.utils.decode_cell(address).c);
}

function columnsBetween(all: string[], from: string, to: string): string[] {
  const a = all.indexOf(from);
  const b = all.indexOf(to);
  if (a < 0 || b < 0) return [from];
  return all.slice(Math.min(a, b), Math.max(a, b) + 1);
}

function cellIsEmpty(c: Cell): boolean {
  return c.value === null || String(c.text).trim() === "";
}

/** A header cell is short text, not a number, not a date. */
function looksLikeHeaderCell(c: Cell): boolean {
  if (cellIsEmpty(c)) return false;
  if (c.type === "n" || c.type === "d") return false;
  const t = String(c.text).trim();
  return t.length > 0 && t.length <= 60;
}

/**
 * Finds the header row by scoring, not by assuming row 1.
 *
 * Real bordereaux put a coverholder logo, a title, a period line and a blank
 * row above the headers, and the count varies month to month — which is exactly
 * why hardcoding "skip 4 rows" breaks in period 2.
 */
export function detectHeaderRow(grid: SheetGrid, isKnownFieldHeader?: (text: string) => boolean): HeaderDetection {
  const warnings: string[] = [];
  const scan = grid.rows.slice(0, HEADER_SCAN_ROWS);

  let bestIdx = 0;
  let bestScore = -1;
  const scores: number[] = [];

  for (let i = 0; i < scan.length; i++) {
    const row = scan[i];
    const filled = row.cells.filter((c) => !cellIsEmpty(c));
    if (filled.length === 0) {
      scores.push(0);
      continue;
    }
    const headerish = filled.filter(looksLikeHeaderCell).length / filled.length;
    const coverage = filled.length / Math.max(grid.columns.length, 1);
    const unique = new Set(filled.map((c) => String(c.text).trim().toLowerCase())).size / filled.length;

    // Recognised field names are the strongest signal available, so weight them
    // heavily — but never require them: an unrecognised bordereau still has a
    // header row, and refusing to find it would make the mapper useless on
    // exactly the files that need it most.
    const recognised = isKnownFieldHeader
      ? filled.filter((c) => isKnownFieldHeader(String(c.text))).length / filled.length
      : 0;

    // A header row is followed by data, which looks different from it.
    const next = scan[i + 1];
    const nextFilled = next ? next.cells.filter((c) => !cellIsEmpty(c)).length : 0;
    const followedByData = next && nextFilled >= Math.max(2, filled.length * 0.5) ? 1 : 0;

    const score =
      headerish * 2 + coverage * 2 + unique * 1.5 + recognised * 4 + followedByData * 1.5;
    scores.push(score);
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  const headerRowObj = scan[bestIdx];
  const headerRow = headerRowObj.rowNumber;

  // Two-row headers put the GROUP label above the field names — "Premium"
  // merged across "Gross", "Commission %", "Taxes" — so the row to look at is
  // the one ABOVE the field names, not below. Looking downward finds the first
  // data row and concludes there is no group row, which is how this was wrong
  // the first time.
  //
  // A group row is header-shaped, SPARSER than the field row (its labels sit at
  // the left of each merged span), and covered by merge ranges.
  const above = bestIdx > 0 ? scan[bestIdx - 1] : undefined;
  const aboveFilled = above ? above.cells.filter((c) => !cellIsEmpty(c)) : [];
  const headerFilled = headerRowObj.cells.filter((c) => !cellIsEmpty(c));
  const aboveIsGroupRow = Boolean(
    above &&
      aboveFilled.length > 0 &&
      aboveFilled.length < headerFilled.length &&
      aboveFilled.every(looksLikeHeaderCell) &&
      grid.merges.some((m) => decodeRow(m.from) === above!.rowNumber)
  );

  // Spread each group label across the columns its merge covers, so a field
  // three columns into the span still knows which group it belongs to.
  const groupLabel: Record<string, string> = {};
  if (aboveIsGroupRow && above) {
    for (const cell of above.cells) {
      if (cellIsEmpty(cell)) continue;
      const merge = grid.merges.find(
        (m) => decodeRow(m.from) === above.rowNumber && decodeCol(m.from) === cell.column
      );
      const span = merge
        ? columnsBetween(grid.columns, decodeCol(merge.from), decodeCol(merge.to))
        : [cell.column];
      for (const col of span) groupLabel[col] = String(cell.text).trim();
    }
  }

  const headers: Record<string, string> = {};
  for (const col of grid.columns) {
    const field = String(headerRowObj.cells.find((c) => c.column === col)?.text ?? "").trim();
    if (!field) continue;
    const group = groupLabel[col];
    // Only prefix when the group adds information. "Premium" + "Gross Written
    // Premium" would otherwise produce a header that says premium twice, and a
    // self-describing sub-header needs no help.
    const needsGroup =
      group &&
      !group
        .toLowerCase()
        .split(/\s+/)
        .every((w) => field.toLowerCase().includes(w));
    headers[col] = needsGroup ? `${group} ${field}` : field;
  }

  const twoRowHeader = aboveIsGroupRow;

  if (Object.keys(headers).length < 3) {
    warnings.push("Fewer than 3 headers found — the sheet may not be a bordereau");
  }
  if (bestIdx > 0) {
    warnings.push(`${bestIdx} row(s) above the header were skipped as file furniture`);
  }
  if (grid.merges.length > 0) {
    warnings.push(`${grid.merges.length} merged cell range(s) present`);
  }

  // Normalise the score into something a human can read. The maximum possible
  // is 11; anything under a third of that is a guess, not a detection.
  const confidence = Math.round(Math.min(100, (bestScore / 11) * 100));
  if (confidence < 35) warnings.push("Header detection is low confidence — review before processing");

  return {
    headerRow,
    // The group row sits above the field names, so data still starts one row
    // after the field row regardless.
    dataStartRow: headerRow + 1,
    headers,
    junkRowCount: bestIdx,
    twoRowHeader,
    confidence,
    warnings,
  };
}

// ---------------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------------

export interface DateParse {
  iso: string | null;
  /** How it was read, so a finding can say why it thinks a date is what it is. */
  basis: "excel_serial" | "iso" | "day_first" | "month_first" | "text_month" | "unparsed";
  ambiguous: boolean;
}

/**
 * Parses a bordereau date without going through the local timezone.
 *
 * dd/mm vs mm/dd is genuinely undecidable for the first twelve days of a month,
 * so this reports `ambiguous` rather than picking. The column-level resolver
 * below settles it by looking at the whole column: one value with a day above
 * 12 decides the format for every other value in that column.
 */
export function parseCellDate(cell: Cell, dayFirst = true): DateParse {
  if (cell.value == null) return { iso: null, basis: "unparsed", ambiguous: false };

  if (typeof cell.value === "number") {
    const d = XLSX.SSF.parse_date_code(cell.value);
    if (!d) return { iso: null, basis: "unparsed", ambiguous: false };
    const iso = `${String(d.y).padStart(4, "0")}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`;
    return { iso, basis: "excel_serial", ambiguous: false };
  }

  const s = String(cell.value).trim();

  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) return { iso: `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`, basis: "iso", ambiguous: false };

  const textMonth = s.match(/^(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{2,4})$/);
  if (textMonth) {
    const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
    const mi = months.indexOf(textMonth[2].slice(0, 3).toLowerCase());
    if (mi >= 0) {
      const year = textMonth[3].length === 2 ? 2000 + Number(textMonth[3]) : Number(textMonth[3]);
      return {
        iso: `${year}-${String(mi + 1).padStart(2, "0")}-${textMonth[1].padStart(2, "0")}`,
        basis: "text_month",
        ambiguous: false,
      };
    }
  }

  const numeric = s.match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4})$/);
  if (numeric) {
    const a = Number(numeric[1]);
    const b = Number(numeric[2]);
    const year = numeric[3].length === 2 ? 2000 + Number(numeric[3]) : Number(numeric[3]);
    const ambiguous = a <= 12 && b <= 12;
    const [day, month] = dayFirst ? [a, b] : [b, a];
    if (month < 1 || month > 12 || day < 1 || day > 31) {
      return { iso: null, basis: "unparsed", ambiguous: false };
    }
    return {
      iso: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      basis: dayFirst ? "day_first" : "month_first",
      ambiguous,
    };
  }

  return { iso: null, basis: "unparsed", ambiguous: false };
}

/**
 * Decides dd/mm vs mm/dd for a whole column from its own contents, then applies
 * that one decision to every value. Deciding per cell would let one column hold
 * both interpretations, which is worse than being wrong consistently.
 */
export function resolveColumnDates(cells: Cell[]): { dayFirst: boolean; decidedBy: string } {
  let dayFirstEvidence = 0;
  let monthFirstEvidence = 0;
  for (const c of cells) {
    if (typeof c.value !== "string") continue;
    const m = String(c.value).trim().match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-]\d{2,4}$/);
    if (!m) continue;
    const a = Number(m[1]);
    const b = Number(m[2]);
    if (a > 12 && b <= 12) dayFirstEvidence++;
    if (b > 12 && a <= 12) monthFirstEvidence++;
  }
  if (dayFirstEvidence > monthFirstEvidence) {
    return { dayFirst: true, decidedBy: `${dayFirstEvidence} value(s) with a first part above 12` };
  }
  if (monthFirstEvidence > dayFirstEvidence) {
    return { dayFirst: false, decidedBy: `${monthFirstEvidence} value(s) with a second part above 12` };
  }
  // No evidence either way. UK delegated authority files are dd/mm, so that is
  // the default — but the caller is told the decision was unevidenced so the
  // profile can warn.
  return { dayFirst: true, decidedBy: "no evidence in the column; defaulted to UK day-first" };
}

// ---------------------------------------------------------------------------
// Cumulative vs incremental
// ---------------------------------------------------------------------------

export type BordereauBasis = "cumulative" | "incremental" | "unknown";

const CUMULATIVE_MARKERS = [
  "to date", "todate", "inception to date", "itd", "cumulative", "total paid", "paid to date",
];
const INCREMENTAL_MARKERS = ["this month", "this period", "movement", "in period", "paid this"];

/**
 * The single most consequential fact about a claims bordereau, and it is not
 * stated anywhere in the file — it has to be inferred from the column names.
 *
 * Returning `unknown` is a real answer here, not a failure: summing a cumulative
 * file double-counts every prior period, and treating a recurring risk reference
 * as a duplicate condemns the whole file. Better to stop and ask.
 */
export function detectBasis(headers: Record<string, string>): {
  basis: BordereauBasis;
  evidence: string[];
} {
  const evidence: string[] = [];
  let cumulative = 0;
  let incremental = 0;

  for (const [col, header] of Object.entries(headers)) {
    const h = header.toLowerCase();
    for (const marker of CUMULATIVE_MARKERS) {
      if (h.includes(marker)) {
        cumulative++;
        evidence.push(`${col} "${header}" — cumulative marker "${marker}"`);
        break;
      }
    }
    for (const marker of INCREMENTAL_MARKERS) {
      if (h.includes(marker)) {
        incremental++;
        evidence.push(`${col} "${header}" — incremental marker "${marker}"`);
        break;
      }
    }
  }

  // A file carrying both is normal and is NOT ambiguous: claims bordereaux
  // routinely report "paid this month" alongside "paid to date". The file's
  // basis is what its movement columns are, so incremental wins the tie — but
  // the evidence is kept so the profile can show both.
  if (incremental > 0) return { basis: "incremental", evidence };
  if (cumulative > 0) return { basis: "cumulative", evidence };
  return { basis: "unknown", evidence };
}
