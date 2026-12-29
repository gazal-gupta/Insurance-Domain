// Mapping a broker's column headings onto the fields we need.
//
// Every carrier names these differently — "Date of Loss", "DOL", "Loss Date",
// "Incident Date" all mean the same thing. Matching is by synonym against a
// normalised heading, and it is deliberately anchored rather than substring:
// the over-broad-matching failures elsewhere in this workbench all came from a
// matcher that was too generous, and here a wrong mapping silently misreads
// every figure in the file.

export function normaliseHeading(h: string): string {
  return h
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * True when a heading means this field. A synonym matches if it is the whole
 * heading, or a whole-word run inside it — so "total incurred" matches
 * "Total Incurred (GBP)" but "tiv" does not match "sensitivity".
 */
export function headingMatches(heading: string, synonyms: string[]): boolean {
  const h = normaliseHeading(heading);
  if (!h) return false;
  const words = h.split(" ");
  return synonyms.some((syn) => {
    const s = normaliseHeading(syn);
    if (h === s) return true;
    const sw = s.split(" ");
    for (let i = 0; i + sw.length <= words.length; i++) {
      if (sw.every((w, j) => words[i + j] === w)) return true;
    }
    return false;
  });
}

/**
 * Picks the best column for each field. Order matters: fields are resolved in
 * the order given and a column is claimed only once, so a sheet with both
 * "Paid" and "Total Paid" cannot map both to the same target.
 */
export function mapColumns(
  headers: string[],
  spec: { field: string; synonyms: string[] }[]
): Record<string, string> {
  const mapping: Record<string, string> = {};
  const claimed = new Set<string>();

  for (const { field, synonyms } of spec) {
    // Exact matches win over partial ones, so "Incurred" beats "Incurred Change".
    const exact = headers.find(
      (h) => !claimed.has(h) && synonyms.some((s) => normaliseHeading(h) === normaliseHeading(s))
    );
    const chosen = exact ?? headers.find((h) => !claimed.has(h) && headingMatches(h, synonyms));
    if (chosen) {
      mapping[field] = chosen;
      claimed.add(chosen);
    }
  }
  return mapping;
}

// Synonym sets, kept here so both the parsers and the classifier read from one
// definition — the classifier decides what a sheet *is* by how many of these
// it can find.

export const LOSS_RUN_COLUMNS = [
  { field: "claimRef", synonyms: ["claim ref", "claim reference", "claim no", "claim number", "claim id", "ref", "reference"] },
  { field: "dateOfLoss", synonyms: ["date of loss", "loss date", "dol", "incident date", "date of incident", "occurrence date", "date of occurrence"] },
  { field: "incurred", synonyms: ["incurred", "total incurred", "gross incurred", "net incurred", "total cost", "claim cost"] },
  { field: "paid", synonyms: ["paid", "total paid", "amount paid", "gross paid", "payments"] },
  { field: "reserve", synonyms: ["reserve", "outstanding", "os reserve", "outstanding reserve", "case reserve", "estimate"] },
  { field: "status", synonyms: ["status", "claim status", "open closed", "state"] },
  { field: "cause", synonyms: ["cause", "cause of loss", "peril", "loss type", "claim type", "category"] },
  { field: "description", synonyms: ["description", "loss description", "details", "narrative", "circumstances", "summary"] },
];

export const SOV_COLUMNS = [
  { field: "ref", synonyms: ["location", "loc", "location no", "location number", "site", "site no", "premises", "ref", "location ref"] },
  { field: "address", synonyms: ["address", "location address", "situation", "full address", "street", "property address"] },
  // City, state and country are captured separately and composed into the
  // address, because a schedule that lists "100 Main St" with the town in the
  // next column leaves every downstream consumer with a street and no place.
  { field: "city", synonyms: ["city", "town", "city/town", "locality"] },
  { field: "state", synonyms: ["state", "province", "county", "region", "state/province"] },
  { field: "postcode", synonyms: ["postcode", "post code", "zip", "zip code", "postal code"] },
  { field: "country", synonyms: ["country"] },
  { field: "tiv", synonyms: ["tiv", "total insured value", "total insurable value", "total value", "total sum insured", "sum insured", "declared value"] },
  { field: "buildingValue", synonyms: ["building", "buildings", "building value", "building sum insured", "structure", "real property"] },
  { field: "contentsValue", synonyms: ["contents", "contents value", "stock", "machinery", "personal property", "plant and machinery"] },
  { field: "businessInterruption", synonyms: ["bi", "business interruption", "loss of profits", "gross profit", "revenue"] },
  { field: "construction", synonyms: ["construction", "construction type", "build type", "constr", "wall type"] },
  { field: "occupancy", synonyms: ["occupancy", "occupancy type", "use", "trade", "business type"] },
  { field: "yearBuilt", synonyms: ["year built", "yob", "year of construction", "built", "construction year"] },
  { field: "storeys", synonyms: ["storeys", "stories", "floors", "no of floors", "number of storeys"] },
  { field: "sprinklered", synonyms: ["sprinkler", "sprinklered", "sprinklers", "sprinkler protection", "protected"] },
];

/**
 * A marine cargo declaration: one row per regular transit. Distinct enough
 * from a schedule of values (no address, no building) and a loss run (no date
 * of loss) that three of these headings decide the sheet on their own.
 */
export const CARGO_COLUMNS = [
  { field: "ref", synonyms: ["transit", "transit ref", "route ref", "lane", "trade lane", "ref"] },
  { field: "origin", synonyms: ["origin", "from", "port of loading", "load port", "origin country", "ship from"] },
  { field: "destination", synonyms: ["destination", "to", "port of discharge", "discharge port", "destination country", "ship to"] },
  { field: "via", synonyms: ["via", "transhipment", "transit countries", "route via", "routing"] },
  { field: "mode", synonyms: ["conveyance", "mode", "mode of transport", "transport mode", "conveyance type"] },
  { field: "commodity", synonyms: ["commodity", "goods", "cargo", "description of goods", "interest"] },
  { field: "packing", synonyms: ["packing", "packaging", "packing method", "container type"] },
  { field: "annualSendings", synonyms: ["annual sendings", "annual value", "estimated annual sendings", "annual turnover in transit", "sendings"] },
  { field: "maxConveyance", synonyms: ["max any one conveyance", "maximum any one conveyance", "maoc", "max per conveyance", "largest single shipment", "max any one shipment"] },
  { field: "incoterms", synonyms: ["incoterms", "incoterm", "terms of sale", "basis of sale"] },
];

/** How many of a spec's fields a header row supplies — the classifier's signal. */
export function columnCoverage(headers: string[], spec: { field: string; synonyms: string[] }[]): number {
  return Object.keys(mapColumns(headers, spec)).length;
}
