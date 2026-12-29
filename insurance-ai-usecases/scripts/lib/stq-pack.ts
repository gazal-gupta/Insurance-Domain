import * as XLSX from "xlsx";

/**
 * The spreadsheets a sample submission pack carries, built once for every
 * pack. Two generators each carrying their own copy of "what a broker
 * schedule looks like" would drift, and the drift would show up as one pack
 * exercising a parser path the other never does.
 *
 * Both sheets deliberately carry the junk a real broker file carries — a title
 * and an insured line above the header row — because that is exactly what
 * defeats a reader that assumes row 1 is the header. The intake parser scores
 * candidate rows, so the junk stays in.
 */

export interface PackLocation {
  ref: string;
  address: string;
  city: string;
  /** County. UK schedules carry one; it is not what places the risk — the postcode is. */
  state: string;
  /** The key a UK underwriter groups exposure by. Accumulation is managed by sector. */
  postcode: string;
  country: string;
  occupancy: string;
  construction: string;
  yearBuilt: number;
  sprinklered: string;
  /** Total sum insured. Buildings, plant and BI are split from it at fixed
   *  ratios so the component columns always add back to it. */
  tiv: number;
}

export interface PackClaim {
  ref: string;
  date: string;
  cause: string;
  location: string;
  description: string;
  status: string;
  paid: number;
  outstanding: number;
}

export function splitTiv(l: PackLocation): { building: number; contents: number; bi: number } {
  const building = Math.round(l.tiv * 0.55);
  const contents = Math.round(l.tiv * 0.28);
  return { building, contents, bi: l.tiv - building - contents };
}

export function buildSovWorkbook(opts: {
  insured: string;
  broker: string;
  valuationDate: string;
  locations: PackLocation[];
  /** What the summary sheet declares. A pack seeds a defect by declaring
   *  something the rows do not add up to; a clean pack passes the true totals. */
  declared: { totalTiv: number; locationCount: number; requestedLimit: number; deductible: number };
  /** How the sums insured are stated. Reinstatement with a Day One uplift is the UK norm. */
  basis?: string;
  /** Months of business interruption cover. Omitted on a pack that leaves it out on purpose. */
  indemnityPeriodMonths?: number;
}): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();
  // A UK broker's schedule, in UK column names. "Sum Insured" rather than
  // TIV, "Plant & Machinery" rather than Contents, a Postcode column, and a
  // County where a US schedule carries a State. The intake parser already
  // knows all of these as synonyms; what changes is that the document now
  // reads as one a British broker would actually have sent.
  const header = [
    "Location ID", "Address", "Town", "County", "Postcode", "Country", "Occupancy",
    "Construction", "Year Built", "Sprinklered", "Buildings",
    "Plant & Machinery", "Business Interruption", "Total Sum Insured",
  ];
  const blank = header.map(() => "");
  const rows: (string | number)[][] = [
    [`${opts.broker} — Statement of Values`, ...blank.slice(1)],
    [`Insured: ${opts.insured}`, ...blank.slice(1)],
    [`Valuation date: ${opts.valuationDate}`, ...blank.slice(1)],
    [...blank],
    header,
  ];
  for (const l of opts.locations) {
    const { building, contents, bi } = splitTiv(l);
    rows.push([
      l.ref, l.address, l.city, l.state, l.postcode, l.country, l.occupancy,
      l.construction, l.yearBuilt, l.sprinklered, building, contents, bi, l.tiv,
    ]);
  }
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), "Locations");

  const summary: (string | number)[][] = [
    [`${opts.insured} — Schedule Summary`, ""],
    ["", ""],
    ["Total Sum Insured", opts.declared.totalTiv],
    ["Number of Locations", opts.declared.locationCount],
    ["Total Plant & Machinery", opts.locations.reduce((s, l) => s + splitTiv(l).contents, 0)],
    ["Total Business Interruption", opts.locations.reduce((s, l) => s + splitTiv(l).bi, 0)],
    ["Requested Limit", opts.declared.requestedLimit],
    ["Deductible", opts.declared.deductible],
    // The three lines a UK property underwriter looks for before anything
    // else. An indemnity period is not a detail: a 12-month period on a
    // business that takes two years to rebuild is the gap that turns a
    // recoverable loss into an uninsured one.
    ["Basis of Settlement", opts.basis ?? "Reinstatement, Day One (uplift 15%)"],
    ["BI Indemnity Period", opts.indemnityPeriodMonths ? `${opts.indemnityPeriodMonths} months` : "Not stated"],
    ["Currency", "GBP"],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(summary), "Summary");
  return wb;
}

export function buildLossRunWorkbook(opts: {
  insured: string;
  valuedAt: string;
  claims: PackClaim[];
  /** For a nil run: the broker's own words, written where a claim row would be. */
  nilDeclaration?: string;
}): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();
  const rows: (string | number)[][] = [
    [`${opts.insured} — Five Year Loss Run`, "", "", "", "", "", "", "", ""],
    [`Valued as at ${opts.valuedAt}`, "", "", "", "", "", "", "", ""],
    ["", "", "", "", "", "", "", "", ""],
    ["Claim Ref", "Date of Loss", "Cause", "Location", "Description", "Status", "Paid", "Outstanding", "Incurred"],
  ];
  for (const c of opts.claims) {
    rows.push([c.ref, c.date, c.cause, c.location, c.description, c.status, c.paid, c.outstanding, c.paid + c.outstanding]);
  }
  if (opts.claims.length === 0 && opts.nilDeclaration) {
    rows.push([opts.nilDeclaration, "", "", "", "", "", "", "", ""]);
  }
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), "Claims");
  return wb;
}
