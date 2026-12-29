// Early warning — which insured locations are in the path of an event.
//
// An event feed is matched against the Statement of Values of each bound
// policy, so a claims team knows where a notification is likely before the
// broker's email arrives. Matching is exact on city and state, read from the
// schedule address; a location whose address cannot be read is listed as
// unmatched rather than guessed at.
//
// The feed in this build is a simulated file, and everything derived from it
// says so. Nothing here opens a claim: it produces a watch list, and a person
// decides whether to contact the broker.

import { promises as fs } from "fs";
import path from "path";
import { UnderwritingFile, UwLocation } from "@/lib/claim-workbench/nts/types";
import { ClaimCase, latest } from "@/lib/claim-workbench/nts/store";
import { normaliseRef } from "@/lib/claim-workbench/nts/text";

const FEED = path.join(process.cwd(), "data", "claim-workbench", "nts", "events", "sample-feed.json");

export interface FeedEvent {
  id: string;
  name: string;
  peril: string;
  date: string;
  severity: string;
  areas: { city?: string; state: string }[];
}

export interface ExposedLocation {
  ref: string | null;
  address: string | null;
  tiv: number | null;
  occupancy: string | null;
  sprinklered: boolean | null;
  /** A claim already notified at this location on or after the event date. */
  claimRef: string | null;
}

export interface EventExposure {
  event: FeedEvent;
  policyNumber: string;
  insured: string;
  currency: string;
  perilInsured: boolean;
  exposed: ExposedLocation[];
  totalTiv: number;
  notifiedCount: number;
  /** Locations with no claim yet — where a call to the broker is worth making. */
  awaitingCount: number;
  suggestion: string;
}

export interface EarlyWarningResult {
  simulated: boolean;
  feedNote: string;
  exposures: EventExposure[];
  /** Schedule rows whose address could not be read as "street, city, state, country". */
  unmatchedLocations: { ref: string | null; address: string | null }[];
}

/** City and state from "200 Industrial Rd, New Orleans, LA, USA". Null when the address is not in that form. */
export function cityState(address: string | null): { city: string; state: string } | null {
  if (!address) return null;
  const parts = address.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length < 4) return null;
  const state = parts[parts.length - 2];
  if (!/^[A-Za-z]{2}$/.test(state)) return null;
  return { city: parts[parts.length - 3].toLowerCase(), state: state.toUpperCase() };
}

export async function loadEventFeed(): Promise<{ simulated: boolean; note: string; events: FeedEvent[] }> {
  const raw = JSON.parse(await fs.readFile(FEED, "utf8")) as { _note?: string; simulated?: boolean; events: FeedEvent[] };
  return { simulated: raw.simulated !== false, note: raw._note ?? "", events: raw.events };
}

export function matchEvents(events: FeedEvent[], uw: UnderwritingFile, cases: ClaimCase[], perilMap: Record<string, string[]>): { exposures: EventExposure[]; unmatched: UwLocation[] } {
  const policy = uw.policy;
  const parsed = uw.locations.map((l) => ({ l, where: cityState(l.address) }));
  const unmatched = parsed.filter((p) => !p.where).map((p) => p.l);

  const exposures: EventExposure[] = [];
  for (const event of events) {
    const hit = parsed.filter(
      (p) => p.where && event.areas.some((a) => a.state.toUpperCase() === p.where!.state && (!a.city || a.city.toLowerCase() === p.where!.city))
    );
    if (hit.length === 0) continue;

    const insuredPerils = policy.perils.map((x) => x.toLowerCase());
    const perilInsured = (perilMap[event.peril] ?? [event.peril]).some((x) => insuredPerils.includes(x.toLowerCase()));

    const exposed: ExposedLocation[] = hit.map(({ l }) => {
      const claim = cases.find((c) => {
        const d = latest(c).dossier;
        return (
          d.underwritingFile.policy.policyNumber === policy.policyNumber &&
          d.coverage.location?.ref != null &&
          l.ref != null &&
          normaliseRef(d.coverage.location.ref) === normaliseRef(l.ref) &&
          d.facts.date_of_loss != null &&
          d.facts.date_of_loss >= event.date
        );
      });
      return { ref: l.ref, address: l.address, tiv: l.tiv, occupancy: l.occupancy, sprinklered: l.sprinklered, claimRef: claim?.claimRef ?? null };
    });

    const notifiedCount = exposed.filter((e) => e.claimRef).length;
    const awaitingCount = exposed.length - notifiedCount;
    exposures.push({
      event,
      policyNumber: policy.policyNumber,
      insured: policy.insuredName,
      currency: policy.currency,
      perilInsured,
      exposed,
      totalTiv: exposed.reduce((s, e) => s + (e.tiv ?? 0), 0),
      notifiedCount,
      awaitingCount,
      suggestion: !perilInsured
        ? `${event.peril} is not an insured peril under ${policy.policyNumber}; no claim is expected, but a notification should be checked against the perils if one arrives.`
        : awaitingCount === 0
          ? "Every exposed location already has a claim notified."
          : `${awaitingCount} exposed location(s) have no claim yet. Contact ${policy.broker} to ask whether the insured has suffered damage, and remind them of the ${policy.notificationDays}-day notification condition.`,
    });
  }
  return { exposures: exposures.sort((a, b) => b.totalTiv - a.totalTiv), unmatched };
}
