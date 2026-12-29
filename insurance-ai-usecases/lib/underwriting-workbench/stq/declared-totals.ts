// Reading the numbers a broker says are true.
//
// A schedule of values has two kinds of number in it: the location rows, and a
// summary sheet stating what those rows add up to. The SOV parser computes the
// second from the first, which is the right thing for pricing and the wrong
// thing for validation — to catch a schedule that disagrees with itself you
// need the broker's declared figure as they wrote it, kept separate from ours.
//
// Summary sheets are label/value pairs in no fixed layout, so this reads them
// positionally: find a cell whose text matches a known label, take the first
// numeric cell to its right or below.

import { readSheetGrids } from "@/lib/underwriting-workbench/intake/sheet";
import { DeclaredTotals } from "@/lib/underwriting-workbench/stq/types";
import { parseAmount } from "@/lib/underwriting-workbench/stq/validation";

/** Canonical keys and the labels a broker might have used for each. */
const DECLARED_LABELS: { key: string; patterns: RegExp[] }[] = [
  // "Total Sum Insured" is what a UK schedule says; "Total Insured Value" is
  // what a US one says. Reading only the second one meant a British broker's
  // summary sheet parsed as having declared nothing — and a declared total
  // nobody read is a reconciliation check that silently does not run.
  { key: "total_tiv", patterns: [/^total\s*(insured\s*value|sum\s*insured|tiv)/i, /^tiv\s*total/i, /^sum\s*insured/i, /^grand\s*total/i] },
  { key: "number_of_locations", patterns: [/number\s*of\s*locations/i, /^location\s*count/i, /^no\.?\s*of\s*(sites|locations)/i] },
  { key: "total_bi", patterns: [/total\s*(bi|business\s*interruption)/i] },
  { key: "total_contents", patterns: [/total\s*contents/i, /total\s*plant(\s*(&|and)\s*machinery)?/i] },
  { key: "requested_limit", patterns: [/requested\s*limit/i, /limit\s*(of\s*liability|required)/i] },
  { key: "deductible", patterns: [/^deductible/i, /^excess\b/i] },
  { key: "total_incurred", patterns: [/total\s*incurred/i] },
  { key: "total_paid", patterns: [/total\s*paid/i] },
  { key: "claim_count", patterns: [/number\s*of\s*claims/i, /claim\s*count/i, /total\s*claims/i] },
];

/**
 * Above this many populated cells, a row is a table header or a data row
 * rather than a declared total. Three allows for a label, its value and a
 * trailing note or unit, which is the widest a summary line legitimately gets.
 */
const MAX_SUMMARY_ROW_WIDTH = 3;

function populatedCells(row: string[]): number {
  return row.filter((c) => String(c ?? "").trim() !== "").length;
}

function matchKey(text: string): string | null {
  const t = text.trim();
  if (!t) return null;
  for (const { key, patterns } of DECLARED_LABELS) {
    if (patterns.some((p) => p.test(t))) return key;
  }
  return null;
}

export async function readDeclaredTotals(document: string, buffer: Buffer): Promise<DeclaredTotals[]> {
  const sheets = await readSheetGrids(buffer);
  const out: DeclaredTotals[] = [];

  for (const { sheetName, grid } of sheets) {
    const values: DeclaredTotals["values"] = {};

    for (let r = 0; r < grid.length; r++) {
      // A declared total is a label with a value beside it. A *column header*
      // is not, and the difference is the width of the row: a summary line is
      // two or three populated cells, a schedule's header row is a dozen.
      //
      // This was found by giving the schedule UK column names. "Total Sum
      // Insured" as a heading over the values column matched the same pattern
      // as "Total Sum Insured" on the summary sheet, so the first location's
      // value was read as the whole schedule's declared total — and the clean
      // pack, the one pack built to produce no finding at all, failed
      // reconciliation against a figure nobody had declared. The US header it
      // replaced was "TIV", which missed the pattern by accident rather than
      // by design.
      if (populatedCells(grid[r]) > MAX_SUMMARY_ROW_WIDTH) continue;
      for (let c = 0; c < grid[r].length; c++) {
        const key = matchKey(grid[r][c]);
        if (!key || values[key]) continue;

        // To the right first — the overwhelmingly common layout — then below.
        const candidates: { raw: string; locator: string }[] = [];
        for (let cc = c + 1; cc < grid[r].length; cc++) {
          candidates.push({ raw: grid[r][cc], locator: `sheet "${sheetName}", row ${r + 1}, column ${cc + 1}` });
        }
        if (r + 1 < grid.length && c < grid[r + 1].length) {
          candidates.push({ raw: grid[r + 1][c], locator: `sheet "${sheetName}", row ${r + 2}, column ${c + 1}` });
        }

        for (const cand of candidates) {
          const parsed = parseAmount(cand.raw);
          if (parsed == null) continue;
          values[key] = { value: parsed, locator: cand.locator, raw: String(cand.raw).trim() };
          break;
        }
      }
    }

    if (Object.keys(values).length > 0) {
      out.push({ document, sheet: sheetName, values });
    }
  }

  return out;
}
