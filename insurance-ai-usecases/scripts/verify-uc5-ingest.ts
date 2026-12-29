/**
 * UC5 Phase 4 gate — ingestion.
 *
 *   npm run verify:uc5-ingest
 *
 * The spec's gate: a deliberately ugly workbook reads to a clean row array, and
 * a specimen binder parses to text with page numbers.
 *
 * Beyond that, this asserts the ingestion hazards that silently corrupt a
 * bordereau pipeline: the wrong sheet, the wrong header row, a two-row merged
 * header, a hidden column, dates shifted by a timezone, numbers stored as text,
 * and parenthesised negatives read as positive.
 */

import fs from "node:fs";
import path from "node:path";
import {
  detectBasis,
  detectHeaderRow,
  parseCellDate,
  pickDataSheet,
  readSheet,
  readWorkbook,
  resolveColumnDates,
  sheetNames,
} from "../lib/bordereaux-workbench/ingest/workbook";
import { locateQuote, readBinderPdf } from "../lib/bordereaux-workbench/ingest/binder-pdf";
import { candidatesForHeader, parseAmount } from "../lib/bordereaux-workbench/crs/dictionary";

const checks: { label: string; ok: boolean; detail: string }[] = [];
const record = (label: string, ok: boolean, detail = "") => {
  checks.push({ label, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
};

const DEMO = path.join("data", "bordereaux-workbench", "demo", "uk_property_sme");

/**
 * Finds a column by what its header SAYS, not by its letter. The fixture's
 * layout is allowed to change as the programme's field set grows; hardcoded
 * letters turn every such change into a wall of false failures that hide the
 * real one.
 */
const colOf = (headers: Record<string, string>, needle: string): string => {
  const hit = Object.entries(headers).find(([, h]) => h.toLowerCase().includes(needle.toLowerCase()));
  if (!hit) throw new Error(`no column whose header contains "${needle}" — headers: ${JSON.stringify(headers)}`);
  return hit[0];
};
const BINDER = path.join("data", "bordereaux-workbench", "binders", "uk_property_sme");

async function main() {
  for (const f of ["ugly-june-2026.xlsx", "clean-june-2026.xlsx"]) {
    if (!fs.existsSync(path.join(DEMO, f))) {
      console.error(`Missing fixture ${f}. Run: npm run make:uc5-fixtures`);
      process.exit(1);
    }
  }

  // -- The ugly workbook ----------------------------------------------------

  const wb = readWorkbook(new Uint8Array(fs.readFileSync(path.join(DEMO, "ugly-june-2026.xlsx"))));
  record("workbook opens", sheetNames(wb).length === 3, sheetNames(wb).join(", "));

  const sheet = pickDataSheet(wb);
  record("picks the data sheet, not the cover sheet", sheet === "Risk BDX June", sheet);

  const grid = readSheet(wb, sheet);
  record("reads the grid", grid.rows.length > 15, `${grid.rows.length} rows × ${grid.columns.length} cols`);
  record("sees the merged header ranges", grid.merges.length >= 3, `${grid.merges.length} merges`);
  const detForHidden = detectHeaderRow(grid, (t) => candidatesForHeader(t).length > 0);
  record(
    "sees the hidden column",
    grid.hiddenColumns.length === 1 && /internal/i.test(detForHidden.headers[grid.hiddenColumns[0]] ?? ""),
    `${grid.hiddenColumns.join(",")} = "${detForHidden.headers[grid.hiddenColumns[0]] ?? ""}"`
  );

  const det = detectHeaderRow(grid, (t) => candidatesForHeader(t).length > 0);
  record("finds the header row below the file furniture", det.headerRow === 6, `row ${det.headerRow}`);
  record(
    "recognises the merged group-label row above the field names",
    det.twoRowHeader && det.dataStartRow === 7,
    `two-row=${det.twoRowHeader}, data starts at row ${det.dataStartRow}`
  );
  record(
    "picks the field-name row as the header, not the group row",
    /certificate/i.test(det.headers["A"] ?? ""),
    `A = "${det.headers["A"]}"`
  );
  record("reports the junk rows rather than hiding them", det.junkRowCount === 5, `${det.junkRowCount} skipped`);

  const SI = colOf(det.headers, "total sum insured");
  const GROSS = colOf(det.headers, "gross written");
  const NAME = colOf(det.headers, "insured name");
  const POSTCODE = colOf(det.headers, "risk postcode");
  const INCEPTION = colOf(det.headers, "inception");

  record(
    "joins the group label to the sub-header",
    /premium/i.test(det.headers[GROSS] ?? "") && /gross/i.test(det.headers[GROSS] ?? ""),
    `${GROSS} = "${det.headers[GROSS]}"`
  );
  record(
    "does not repeat a merged label into itself",
    !/^(\w+)\s+\1\b/i.test(det.headers[GROSS] ?? ""),
    `${GROSS} = "${det.headers[GROSS]}"`
  );
  record(
    "every data column resolves to a CRS candidate",
    Object.entries(det.headers)
      .filter(([, h]) => !/internal/i.test(h))
      .every(([, h]) => candidatesForHeader(h).length > 0),
    Object.entries(det.headers)
      .filter(([, h]) => !/internal/i.test(h) && candidatesForHeader(h).length === 0)
      .map(([c, h]) => `${c} "${h}"`)
      .join(", ") || "all resolve"
  );

  // -- Values ---------------------------------------------------------------

  const dataRows = grid.rows.filter((r) => r.rowNumber >= det.dataStartRow);
  const cellAt = (rowIdx: number, col: string) =>
    dataRows[rowIdx].cells.find((c) => c.column === col)!;

  const money = cellAt(0, SI);
  record(
    "keeps the displayed string for citation",
    /£/.test(money.text) && money.text.includes(","),
    `${SI}${dataRows[0].rowNumber} displays "${money.text}", value ${money.value}`
  );

  const asText = cellAt(1, SI);
  record(
    "recovers a number stored as text",
    parseAmount(asText.text) === 1_250_000,
    `"${asText.text}" -> ${parseAmount(asText.text)}`
  );

  const negative = cellAt(4, GROSS);
  record(
    "reads a parenthesised negative as negative",
    (parseAmount(negative.text) ?? 0) < 0,
    `"${negative.text}" -> ${parseAmount(negative.text)}`
  );

  const untrimmed = cellAt(11, NAME);
  record(
    "preserves untrimmed text rather than silently fixing it",
    untrimmed.text !== untrimmed.text.trim(),
    JSON.stringify(untrimmed.text)
  );

  const blank = cellAt(3, POSTCODE);
  record(
    "leaves a missing mandatory value empty, not zero",
    blank.text.trim() === "" && (blank.value === null || blank.value === ""),
    `value=${JSON.stringify(blank.value)}, type=${blank.type}`
  );

  // -- Dates: the timezone trap --------------------------------------------

  const inceptionCells = dataRows.map((r) => r.cells.find((c) => c.column === INCEPTION)!);
  const { dayFirst, decidedBy } = resolveColumnDates(inceptionCells);
  record("decides the date format from the column, not the cell", dayFirst, decidedBy);

  const serialDate = parseCellDate(cellAt(0, INCEPTION), dayFirst);
  record(
    "decodes an Excel serial without a timezone shift",
    serialDate.iso === "2026-06-01" && serialDate.basis === "excel_serial",
    `${serialDate.iso} (${serialDate.basis})`
  );

  const textDate = parseCellDate(cellAt(6, INCEPTION), dayFirst);
  record(
    "parses a day-first text date",
    textDate.iso === "2026-06-10",
    `"${cellAt(6, INCEPTION).text}" -> ${textDate.iso}`
  );

  const ambiguous = parseCellDate(cellAt(10, INCEPTION), dayFirst);
  record(
    "flags a dd/mm-vs-mm/dd ambiguity instead of hiding it",
    ambiguous.ambiguous && ambiguous.iso === "2026-07-05",
    `"${cellAt(10, INCEPTION).text}" -> ${ambiguous.iso}, ambiguous=${ambiguous.ambiguous}`
  );

  // Every decoded inception must land inside the binder period. A timezone bug
  // moves 1 June to 31 May, which this catches without needing to know it.
  const decoded = inceptionCells
    .map((c) => parseCellDate(c, dayFirst).iso)
    .filter((d): d is string => !!d);
  record(
    "no date lands outside the reporting month by one day",
    decoded.every((d) => d >= "2026-06-01"),
    `earliest ${decoded.sort()[0]}`
  );

  // -- Basis ----------------------------------------------------------------

  const riskBasis = detectBasis(det.headers);
  record(
    "a risk bordereau with no movement columns reports basis unknown",
    riskBasis.basis === "unknown",
    `${riskBasis.basis}, ${riskBasis.evidence.length} markers`
  );
  const claimsLike = detectBasis({ A: "Claim Reference", B: "Paid this month - Indemnity", C: "Paid to date" });
  record(
    "a claims bordereau with movement and cumulative columns reports incremental",
    claimsLike.basis === "incremental",
    claimsLike.evidence.map((e) => e.split("—")[1]?.trim()).join("; ")
  );

  // -- The clean workbook ---------------------------------------------------

  const cleanWb = readWorkbook(new Uint8Array(fs.readFileSync(path.join(DEMO, "clean-june-2026.xlsx"))));
  const cleanGrid = readSheet(cleanWb, pickDataSheet(cleanWb));
  const cleanDet = detectHeaderRow(cleanGrid, (t) => candidatesForHeader(t).length > 0);
  record(
    "a tidy single-header file is read as such",
    cleanDet.headerRow === 1 && !cleanDet.twoRowHeader && cleanDet.junkRowCount === 0,
    `header row ${cleanDet.headerRow}, confidence ${cleanDet.confidence}%`
  );
  record(
    "both files present the same columns despite different layouts",
    Object.keys(cleanDet.headers).length === Object.keys(det.headers).length &&
      Object.keys(det.headers).length === 21,
    `clean ${Object.keys(cleanDet.headers).length}, ugly ${Object.keys(det.headers).length}`
  );
  // The same underlying field must resolve identically whether its header stood
  // alone or had to be joined to a group label — otherwise a coverholder
  // reformatting their template silently remaps the file.
  const uglyPremium = candidatesForHeader(det.headers[GROSS]);
  const cleanPremium = candidatesForHeader(cleanDet.headers[colOf(cleanDet.headers, "gross written")]);
  record(
    "a joined header resolves to the same field as a standalone one",
    uglyPremium.length > 0 && uglyPremium.join() === cleanPremium.join(),
    `"${det.headers[GROSS]}" -> ${uglyPremium.join(",")} | "${cleanDet.headers[colOf(cleanDet.headers, "gross written")]}" -> ${cleanPremium.join(",")}`
  );

  // -- The binder -----------------------------------------------------------

  const pdfPath = path.join(BINDER, "binder-schedule.pdf");
  if (!fs.existsSync(pdfPath)) {
    console.error(`Missing ${pdfPath}. Run: npm run make:uc5-fixtures`);
    process.exit(1);
  }
  const doc = await readBinderPdf(new Uint8Array(fs.readFileSync(pdfPath)), "binder-schedule.pdf");
  record("binder parses to pages", doc.pageCount === 3, `${doc.pageCount} pages, ${doc.charCount} chars`);
  record("binder is not treated as a scan", !doc.looksScanned, `${Math.round(doc.charCount / doc.pageCount)} chars/page`);

  const limit = locateQuote(doc, "total sum insured exceeds GBP 5,000,000");
  record("locates a clause quote and its page", limit?.page === 2, limit ? `page ${limit.page}` : "not found");

  const territory = locateQuote(doc, "No risk situated outside the United Kingdom may be bound");
  record("locates a quote broken across lines in the PDF", territory?.page === 1, territory ? `page ${territory.page}` : "not found");

  const invented = locateQuote(doc, "the Coverholder may bind risks located in the Republic of Ireland");
  record("refuses to locate a quote that is not in the document", invented === null, invented ? `wrongly matched page ${invented.page}` : "correctly not found");

  const tooShort = locateQuote(doc, "the");
  record("refuses a quote too short to be evidence", tooShort === null);

  // -- Scale-path equivalence -------------------------------------------------
  //
  // The reader opens workbooks in SheetJS dense mode because it is faster and
  // lighter at 50,000 rows (scripts/bench-uc5.ts). A performance setting must
  // not change what is read, so the same file is opened both ways and the grids
  // compared cell for cell — value, displayed text and type.
  const XLSX = await import("xlsx");
  const { columnPositions } = await import("../lib/bordereaux-workbench/ingest/workbook");
  const uglyBytes = new Uint8Array(fs.readFileSync(path.join(DEMO, "ugly-june-2026.xlsx")));
  const sparseWb = XLSX.read(uglyBytes, { cellNF: true, cellText: true, cellStyles: true, raw: false });
  const sparseGrid = readSheet(sparseWb, sheet);
  record(
    "a dense read and a sparse read produce the identical grid",
    JSON.stringify(sparseGrid) === JSON.stringify(grid),
    `${grid.rows.length} rows × ${grid.columns.length} columns compared`
  );
  // The profiler releases each workbook row as it copies it, to keep the parsed
  // workbook and the grid from both being fully in memory at once. That must
  // not change what is read either.
  const consumedGrid = readSheet(readWorkbook(uglyBytes), sheet, { consume: true });
  record(
    "a read that releases workbook rows as it goes produces the identical grid",
    JSON.stringify(consumedGrid) === JSON.stringify(grid)
  );

  const positions = columnPositions(grid);
  record(
    "every cell sits at its column's position, so lookup by index is lookup by column",
    grid.rows.every((r) => r.cells.every((c, i) => positions.get(c.column) === i)),
    `${positions.size} columns`
  );

  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
  if (failed.length) {
    console.log("Failed:", failed.map((f) => f.label).join(", "));
    process.exit(1);
  }
  console.log("UC5 Phase 4 gate: ingestion holds.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
