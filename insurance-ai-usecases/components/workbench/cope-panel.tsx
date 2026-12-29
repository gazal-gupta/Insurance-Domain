"use client";

import { StatusPill, type StatusTone } from "@/components/workbench/primitives";
import { EvidenceTrigger } from "@/components/workbench/evidence-drawer";
import type { CopeProfile } from "@/lib/underwriting-workbench/stq/types";

/**
 * Construction, Occupancy, Protection, Exposure — account and location level.
 *
 * Every figure here was already parsed by the schedule reader or already
 * computed by exposure analysis; this panel groups and counts, it does not
 * infer. "Not stated" is its own bar in the mix rather than being folded into
 * whatever type has the most rows — a mix that reads 100% classified when a
 * third of the schedule never said what it was would be the reassuring
 * default this workbench exists to refuse.
 */

function money(n: number): string {
  return `£${Math.round(n).toLocaleString("en-GB")}`;
}

function floodTone(zone: string | null): StatusTone {
  if (!zone) return "unknown";
  const z = zone.toUpperCase();
  if (z.includes("ZONE 3")) return "alert";
  if (z.includes("ZONE 2")) return "warn";
  if (z.includes("ZONE 1")) return "good";
  return "unknown";
}

function MixBar({ mix }: { mix: { name: string; value: number }[] }) {
  if (mix.length === 0) return <p className="text-xs text-wb-ink-muted">No schedule to profile.</p>;
  const known = mix.filter((m) => m.name !== "Not stated").sort((a, b) => b.value - a.value);
  const notStated = mix.find((m) => m.name === "Not stated");
  const total = mix.reduce((n, m) => n + m.value, 0) || 1;
  // Scaled against the largest *known* category, never against "Not stated" —
  // an unclassified bucket that happens to be the biggest in the schedule
  // must not shrink every real category down to fit beside it on the same
  // bar. It gets its own row below instead, so it never visually competes
  // with what is actually known.
  const scale = Math.max(...known.map((m) => m.value), 1);

  return (
    <div className="space-y-2">
      <div className="space-y-1.5">
        {known.length === 0 && <p className="text-[11px] italic text-wb-unknown">Nothing classified.</p>}
        {known.slice(0, 6).map((m) => (
          <div key={m.name} className="grid grid-cols-[8rem_1fr_auto] items-center gap-2">
            <span className="truncate text-[11px] font-medium">{m.name}</span>
            <div className="h-4 overflow-hidden rounded-[4px] bg-wb-canvas">
              <div
                className="h-full rounded-[4px] bg-wb-accent"
                style={{ width: `${Math.max((m.value / scale) * 100, 1.5)}%` }}
              />
            </div>
            <span className="w-24 shrink-0 text-right text-[11px] tabular-nums text-wb-ink-muted">{money(m.value)}</span>
          </div>
        ))}
      </div>
      {notStated && notStated.value > 0 && (
        <div className="flex items-center justify-between gap-2 rounded-md border border-dashed border-wb-unknown px-2 py-1.5">
          <span className="text-[11px] italic text-wb-unknown">Not stated</span>
          <span className="text-[11px] tabular-nums text-wb-unknown">
            {money(notStated.value)} · {Math.round((notStated.value / total) * 100)}% of TIV
          </span>
        </div>
      )}
    </div>
  );
}

export function CopePanel({ cope, max = 8 }: { cope: CopeProfile; max?: number }) {
  if (!cope.available) {
    return (
      <p className="px-5 py-6 text-sm text-wb-ink-muted">
        {cope.unavailableReason ?? "No COPE profile could be produced for this submission."}
      </p>
    );
  }

  const shown = cope.locations.slice(0, max);
  const rest = cope.locations.length - shown.length;

  return (
    <div className="space-y-5 px-5 py-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-wb-ink-muted">Construction, by TIV</p>
          <MixBar mix={cope.account.constructionMix} />
        </div>
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-wb-ink-muted">Occupancy, by TIV</p>
          <MixBar mix={cope.account.occupancyMix} />
        </div>
      </div>

      <div className="flex flex-wrap gap-4 border-t border-wb-line pt-3 text-xs">
        <span>
          <span className="font-semibold">Sprinklered: </span>
          {cope.account.protectionSummary.sprinkleredPct != null ? `${cope.account.protectionSummary.sprinkleredPct}%` : "unknown"} of TIV
          {cope.account.protectionSummary.unknownPct > 0 && ` (${cope.account.protectionSummary.unknownPct}% not stated)`}
        </span>
        <span>
          <span className="font-semibold">Flood-exposed (Zone 2/3): </span>
          {cope.account.exposureSummary.floodExposedPct != null ? `${cope.account.exposureSummary.floodExposedPct}%` : "not supplied"} of TIV
        </span>
        <span>
          <span className="font-semibold">Total TIV: </span>
          {money(cope.account.exposureSummary.totalTiv)}
        </span>
      </div>

      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-wb-ink-muted">
          By location ({cope.locations.length})
        </p>
        <ul className="divide-y divide-wb-line">
          {shown.map((l, i) => (
            <li key={l.ref ?? i} className="flex items-center justify-between gap-3 py-2">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-medium">{l.address ?? l.ref ?? "(no address)"}</p>
                <EvidenceTrigger
                  evidence={l.evidence}
                  label={`${l.construction ?? "Not stated"} · ${l.occupancy ?? "Not stated"} · ${l.protection.sprinklered == null ? "Sprinklers not stated" : l.protection.sprinklered ? "Sprinklered" : "Not sprinklered"}`}
                  className="mt-0.5 text-left text-[11px] text-wb-ink-muted underline decoration-dotted underline-offset-2 hover:text-wb-ink"
                />
              </div>
              <span className="shrink-0 text-[11px] tabular-nums text-wb-ink-muted">
                {money(l.exposure.tiv)} · {l.exposure.sharePct}%
              </span>
              <StatusPill tone={floodTone(l.exposure.floodZone)}>{l.exposure.floodZone ?? "No flood zone"}</StatusPill>
            </li>
          ))}
        </ul>
        {rest > 0 && (
          <p className="mt-2 text-[11px] text-wb-ink-muted">{rest} further location(s) not shown.</p>
        )}
      </div>
    </div>
  );
}
