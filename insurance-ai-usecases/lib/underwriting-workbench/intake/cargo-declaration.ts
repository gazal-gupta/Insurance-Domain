// A marine cargo declaration: the insured's regular transits, how they travel
// and what they are worth.
//
// One row per trade lane — origin, destination, the countries it passes
// through, the conveyance, the goods, the annual sendings and the most that
// ever travels in one conveyance. Read from named columns, never from a model:
// a per-conveyance limit is tested against these figures, and a sanctioned
// route is found in the "via" cell, so both must be the cell's own value with
// the row it came from.

import { SheetTable } from "@/lib/underwriting-workbench/intake/sheet";
import { CARGO_COLUMNS, mapColumns } from "@/lib/underwriting-workbench/intake/columns";
import { parseMoney } from "@/lib/underwriting-workbench/intake/sheet";

export type ConveyanceMode = "sea" | "air" | "road" | "rail" | "post" | "unknown";

export interface CargoTransit {
  ref: string | null;
  origin: string | null;
  destination: string | null;
  /** Countries the transit passes through, as listed. */
  via: string[];
  mode: ConveyanceMode;
  /** The conveyance as written, for display. */
  modeRaw: string | null;
  commodity: string | null;
  packing: string | null;
  annualSendings: number | null;
  maxConveyance: number | null;
  incoterms: string | null;
  /** "Transits, lane V02" — ours, for evidence. */
  locator: string;
}

export interface CargoDeclaration {
  fileName: string;
  sheetName: string | null;
  transits: CargoTransit[];
  /** Headings found for each field, so a reader can see what was matched. */
  columns: Record<string, string>;
  warnings: string[];
}

export function modeOf(raw: string | null): ConveyanceMode {
  const t = (raw ?? "").toLowerCase();
  if (/\b(sea|ocean|vessel|container ship|marine|ship)\b/.test(t)) return "sea";
  if (/\b(air|aircraft|airfreight|air freight)\b/.test(t)) return "air";
  if (/\b(rail|train)\b/.test(t)) return "rail";
  if (/\b(road|truck|lorry|vehicle|hgv|van)\b/.test(t)) return "road";
  if (/\b(post|courier|parcel)\b/.test(t)) return "post";
  return "unknown";
}

const str = (v: unknown): string | null => {
  const s = v == null ? "" : String(v).trim();
  return s ? s : null;
};

export function parseCargoDeclaration(tables: SheetTable[], fileName: string): CargoDeclaration {
  // The sheet with the most cargo columns is the declaration; a cover sheet or
  // a notes tab beside it is not.
  let best: { t: SheetTable; cols: Record<string, string> } | null = null;
  for (const t of tables) {
    const cols = mapColumns(t.headers, CARGO_COLUMNS);
    if (!best || Object.keys(cols).length > Object.keys(best.cols).length) best = { t, cols };
  }
  const warnings: string[] = [];
  if (!best || Object.keys(best.cols).length < 3) {
    return { fileName, sheetName: best?.t.sheetName ?? null, transits: [], columns: best?.cols ?? {}, warnings: ["No sheet carries enough cargo columns (origin, destination, conveyance, sendings) to be read as a declaration."] };
  }
  const { t, cols } = best;
  const get = (row: Record<string, unknown>, f: string) => (cols[f] ? row[cols[f]] : undefined);

  const transits: CargoTransit[] = [];
  t.rows.forEach((row, i) => {
    const origin = str(get(row, "origin"));
    const destination = str(get(row, "destination"));
    const sendings = parseMoney(get(row, "annualSendings"));
    // A row with no route and no value is a spacer or a total line, not a transit.
    if (!origin && !destination && sendings == null) return;
    if (/^total/i.test(String(get(row, "ref") ?? origin ?? ""))) return;
    const modeRaw = str(get(row, "mode"));
    transits.push({
      ref: str(get(row, "ref")),
      origin,
      destination,
      via: (str(get(row, "via")) ?? "")
        .split(/[,;/]| and /i)
        .map((x) => x.trim())
        .filter((x) => x && !/^(direct|none|n\/?a|-)$/i.test(x)),
      mode: modeOf(modeRaw),
      modeRaw,
      commodity: str(get(row, "commodity")),
      packing: str(get(row, "packing")),
      annualSendings: sendings,
      maxConveyance: parseMoney(get(row, "maxConveyance")),
      incoterms: str(get(row, "incoterms")),
      // The lane's own reference when it has one. The reader skips blank rows,
      // so a spreadsheet row number cannot be recovered; a position under the
      // header can, and says that is what it is.
      locator: str(get(row, "ref")) ? `${t.sheetName}, lane ${str(get(row, "ref"))}` : `${t.sheetName}, data row ${i + 1} under the header`,
    });
  });
  if (!cols.maxConveyance) warnings.push("No 'maximum any one conveyance' column: per-conveyance limits cannot be checked.");
  if (!cols.annualSendings) warnings.push("No annual sendings column: the volume of transits cannot be measured.");
  if (transits.some((x) => x.mode === "unknown")) warnings.push("Some transits name no conveyance this reader recognises (sea, air, road, rail, post).");
  return { fileName, sheetName: t.sheetName, transits, columns: cols, warnings };
}
