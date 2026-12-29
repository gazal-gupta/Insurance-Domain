"use client";

/**
 * Marine cargo, drawn from the stored analysis: what moves and how, every lane
 * against its conveyance limit and the restricted-territory list, and stock
 * at each warehouse against the location limit. Nothing is recomputed here.
 */

import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/workbench/primitives";
import { ChartCard, Donut, HBarChart, fmtMoney } from "@/components/workbench/charts";
import type { RiskDossier } from "@/lib/underwriting-workbench/stq/types";
import { MODE_LABEL } from "@/lib/underwriting-workbench/stq/cargo";

const TABLE = "w-full text-[12px] [&_td]:px-2 [&_th]:px-2 [&_td:first-child]:pl-0 [&_th:first-child]:pl-0";

export function CargoTab({ d }: { d: RiskDossier }) {
  const c = d.cargo;
  if (!c) {
    return <p className="mt-5 rounded-xl border border-wb-line bg-wb-surface p-5 text-sm text-wb-ink-muted">This run carries no cargo analysis.</p>;
  }
  const tile = (label: string, value: string, hint?: string) => (
    <div className="rounded-xl border border-wb-line bg-wb-surface px-4 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-wb-ink-muted">{label}</p>
      <p className="mt-1 text-[18px] font-semibold tabular-nums">{value}</p>
      {hint && <p className="text-[11px] text-wb-ink-muted">{hint}</p>}
    </div>
  );

  return (
    <div className="mt-5 space-y-5">
      {c.headlines.length > 0 && (
        <section className={cn("rounded-xl border px-4 py-3", c.breaches.length > 0 ? "border-wb-warn bg-wb-warn-surface" : "border-wb-accent bg-wb-accent-surface")}>
          <h3 className="text-[13px] font-semibold">The cargo account in brief</h3>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[13px]">
            {c.headlines.map((h) => <li key={h}>{h}</li>)}
          </ul>
        </section>
      )}
      {!c.available && <p className="rounded-xl border border-wb-line bg-wb-surface p-5 text-sm text-wb-ink-muted">{c.unavailableReason}</p>}

      {c.available && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {tile("Annual sendings", fmtMoney(c.totals.annualSendings), `${c.totals.transits} transit lane(s)`)}
            {tile("Largest in one conveyance", c.totals.largestConveyance ? fmtMoney(c.totals.largestConveyance.value) : "Not stated", c.totals.largestConveyance ? `${c.totals.largestConveyance.ref ?? "A lane"}, by ${MODE_LABEL[c.totals.largestConveyance.mode].toLowerCase()}` : "No lane states one")}
            {tile("Theft-attractive goods", c.totals.theftAttractiveSharePct != null ? `${c.totals.theftAttractiveSharePct}%` : "—", "of annual sendings")}
            {tile("Lanes or locations over our limits", String(c.breaches.length), c.breaches.length === 0 ? "Everything within limits" : `${c.breaches.filter((b) => b.kind === "route").length} through a restricted territory`)}
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <ChartCard title="Annual sendings by conveyance" source={`${c.document}, conveyance and annual sendings columns.`}>
              <Donut slices={c.byMode.map((m) => ({ label: m.label, value: m.sendings }))} />
            </ChartCard>
            <ChartCard title="Largest in one conveyance, against our limit" source={`${c.document}; limits from the line's cargo settings in Admin Studio.`}>
              <ul className="space-y-2 text-[12px]">
                {c.byMode.map((m) => {
                  const over = m.maxConveyance != null && m.limit != null && m.maxConveyance > m.limit;
                  const top = Math.max(m.maxConveyance ?? 0, m.limit ?? 0, 1);
                  return (
                    <li key={m.mode}>
                      <div className="flex justify-between">
                        <span className="font-medium">{m.label}</span>
                        <span className={cn("tabular-nums", over && "font-semibold text-wb-alert")}>
                          {m.maxConveyance != null ? fmtMoney(m.maxConveyance) : "Not stated"} {m.limit != null ? `of ${fmtMoney(m.limit)} limit` : "(no limit for this conveyance)"}
                        </span>
                      </div>
                      <div className="relative mt-1 h-2.5 rounded-[3px] bg-wb-canvas">
                        <span className={cn("absolute inset-y-0 left-0 rounded-[3px]", over ? "bg-wb-alert" : "bg-wb-accent")} style={{ width: `${((m.maxConveyance ?? 0) / top) * 100}%` }} />
                        {m.limit != null && <span className="absolute -inset-y-1 w-0.5 bg-wb-ink" style={{ left: `${(m.limit / top) * 100}%` }} title={`Limit ${fmtMoney(m.limit)}`} aria-hidden />}
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-[11px] text-wb-ink-muted">The dark mark is our limit for that conveyance; a bar past it is a single loss larger than we agreed to carry.</p>
            </ChartCard>
          </div>

          <ChartCard title="Every transit lane" source={`${c.document}: one row per lane, as declared.`}>
            <div className="overflow-x-auto">
              <table className={cn(TABLE, "min-w-[860px]")}>
                <thead className="text-left text-[10px] uppercase tracking-wider text-wb-ink-muted">
                  <tr>
                    <th className="py-1 font-semibold">Lane</th>
                    <th className="py-1 font-semibold">Route</th>
                    <th className="py-1 font-semibold">Conveyance</th>
                    <th className="py-1 font-semibold">Goods and packing</th>
                    <th className="py-1 text-right font-semibold">Annual sendings</th>
                    <th className="py-1 text-right font-semibold">Any one conveyance</th>
                    <th className="py-1 font-semibold">Against our rules</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-wb-line">
                  {c.transits.map((t) => (
                    <tr key={t.locator}>
                      <td className="py-1.5">
                        <span className="font-medium">{t.ref ?? "—"}</span>
                        <span className="block text-[10px] text-wb-ink-muted">{t.locator}</span>
                      </td>
                      <td className="py-1.5">
                        {t.origin ?? "?"} → {t.destination ?? "?"}
                        {t.via.length > 0 && <span className="block text-[11px] text-wb-ink-muted">via {t.via.join(", ")}</span>}
                      </td>
                      <td className="py-1.5">{MODE_LABEL[t.mode]}{t.modeRaw && MODE_LABEL[t.mode].toLowerCase() !== t.modeRaw.toLowerCase() ? <span className="block text-[11px] text-wb-ink-muted">{t.modeRaw}</span> : null}</td>
                      <td className="py-1.5">
                        {t.commodity ?? "Not stated"}
                        <span className="block text-[11px] text-wb-ink-muted">{t.packing ?? "Packing not stated"}</span>
                      </td>
                      <td className="py-1.5 text-right tabular-nums">{t.annualSendings != null ? fmtMoney(t.annualSendings) : "—"}</td>
                      <td className={cn("py-1.5 text-right tabular-nums", t.overLimit && "font-semibold text-wb-alert")}>
                        {t.maxConveyance != null ? fmtMoney(t.maxConveyance) : "Not stated"}
                        {t.limit != null && <span className="block text-[10px] font-normal text-wb-ink-muted">limit {fmtMoney(t.limit)}</span>}
                      </td>
                      <td className="space-y-1 py-1.5">
                        {t.restricted.length > 0 && <StatusPill tone="alert">Restricted territory: {t.restricted.join(", ")}</StatusPill>}
                        {t.overLimit && <StatusPill tone="alert">Over conveyance limit</StatusPill>}
                        {t.maxConveyance == null && <StatusPill tone="unknown">No conveyance value (MC-3)</StatusPill>}
                        {t.theftAttractive && <StatusPill tone="warn">Theft-attractive</StatusPill>}
                        {t.poorPacking && <StatusPill tone="warn">Exposed packing</StatusPill>}
                        {t.restricted.length === 0 && !t.overLimit && t.maxConveyance != null && !t.theftAttractive && !t.poorPacking && <StatusPill tone="good">Within our rules</StatusPill>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ChartCard>
        </>
      )}

      <ChartCard title="Stock at each location" source={c.stock.document ? `${c.stock.document}, read as a schedule; the location limit from Admin Studio.` : "No stock locations schedule was supplied."}>
        {!c.stock.available ? (
          <p className="text-[12px] text-wb-ink-muted">No stock locations schedule was supplied, so accumulation at a warehouse could not be tested.</p>
        ) : (
          <>
            <HBarChart items={(c.stock.items ?? []).map((l) => ({ label: l.ref ?? l.address ?? "Location", value: l.value, note: l.address ?? undefined }))} />
            <p className="mb-2 mt-3 text-[12px]">
              {c.stock.locations} location(s), {fmtMoney(c.stock.totalStock)} of stock in all; our limit at one location is {fmtMoney(c.stock.limit)}.
            </p>
            {c.stock.overLimit.length === 0 ? (
              <StatusPill tone="good">No location holds more than our limit</StatusPill>
            ) : (
              <ul className="space-y-1 text-[12px]">
                {c.stock.overLimit.map((l) => (
                  <li key={`${l.ref}-${l.address}`} className="flex flex-wrap items-center gap-2">
                    <StatusPill tone="alert">Over limit</StatusPill>
                    <span className="font-medium">{l.ref ?? "A location"}</span>
                    <span className="text-wb-ink-muted">{l.address}</span>
                    <span className="tabular-nums">{fmtMoney(l.value)}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 text-[11px] text-wb-ink-muted">Flood and accumulation by postcode sector for these locations are on the Dossier tab, read the same way as a property schedule.</p>
          </>
        )}
      </ChartCard>

      {c.warnings.length > 0 && (
        <ul className="list-disc space-y-0.5 pl-5 text-[12px] text-wb-ink-muted">
          {c.warnings.map((w) => <li key={w}>{w}</li>)}
        </ul>
      )}
    </div>
  );
}
