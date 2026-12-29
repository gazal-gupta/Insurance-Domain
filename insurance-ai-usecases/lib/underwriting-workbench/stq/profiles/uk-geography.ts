// Where a UK risk sits, read from its postcode.
//
// The workbench previously grouped property exposure by US metro and state —
// Gulf Coast, California, Midwest — while every submission on screen carried a
// UK reference, a British insured and a premium in sterling. An underwriter
// reads "Columbus, OH" in a UK property schedule in about four seconds, and
// once they have, every figure beside it is in question.
//
// The postcode is the right key for this market. It is on every schedule a UK
// broker sends, accumulation is managed by postcode sector, and the two perils
// that decide most UK property risks — flood and subsidence — vary by
// geography in ways a US hazard map has no equivalent for.
//
// **This is a lookup, not a geocode, and it is labelled that way everywhere it
// is used.** A postcode area covers hundreds of square miles: it is adequate
// to group a concentration view and to score geographic complexity, and it is
// not adequate to rate a peril. A real deployment resolves the full postcode
// against the Environment Agency's flood map and a subsidence dataset. What is
// here would be dishonest if it were presented as either.

/** The outward code's letters — "M1 4BT" → "M", "SW1A 1AA" → "SW". */
export function postcodeArea(postcode: string | null | undefined): string | null {
  const m = /^\s*([A-Z]{1,2})\d/i.exec((postcode ?? "").trim());
  return m ? m[1].toUpperCase() : null;
}

/**
 * The postcode sector — the unit UK accumulation is actually managed in.
 *
 * "M1 4BT" → "M1 4". Roughly 3,000 addresses, which is the scale at which one
 * fire, one flood or one storm surge takes out several risks at once. A view
 * grouped by region answers "where do we write"; a view grouped by sector
 * answers "what could one event cost us", which is the question a reinsurance
 * programme is bought against.
 */
export function postcodeSector(postcode: string | null | undefined): string | null {
  const m = /^\s*([A-Z]{1,2}\d[A-Z\d]?)\s*(\d)[A-Z]{2}\s*$/i.exec((postcode ?? "").trim());
  return m ? `${m[1].toUpperCase()} ${m[2]}` : null;
}

/** Pulls a postcode out of a free-text address line. */
export function postcodeIn(address: string | null | undefined): string | null {
  const m = /\b([A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2})\b/i.exec(address ?? "");
  return m ? m[1].toUpperCase().replace(/\s+/g, " ") : null;
}

interface UkRegion {
  region: string;
  areas: string[];
}

/**
 * Postcode area to region, on the groupings a UK property underwriter uses
 * when talking about their book. Not administrative boundaries: an underwriter
 * says "the North West" and "the Thames corridor", not "ITL1 region UKD".
 */
const UK_REGIONS: UkRegion[] = [
  { region: "London", areas: ["E", "EC", "N", "NW", "SE", "SW", "W", "WC"] },
  { region: "Thames Valley", areas: ["RG", "SL", "OX", "HP", "UB", "TW", "KT"] },
  { region: "South East", areas: ["BN", "CT", "ME", "TN", "RH", "GU", "PO", "SO", "CR", "BR", "DA", "SM"] },
  { region: "East of England", areas: ["CB", "CM", "CO", "IP", "NR", "PE", "SG", "AL", "LU", "SS", "EN", "IG", "RM", "HA", "WD"] },
  { region: "South West", areas: ["BA", "BH", "BS", "DT", "EX", "GL", "PL", "SN", "SP", "TA", "TQ", "TR"] },
  { region: "Midlands", areas: ["B", "CV", "DE", "DY", "LE", "NG", "NN", "ST", "TF", "WS", "WV", "WR", "HR", "MK"] },
  { region: "North West", areas: ["BB", "BL", "CA", "CH", "CW", "FY", "L", "LA", "M", "OL", "PR", "SK", "WA", "WN"] },
  { region: "Yorkshire & Humber", areas: ["BD", "DN", "HD", "HG", "HU", "HX", "LS", "S", "WF", "YO"] },
  { region: "North East", areas: ["DH", "DL", "NE", "SR", "TS"] },
  { region: "Scotland", areas: ["AB", "DD", "DG", "EH", "FK", "G", "HS", "IV", "KA", "KW", "KY", "ML", "PA", "PH", "TD", "ZE"] },
  { region: "Wales", areas: ["CF", "LD", "LL", "NP", "SA", "SY"] },
  { region: "Northern Ireland", areas: ["BT"] },
];

const AREA_TO_REGION = new Map<string, string>(
  UK_REGIONS.flatMap((r) => r.areas.map((a) => [a, r.region] as const)),
);

/**
 * The region a location sits in, from its postcode.
 *
 * An address with no readable postcode returns "Unknown", never a guess from
 * the town name: two towns share a name often enough that a wrong region is
 * worse than an absent one, and the exposure analysis already knows how to
 * report an unknown.
 */
export function ukRegionOf(address: string | null): string {
  const pc = postcodeIn(address);
  if (!pc) return "Unknown";
  const area = postcodeArea(pc);
  if (!area) return "Unknown";
  return AREA_TO_REGION.get(area) ?? "Other / unclassified";
}

/**
 * Regions treated as catastrophe-exposed for the concentration view.
 *
 * In this market that means **flood**, not windstorm: European windstorm is
 * broadly distributed across the UK, while flood is sharply concentrated, and
 * a concentration view exists to show what is concentrated. The three named
 * here carry the country's largest tidal and fluvial exposures — the Thames
 * corridor and estuary, the Severn and the Somerset Levels, and the Humber and
 * Ouse catchments.
 *
 * Coarse on purpose, and stated as coarse: a location's actual flood position
 * is a matter of a few metres of elevation, which a postcode area cannot see.
 */
export const UK_CAT_REGIONS = ["Thames Valley", "South West", "Yorkshire & Humber"];

/**
 * The perils a UK commercial property underwriter actually prices.
 *
 * Kept as data so a screen can list them and a prompt can name them, and
 * written down here because the previous set — wildfire, hurricane, hail —
 * was the tell that this workbench had been built for somewhere else.
 * Subsidence in particular has no US analogue at this scale: it is a
 * clay-shrinkage problem concentrated in the South East and it decides
 * commercial property risks here every week.
 */
export const UK_PERILS = [
  {
    key: "flood",
    label: "Flood",
    note: "Tidal, fluvial and surface water. Rated in a real deployment from the Environment Agency flood map at full postcode; the zone shown here is supplied with the pack and simulated.",
  },
  {
    key: "subsidence",
    label: "Subsidence",
    note: "Clay shrinkage and heave, concentrated in the South East and East Anglia. Driven by soil type, tree proximity and foundation depth — none of which a postcode establishes.",
  },
  {
    key: "windstorm",
    label: "European windstorm",
    note: "Broadly distributed across the UK rather than concentrated, so it loads a rate rather than grouping a concentration view.",
  },
  {
    key: "escape_of_water",
    label: "Escape of water",
    note: "The highest-frequency commercial property peril in this market. Driven by building age, pipework and occupancy, not by geography.",
  },
] as const;
