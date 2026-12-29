// Exposure analysis — what is actually being insured, and where is it stacked.
//
// "Total insured value 485m" is one number. The same 485m with 71% of it in
// five sites on the Gulf Coast is a completely different risk, and the schedule
// is the only document that shows which. Concentration is the question the
// schedule exists to answer.
//
// All arithmetic, over figures the SOV parser already read from cells. The only
// judgement in this file is which findings are worth surfacing, and each one
// carries the rows it was computed from.

import {
  DerivedInsight,
  EvidenceRef,
  ExposureAnalysis,
  LocationExposure,
  PerilExposure,
  RegionExposure,
  SectorExposure,
  StqContext,
} from "@/lib/underwriting-workbench/stq/types";
import { LocationRecord } from "@/lib/underwriting-workbench/intake/types";
import { postcodeIn, postcodeSector } from "@/lib/underwriting-workbench/stq/profiles/uk-geography";

/** Peril tiers that warrant a line in the dossier. */
const MATERIAL_TIERS = new Set(["HIGH", "VERY HIGH", "EXTREME", "SEVERE"]);

/**
 * Above this share in a single postcode sector, the concentration is worth a
 * line of its own.
 *
 * Lower than the regional trigger on purpose. A quarter of a schedule spread
 * across the North West is a book; a quarter of it inside one postcode sector
 * is a single event, and the two should not need the same number to be worth
 * saying out loud.
 */
const SECTOR_CONCENTRATION_PCT = 15;

/** Flood zones in order of severity, worst last. */
const FLOOD_ZONE_ORDER = ["ZONE 1", "ZONE 2", "ZONE 3"];

function floodSeverity(zone: string | null | undefined): number {
  if (!zone) return -1;
  const z = zone.toUpperCase();
  for (let i = FLOOD_ZONE_ORDER.length - 1; i >= 0; i--) {
    if (z.includes(FLOOD_ZONE_ORDER[i])) return i;
  }
  return -1;
}

/**
 * The town from a composed address, for a label a reader places faster than a
 * postcode sector.
 *
 * Anchored on the postcode rather than counted from the front: the address is
 * composed as street, town, county, postcode, country, but a street may itself
 * contain a comma ("Ajax Works, Bath Road"), and counting forwards then
 * returns the second line of the street as the town. The postcode is the one
 * part that can be identified by its shape, so the town is read backwards from
 * it — county immediately before, town before that.
 */
function townIn(address: string | null): string | null {
  if (!address) return null;
  const parts = address.split(",").map((p) => p.trim()).filter(Boolean);
  const pcIndex = parts.findIndex((p) => /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(p));
  if (pcIndex >= 2) return parts[pcIndex - 2];
  return null;
}

function money(n: number): string {
  return n.toLocaleString("en-GB", { maximumFractionDigits: 0 });
}

function share(part: number, total: number): number {
  return total > 0 ? Math.round((part / total) * 1000) / 10 : 0;
}

function locationEvidence(fileName: string, loc: LocationRecord): EvidenceRef {
  return {
    document: fileName,
    locator: `location ${loc.ref ?? "(no ref)"}${loc.address ? ` — ${loc.address}` : ""}`,
    value: `TIV ${money(loc.tiv ?? 0)}`,
  };
}

export function runExposureAnalysis(ctx: StqContext): ExposureAnalysis {
  const schedule = ctx.intake?.schedules[0];

  if (!schedule || schedule.locations.length === 0) {
    return {
      available: false,
      unavailableReason: schedule
        ? "A schedule of values was supplied but no location rows could be read from it."
        : "No schedule of values was supplied with this submission.",
      totalTiv: 0,
      locationCount: 0,
      topFiveConcentrationPct: null,
      topLocations: [],
      byRegion: [],
      bySector: [],
      byPeril: [],
      perilDataIsSimulated: false,
      insights: [],
    };
  }

  const fileName = schedule.fileName;
  const totalTiv = schedule.summary.totalTiv;
  const locations = schedule.locations;
  const sorted = [...locations].filter((l) => (l.tiv ?? 0) > 0).sort((a, b) => (b.tiv ?? 0) - (a.tiv ?? 0));

  const topLocations: LocationExposure[] = sorted.slice(0, 5).map((l) => ({
    ref: l.ref,
    address: l.address,
    tiv: l.tiv ?? 0,
    sharePct: share(l.tiv ?? 0, totalTiv),
    construction: l.construction,
    occupancy: l.occupancy,
    sprinklered: l.sprinklered,
  }));

  // --- By region -----------------------------------------------------------
  const regionOf = ctx.profile.regionOf;
  const regionMap = new Map<string, { tiv: number; count: number }>();
  for (const l of locations) {
    const region = regionOf ? regionOf(l.address, l.ref) : "Unknown";
    const cur = regionMap.get(region) ?? { tiv: 0, count: 0 };
    cur.tiv += l.tiv ?? 0;
    cur.count += 1;
    regionMap.set(region, cur);
  }
  const byRegion: RegionExposure[] = Array.from(regionMap.entries())
    .map(([region, v]) => ({ region, tiv: v.tiv, sharePct: share(v.tiv, totalTiv), locationCount: v.count }))
    .sort((a, b) => b.tiv - a.tiv);

  // --- By peril ------------------------------------------------------------
  // Only when simulated enrichment was supplied with the pack. Absent it, this
  // section stays empty rather than being inferred from an address.
  const byPeril: PerilExposure[] = [];
  const external = ctx.externalRisk;
  if (external && external.locations.length > 0) {
    const byRef = new Map(external.locations.map((r) => [String(r.location_id).toUpperCase(), r]));
    const perilKeys = new Set<string>();
    for (const rec of external.locations) {
      for (const k of Object.keys(rec)) if (k !== "location_id") perilKeys.add(k);
    }

    for (const peril of Array.from(perilKeys).sort()) {
      const tierGroups = new Map<string, { tiv: number; refs: string[] }>();
      for (const loc of locations) {
        const rec = loc.ref ? byRef.get(loc.ref.toUpperCase()) : undefined;
        const tier = rec?.[peril];
        if (!tier) continue;
        const key = String(tier).toUpperCase();
        const cur = tierGroups.get(key) ?? { tiv: 0, refs: [] };
        cur.tiv += loc.tiv ?? 0;
        cur.refs.push(loc.ref ?? "(no ref)");
        tierGroups.set(key, cur);
      }
      for (const [tier, g] of Array.from(tierGroups.entries())) {
        if (!MATERIAL_TIERS.has(tier)) continue;
        byPeril.push({
          peril: peril.replace(/_/g, " ").replace(/\brisk\b/i, "").trim(),
          tier,
          tiv: g.tiv,
          sharePct: share(g.tiv, totalTiv),
          locationRefs: g.refs,
        });
      }
    }
    byPeril.sort((a, b) => b.tiv - a.tiv);
  }

  // --- By postcode sector --------------------------------------------------
  // The accumulation question, and the one the region rollup cannot answer:
  // two sites four miles apart are one flood and one fire, and a regional view
  // shows them as 2% of the North West.
  const floodByRef = new Map<string, string>();
  if (external) {
    for (const rec of external.locations) {
      const id = String((rec as Record<string, unknown>).location_id ?? "").toUpperCase();
      const zone = (rec as Record<string, unknown>).flood_zone;
      if (id && typeof zone === "string") floodByRef.set(id, zone);
    }
  }

  const sectorMap = new Map<string, { tiv: number; count: number; towns: Set<string>; refs: string[]; flood: string | null; region: string }>();
  for (const l of locations) {
    const sector = postcodeSector(postcodeIn(l.address));
    // A row with no readable postcode is grouped under null and labelled as
    // such. Dropping it would quietly shrink the denominator, and every share
    // on the view would be of a total nobody stated.
    const key = sector ?? "";
    const cur = sectorMap.get(key) ?? { tiv: 0, count: 0, towns: new Set<string>(), refs: [], flood: null, region: ctx.profile.regionOf?.(l.address, l.ref) ?? "Unknown" };
    cur.tiv += l.tiv ?? 0;
    cur.count += 1;
    const town = townIn(l.address);
    if (town) cur.towns.add(town);
    cur.refs.push(l.ref ?? "(no ref)");
    const zone = l.ref ? floodByRef.get(l.ref.toUpperCase()) ?? null : null;
    if (floodSeverity(zone) > floodSeverity(cur.flood)) cur.flood = zone ?? cur.flood;
    sectorMap.set(key, cur);
  }

  const bySector: SectorExposure[] = Array.from(sectorMap.entries())
    .map(([sector, v]) => ({
      sector: sector || null,
      region: v.region,
      tiv: v.tiv,
      sharePct: share(v.tiv, totalTiv),
      locationCount: v.count,
      towns: Array.from(v.towns).sort(),
      floodZone: v.flood,
      locationRefs: v.refs,
    }))
    .sort((a, b) => b.tiv - a.tiv);

  // --- Insights ------------------------------------------------------------
  // Facts and derived insights are kept apart deliberately: "TIV is 485m" and
  // "71% of it sits in five sites" are different kinds of statement, and the
  // second is the one an underwriter acts on.
  const insights: DerivedInsight[] = [];

  insights.push({
    kind: "fact",
    statement: `Total insured value across ${locations.length} location(s) is ${money(totalTiv)}.`,
    evidence: [{ document: fileName, locator: `sum of ${locations.length} location rows`, value: money(totalTiv) }],
  });

  const topFive = schedule.summary.topFiveConcentrationPct;
  if (topFive != null && sorted.length > 1) {
    insights.push({
      kind: topFive >= 60 ? "concern" : "insight",
      statement: `${topFive}% of total insured value sits in the five largest location(s).`,
      evidence: sorted.slice(0, 5).map((l) => locationEvidence(fileName, l)),
    });
  }

  const largest = sorted[0];
  if (largest) {
    const sharePct = share(largest.tiv ?? 0, totalTiv);
    insights.push({
      kind: sharePct >= 25 ? "concern" : "insight",
      statement: `The largest single location${largest.address ? ` (${largest.address})` : ""} represents ${sharePct}% of total insured value at ${money(largest.tiv ?? 0)}.`,
      evidence: [locationEvidence(fileName, largest)],
    });
  }

  // A single postcode sector holding a material share is the accumulation
  // finding, and it is the one the regional rollup cannot produce.
  const topSector = bySector.find((x) => x.sector != null);
  if (topSector && topSector.sharePct >= SECTOR_CONCENTRATION_PCT) {
    insights.push({
      kind: "concern",
      statement:
        `${topSector.sharePct}% of the total sum insured sits in postcode sector ${topSector.sector}` +
        `${topSector.towns.length > 0 ? ` (${topSector.towns.join(", ")})` : ""} across ${topSector.locationCount} location(s)` +
        `${topSector.floodZone ? `, rated ${topSector.floodZone} for flood` : ""}. ` +
        `A postcode sector is about 3,000 addresses, so values inside one are exposed to a single event. ` +
        `Grouped from the postcode in each schedule row — a lookup, not a geocode.`,
      evidence: locations
        .filter((l) => topSector.locationRefs.includes(l.ref ?? "(no ref)"))
        .slice(0, 5)
        .map((l) => locationEvidence(fileName, l)),
    });
  }

  const topRegion = byRegion[0];
  if (topRegion && byRegion.length > 1 && topRegion.sharePct >= 25) {
    insights.push({
      kind: "concern",
      statement: `${topRegion.sharePct}% of total insured value is concentrated in ${topRegion.region} across ${topRegion.locationCount} location(s).`,
      evidence: locations
        .filter((l) => (regionOf ? regionOf(l.address, l.ref) : "Unknown") === topRegion.region)
        .slice(0, 6)
        .map((l) => locationEvidence(fileName, l)),
    });
  }

  for (const p of byPeril.slice(0, 3)) {
    insights.push({
      kind: "concern",
      statement: `${p.sharePct}% of total insured value (${money(p.tiv)}) sits in location(s) rated ${p.tier} for ${p.peril}. Source: ${external?.fileName ?? "enrichment file"} — simulated enrichment data, not a live hazard service.`,
      evidence: [
        {
          document: external?.fileName ?? "enrichment file",
          locator: `locations ${p.locationRefs.slice(0, 6).join(", ")}`,
          value: `${p.peril}: ${p.tier}`,
        },
      ],
    });
  }

  const unsprinklered = schedule.summary.unsprinkleredCount;
  if (unsprinklered > 0) {
    const affected = locations.filter((l) => l.sprinklered === false);
    const unsprinkleredTiv = affected.reduce((s, l) => s + (l.tiv ?? 0), 0);
    insights.push({
      kind: "concern",
      statement: `${unsprinklered} location(s) carrying ${money(unsprinkleredTiv)} (${share(unsprinkleredTiv, totalTiv)}% of TIV) are recorded as unsprinklered.`,
      evidence: affected.slice(0, 6).map((l) => locationEvidence(fileName, l)),
    });
  }

  if (schedule.summary.unparsedRowCount > 0) {
    insights.push({
      kind: "concern",
      statement: `${schedule.summary.unparsedRowCount} row(s) on the schedule could not be read and are excluded from every figure above.`,
      evidence: [{ document: fileName, locator: "unparsed rows", value: String(schedule.summary.unparsedRowCount) }],
    });
  }

  return {
    available: true,
    unavailableReason: null,
    totalTiv,
    locationCount: locations.length,
    topFiveConcentrationPct: topFive,
    topLocations,
    bySector,
    byRegion,
    byPeril,
    perilDataIsSimulated: external?.simulated ?? false,
    insights,
  };
}
