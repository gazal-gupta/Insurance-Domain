import { loadEventFeed, matchEvents } from "@/lib/claim-workbench/nts/early-warning";
import { loadUnderwritingFile } from "@/lib/claim-workbench/nts/underwriting-file";
import { loadNtsConfig } from "@/lib/claim-workbench/nts/sample-pack";
import { caseStore } from "@/lib/claim-workbench/nts/store";

export const dynamic = "force-dynamic";

/** Bound policies with a Statement of Values to match events against. One, in this build. */
const POLICIES = ["POL-2026-0001"];

export async function GET() {
  try {
    const [feed, config, cases] = await Promise.all([loadEventFeed(), loadNtsConfig(), caseStore.list()]);
    const exposures = [];
    const unmatched: { ref: string | null; address: string | null }[] = [];
    for (const policyNumber of POLICIES) {
      const uw = await loadUnderwritingFile(policyNumber);
      const result = matchEvents(feed.events, uw, cases, config.causePerils);
      exposures.push(...result.exposures);
      unmatched.push(...result.unmatched.map((l) => ({ ref: l.ref, address: l.address })));
    }
    const matchedIds = new Set(exposures.map((e) => e.event.id));
    return Response.json({
      simulated: feed.simulated,
      feedNote: feed.note,
      exposures,
      unmatchedLocations: unmatched,
      eventsWithoutExposure: feed.events.filter((e) => !matchedIds.has(e.id)).map((e) => ({ id: e.id, name: e.name, date: e.date })),
    });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
