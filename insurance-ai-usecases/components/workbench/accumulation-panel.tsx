"use client";

import { StatusPill, type StatusTone } from "@/components/workbench/primitives";
import type { SectorExposure } from "@/lib/underwriting-workbench/stq/types";

/**
 * Where the sums insured are stacked, by postcode sector.
 *
 * Property underwriting is spatial and this workbench had no spatial view at
 * all: it could say 29% of the schedule was in the Thames Valley, which is a
 * region the size of four counties. The question an underwriter actually has
 * is what a single event costs, and in this market that is asked by postcode
 * sector — about 3,000 addresses, the scale at which one flood or one fire
 * reaches several sites at once.
 *
 * **It is deliberately not a map.** Drawing pins on an outline of Great
 * Britain would claim a precision this does not have: the sector comes from
 * matching the postcode in the schedule row, not from geocoding it, and a map
 * invites a reader to believe the position is surveyed. A bar has no
 * coordinates to be wrong about.
 *
 * Two encodings, doing two different jobs:
 *
 * - **Length is money.** One hue, more is longer — the safe encoding for
 *   magnitude, and the only thing the eye has to compare.
 * - **Flood zone is a labelled pill**, never the bar's colour. Colouring the
 *   bars by zone would put two variables on one channel and leave a reader
 *   unable to tell a large low-risk site from a small high-risk one. The zone
 *   also carries its words, so it is never colour alone.
 *
 * A sector whose flood zone nobody supplied says so. It is not Zone 1, and
 * rendering it as though it were would be the reassuring default this
 * workbench exists to refuse.
 */

/** Flood zone to a tone, on the severity the Environment Agency's zones carry. */
function floodTone(zone: string | null): StatusTone {
  if (!zone) return "unknown";
  const z = zone.toUpperCase();
  if (z.includes("ZONE 3")) return "alert";
  if (z.includes("ZONE 2")) return "warn";
  if (z.includes("ZONE 1")) return "good";
  return "unknown";
}

function money(n: number): string {
  return `£${Math.round(n).toLocaleString("en-GB")}`;
}

export function AccumulationPanel({
  sectors,
  totalTiv,
  perilDataIsSimulated,
  max = 10,
}: {
  sectors: SectorExposure[];
  totalTiv: number;
  perilDataIsSimulated: boolean;
  max?: number;
}) {
  if (sectors.length === 0) {
    return (
      <p className="text-xs leading-relaxed text-wb-ink-muted">
        No schedule row carried a readable postcode, so accumulation by sector could not be grouped. This is not the
        same as no accumulation — it is an unanswered question, and it stays unanswered until the schedule carries
        postcodes.
      </p>
    );
  }

  const shown = sectors.slice(0, max);
  const rest = sectors.slice(max);
  // The scale is set by the largest sector, not by the total: at a 28% top
  // sector every bar against a 100% scale is a sliver, and the comparison the
  // panel exists for stops being readable.
  const scale = Math.max(...sectors.map((s) => s.tiv), 1);

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {shown.map((s) => (
          <div key={s.sector ?? "(none)"} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-3">
            <span className="font-mono text-[11px] font-semibold">{s.sector ?? "No postcode"}</span>
            <div className="flex items-center gap-2">
              <div className="h-5 flex-1 overflow-hidden rounded-[4px] bg-wb-canvas">
                <div
                  className="h-full rounded-[4px] bg-wb-accent"
                  style={{ width: `${Math.max((s.tiv / scale) * 100, 1.5)}%` }}
                />
              </div>
              <span className="w-10 shrink-0 text-right text-[11px] font-semibold tabular-nums">{s.sharePct}%</span>
            </div>
            <div className="flex items-center justify-end gap-2">
              <span className="hidden text-[11px] text-wb-ink-muted sm:inline">
                {s.towns.length > 0 ? s.towns.join(", ") : s.region}
                {s.locationCount > 1 && ` · ${s.locationCount} sites`}
              </span>
              <StatusPill tone={floodTone(s.floodZone)} title={s.floodZone ?? "No flood zone was supplied for this sector."}>
                {s.floodZone ?? "Flood zone not supplied"}
              </StatusPill>
            </div>
          </div>
        ))}
      </div>

      {rest.length > 0 && (
        <p className="text-[11px] text-wb-ink-muted">
          {rest.length} further sector(s) hold {Math.round(rest.reduce((t, s) => t + s.sharePct, 0) * 10) / 10}% of the
          schedule, none above {Math.max(...rest.map((s) => s.sharePct))}%.
        </p>
      )}

      {/* The limits, below the view rather than behind it. A concentration
          view that looks like a hazard model is one that gets used as one. */}
      <p className="border-t border-wb-line pt-2 text-[10px] leading-relaxed text-wb-ink-muted">
        Grouped from the postcode in each schedule row — a lookup, not a geocode. A sector is about 3,000 addresses; a
        location&apos;s real flood position turns on a few metres of elevation, which a postcode cannot see.
        {perilDataIsSimulated && " Flood zones are simulated enrichment supplied with the pack, not the Environment Agency's flood map."}
        {` Total sum insured ${money(totalTiv)}.`}
      </p>
    </div>
  );
}
