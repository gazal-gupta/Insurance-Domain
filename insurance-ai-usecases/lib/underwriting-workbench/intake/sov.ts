// Schedules of values — the location-level exposure behind a property risk.
//
// "Total insured value GBP 40m" is one number an underwriter can price. The
// same GBP 40m across two hundred locations, or concentrated 70% in one site,
// are entirely different risks, and the schedule is the only place that shows
// which. Concentration is the question the schedule exists to answer, so it is
// computed here rather than left for someone to eyeball.

import {
  SheetTable,
  parseMoney,
  parseInteger,
  parseYesNo,
} from "@/lib/underwriting-workbench/intake/sheet";
import { mapColumns, SOV_COLUMNS } from "@/lib/underwriting-workbench/intake/columns";
import { LocationRecord, SovSummary, ParsedSov } from "@/lib/underwriting-workbench/intake/types";

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Rejects placeholders like 0 or 9999 that would distort "oldest building". */
function plausibleYear(n: number | null): number | null {
  if (n == null) return null;
  const currentYear = new Date().getUTCFullYear();
  return n >= 1500 && n <= currentYear ? n : null;
}

/** Joins the street, city, state, postcode and country columns into one address. */
function composeAddress(row: Record<string, unknown>, mapping: Record<string, string>): string | null {
  const part = (field: string): string | null => {
    const col = mapping[field];
    if (!col) return null;
    const v = String(row[col] ?? "").trim();
    return v.length > 0 ? v : null;
  };
  const parts = ["address", "city", "state", "postcode", "country"]
    .map(part)
    .filter((p): p is string => p != null);
  return parts.length > 0 ? parts.join(", ") : null;
}

export function summariseSov(locations: LocationRecord[], unparsedRowCount: number): SovSummary {
  const withTiv = locations.filter((l) => l.tiv != null && l.tiv > 0);
  const totalTiv = withTiv.reduce((s, l) => s + (l.tiv ?? 0), 0);

  const sorted = [...withTiv].sort((a, b) => (b.tiv ?? 0) - (a.tiv ?? 0));
  const largest = sorted[0] ?? null;
  const topFive = sorted.slice(0, 5).reduce((s, l) => s + (l.tiv ?? 0), 0);

  const years = locations
    .map((l) => plausibleYear(l.yearBuilt))
    .filter((y): y is number => y != null);

  return {
    locationCount: locations.length,
    totalTiv: round(totalTiv),
    largestLocation:
      largest && largest.tiv != null
        ? { tiv: round(largest.tiv), ref: largest.ref, address: largest.address }
        : null,
    topFiveConcentrationPct: totalTiv > 0 ? Math.round((topFive / totalTiv) * 1000) / 10 : null,
    sprinkleredCount: locations.filter((l) => l.sprinklered === true).length,
    unsprinkleredCount: locations.filter((l) => l.sprinklered === false).length,
    // Tracked separately: an unknown sprinkler status is not an absent sprinkler,
    // the same three-way distinction the extraction schema makes for controls.
    sprinklerUnknownCount: locations.filter((l) => l.sprinklered == null).length,
    oldestYearBuilt: years.length > 0 ? Math.min(...years) : null,
    unparsedRowCount,
  };
}

export function parseSov(tables: SheetTable[], fileName: string): ParsedSov {
  const locations: LocationRecord[] = [];
  const warnings: string[] = [];
  let unparsedRowCount = 0;
  let columnMapping: Record<string, string> = {};

  for (const table of tables) {
    if (table.rows.length === 0) continue;
    const mapping = mapColumns(table.headers, SOV_COLUMNS);

    // A schedule needs a value and something identifying the place it applies to.
    const hasValue = mapping.tiv || mapping.buildingValue || mapping.contentsValue;
    const hasPlace = mapping.ref || mapping.address;
    if (!hasValue || !hasPlace) {
      warnings.push(
        `Sheet "${table.sheetName}" skipped — no location and value columns could be identified.`
      );
      continue;
    }
    if (Object.keys(columnMapping).length === 0) columnMapping = mapping;

    for (const row of table.rows) {
      const building = mapping.buildingValue ? parseMoney(row[mapping.buildingValue]) : null;
      const contents = mapping.contentsValue ? parseMoney(row[mapping.contentsValue]) : null;
      const bi = mapping.businessInterruption ? parseMoney(row[mapping.businessInterruption]) : null;
      const readTiv = mapping.tiv ? parseMoney(row[mapping.tiv]) : null;

      const componentsPresent = building != null || contents != null || bi != null;
      const derived = readTiv == null && componentsPresent;
      const tiv = readTiv ?? (derived ? (building ?? 0) + (contents ?? 0) + (bi ?? 0) : null);

      const ref = mapping.ref ? (String(row[mapping.ref] ?? "").trim() || null) : null;
      // A full address, composed from whichever of the place columns the
      // schedule supplies. Catastrophe exposure is a question about where a
      // site is, and the street line alone does not answer it.
      const address = composeAddress(row, mapping);

      if (ref == null && address == null && tiv == null) {
        unparsedRowCount++;
        continue;
      }

      // Totals rows would double the portfolio and inflate concentration.
      const rowText = Object.values(row).map((v) => String(v ?? "").toLowerCase()).join(" ");
      if (/\b(total|subtotal|grand total)\b/.test(rowText)) {
        unparsedRowCount++;
        continue;
      }
      // A reconciliation line under the schedule ("Reconciliation gap",
      // "Difference") sits in the location column and carries a value, often
      // negative. Read as a location it adds a site that does not exist.
      if ((ref && /^(reconciliation|difference|variance|gap|check)\b/i.test(ref)) || (tiv != null && tiv < 0)) {
        unparsedRowCount++;
        continue;
      }

      locations.push({
        ref,
        address,
        buildingValue: building,
        contentsValue: contents,
        businessInterruption: bi,
        tiv,
        tivDerived: derived,
        construction: mapping.construction ? (String(row[mapping.construction] ?? "").trim() || null) : null,
        occupancy: mapping.occupancy ? (String(row[mapping.occupancy] ?? "").trim() || null) : null,
        yearBuilt: mapping.yearBuilt ? plausibleYear(parseInteger(row[mapping.yearBuilt])) : null,
        storeys: mapping.storeys ? parseInteger(row[mapping.storeys]) : null,
        sprinklered: mapping.sprinklered ? parseYesNo(row[mapping.sprinklered]) : null,
      });
    }
  }

  if (locations.length === 0) warnings.push("No location rows could be read from this file.");
  if (unparsedRowCount > 0) {
    warnings.push(`${unparsedRowCount} row(s) were skipped as totals or blanks.`);
  }
  const noValue = locations.filter((l) => l.tiv == null).length;
  if (noValue > 0) {
    warnings.push(`${noValue} location(s) have no readable value — they are listed but excluded from total TIV.`);
  }

  return { fileName, locations, summary: summariseSov(locations, unparsedRowCount), columnMapping, warnings };
}

/**
 * Compact shape handed to the agents. The five largest locations are included
 * because that is what drives an accumulation conversation; the rest is noise
 * in a prompt and the totals already carry it.
 */
export function sovForAgents(parsed: ParsedSov[]): Record<string, unknown> | null {
  if (parsed.length === 0) return null;
  const all = parsed.flatMap((p) => p.locations);
  const combined = summariseSov(all, parsed.reduce((s, p) => s + p.summary.unparsedRowCount, 0));
  const top = [...all]
    .filter((l) => l.tiv != null)
    .sort((a, b) => (b.tiv ?? 0) - (a.tiv ?? 0))
    .slice(0, 5)
    .map((l) => ({
      ref: l.ref,
      address: l.address,
      tiv: l.tiv,
      construction: l.construction,
      occupancy: l.occupancy,
      sprinklered: l.sprinklered,
      year_built: l.yearBuilt,
    }));

  return {
    source_files: parsed.map((p) => p.fileName),
    location_count: combined.locationCount,
    total_tiv: combined.totalTiv,
    largest_location: combined.largestLocation,
    top_five_concentration_pct: combined.topFiveConcentrationPct,
    sprinklered: combined.sprinkleredCount,
    unsprinklered: combined.unsprinkleredCount,
    sprinkler_status_unknown: combined.sprinklerUnknownCount,
    oldest_year_built: combined.oldestYearBuilt,
    largest_locations: top,
  };
}
