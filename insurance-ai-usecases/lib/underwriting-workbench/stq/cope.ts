// COPE — Construction, Occupancy, Protection, Exposure.
//
// Not a new extraction. Every figure here was already parsed by the schedule
// reader (construction, occupancy, sprinklered) or already computed by
// exposure.ts (TIV, sector, flood zone) — this file only groups and counts
// them, at account level and per location. A construction or occupancy type
// the schedule did not state is its own bucket, "Not stated", counted rather
// than silently dropped or defaulted: a mix that looks 100% classified when a
// third of the schedule never said what it was would be the reassuring
// default this workbench exists to refuse.

import { AccountCope, CopeProfile, ExposureAnalysis, LocationCope, StqContext } from "@/lib/underwriting-workbench/stq/types";

const NOT_STATED = "Not stated";

function bucket(mix: Map<string, number>, key: string | null, weight: number): void {
  const k = key && key.trim() ? key.trim() : NOT_STATED;
  mix.set(k, (mix.get(k) ?? 0) + weight);
}

function toSortedList(mix: Map<string, number>): { name: string; value: number }[] {
  return Array.from(mix.entries())
    .map(([name, value]) => ({ name, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value);
}

/**
 * Runs the COPE profile.
 *
 * Reads the same parsed schedule `exposure.ts` already read, plus the sector
 * flood zones it already computed — nothing here re-parses a document or
 * calls a model.
 */
export function runCope(ctx: StqContext, exposure: ExposureAnalysis): CopeProfile {
  const schedule = ctx.intake?.schedules[0];
  if (!schedule || schedule.locations.length === 0) {
    return {
      available: false,
      unavailableReason: "No schedule of values was supplied, so construction, occupancy and protection cannot be profiled.",
      account: {
        constructionMix: [],
        occupancyMix: [],
        protectionSummary: { sprinkleredPct: null, unknownPct: 100 },
        exposureSummary: { totalTiv: 0, floodExposedPct: null, topSector: null },
      },
      locations: [],
    };
  }

  // Sector → flood zone, built once from exposure.ts's own accumulation — the
  // same lookup the accumulation panel reads, not a second geography pass.
  const floodBySectorRef = new Map<string, string | null>();
  for (const sector of exposure.bySector) {
    for (const ref of sector.locationRefs) floodBySectorRef.set(ref, sector.floodZone);
  }

  const totalTiv = schedule.summary.totalTiv || exposure.totalTiv;
  const constructionMix = new Map<string, number>();
  const occupancyMix = new Map<string, number>();
  let sprinkleredTiv = 0;
  let unsprinkleredTiv = 0;
  let sprinklerUnknownTiv = 0;
  let floodExposedTiv = 0;
  let floodKnownTiv = 0;

  const locations: LocationCope[] = schedule.locations.map((l) => {
    const tiv = l.tiv ?? 0;
    bucket(constructionMix, l.construction, tiv);
    bucket(occupancyMix, l.occupancy, tiv);
    if (l.sprinklered === true) sprinkleredTiv += tiv;
    else if (l.sprinklered === false) unsprinkleredTiv += tiv;
    else sprinklerUnknownTiv += tiv;

    const refKey = l.ref ?? "(no ref)";
    const floodZone = floodBySectorRef.get(refKey) ?? null;
    if (floodZone) {
      floodKnownTiv += tiv;
      if (floodZone.toUpperCase().includes("ZONE 2") || floodZone.toUpperCase().includes("ZONE 3")) {
        floodExposedTiv += tiv;
      }
    }

    return {
      ref: l.ref,
      address: l.address,
      construction: l.construction,
      occupancy: l.occupancy,
      protection: { sprinklered: l.sprinklered },
      exposure: {
        tiv,
        sharePct: totalTiv > 0 ? Math.round((tiv / totalTiv) * 1000) / 10 : 0,
        floodZone,
      },
      evidence: [
        { document: schedule.fileName, locator: `location ${l.ref ?? "(no ref)"}, construction`, value: l.construction ?? NOT_STATED },
        { document: schedule.fileName, locator: `location ${l.ref ?? "(no ref)"}, occupancy`, value: l.occupancy ?? NOT_STATED },
        {
          document: schedule.fileName,
          locator: `location ${l.ref ?? "(no ref)"}, sprinklers`,
          value: l.sprinklered == null ? NOT_STATED : l.sprinklered ? "Sprinklered" : "Not sprinklered",
        },
      ],
    };
  });

  const knownSprinklerTiv = sprinkleredTiv + unsprinkleredTiv;
  const account: AccountCope = {
    constructionMix: toSortedList(constructionMix),
    occupancyMix: toSortedList(occupancyMix),
    protectionSummary: {
      sprinkleredPct: knownSprinklerTiv > 0 ? Math.round((sprinkleredTiv / knownSprinklerTiv) * 100) : null,
      unknownPct: totalTiv > 0 ? Math.round((sprinklerUnknownTiv / totalTiv) * 100) : 100,
    },
    exposureSummary: {
      totalTiv,
      // Null rather than 0 when no location carried a flood zone at all —
      // "nobody told us" and "nothing is flood-exposed" are different facts,
      // the same distinction accumulation-panel.tsx already draws.
      floodExposedPct: floodKnownTiv > 0 ? Math.round((floodExposedTiv / totalTiv) * 100) : null,
      topSector: exposure.bySector[0]?.sector ?? null,
    },
  };

  return { available: true, unavailableReason: null, account, locations };
}
