"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CircleAlert, CloudLightning, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppHeader } from "@/components/claim-workbench/panels/app-header";
import { fmtMoney, Pill } from "@/components/claim-workbench/panels/nts-dossier";
import type { PortfolioSummary } from "@/lib/claim-workbench/nts/portfolio";
import type { EventExposure } from "@/lib/claim-workbench/nts/early-warning";

interface EarlyWarning {
  simulated: boolean;
  feedNote: string;
  exposures: EventExposure[];
  unmatchedLocations: { ref: string | null; address: string | null }[];
  eventsWithoutExposure: { id: string; name: string; date: string }[];
}

function Tile({ name, value, hint, tone }: { name: string; value: string; hint?: string; tone?: "warn" }) {
  return (
    <div className={cn("rounded-lg border bg-white px-3 py-2.5", tone === "warn" ? "border-amber-300" : "border-slate-200")}>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{name}</p>
      <p className="mt-0.5 text-base font-semibold text-slate-900">{value}</p>
      {hint && <p className="text-[11px] text-slate-500">{hint}</p>}
    </div>
  );
}

export default function ClaimsPortfolioPage() {
  const [p, setP] = useState<PortfolioSummary | null>(null);
  const [ew, setEw] = useState<EarlyWarning | null>(null);
  const [asOf, setAsOf] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (date?: string) => {
    try {
      const [a, b] = await Promise.all([
        fetch(`/api/claim-workbench/nts/cases${date ? `?as_of=${date}` : ""}`).then((r) => r.json()),
        fetch("/api/claim-workbench/nts/early-warning").then((r) => r.json()),
      ]);
      if (a.error) throw new Error(a.error);
      setP(a);
      setAsOf(a.asOf);
      setEw(b.error ? null : b);
      setError(b.error ? `Early warning: ${b.error}` : null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const cur = p?.currency ?? "USD";

  return (
    <main className="min-h-screen bg-slate-50">
      <AppHeader active="nts-portfolio" />
      <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0A7A8C]">Claims manager</p>
            <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">Portfolio and early warning</h1>
            <p className="mt-1 max-w-3xl text-sm text-slate-600">Every stored case at its current dossier version and gate state. Totals are sums of the figures on the cases; nothing is estimated.</p>
          </div>
          <label className="text-xs text-slate-600">
            Ageing as at{" "}
            <input type="date" className="ml-1 rounded-md border border-slate-300 px-2 py-1 text-xs" value={asOf} onChange={(e) => { setAsOf(e.target.value); if (e.target.value) load(e.target.value); }} />
          </label>
        </header>

        {error && (
          <div role="alert" className="flex gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900"><CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}</div>
        )}
        {!p && !error && <p className="flex items-center gap-2 text-sm text-slate-600"><Loader2 className="size-4 animate-spin" aria-hidden /> Loading…</p>}

        {p && (
          <>
            {p.asOfNote && <p className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-600">{p.asOfNote}</p>}
            {p.syntheticCount > 0 && <p className="text-[11px] text-slate-500">{p.syntheticCount} of {p.counts.total} case(s) are synthetic sample data.{p.mixedCurrencies ? " Cases are in more than one currency; totals are not converted." : ""}</p>}

            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              <Tile name="Open claims" value={String(p.counts.open)} hint={`${p.counts.closed} closed`} />
              <Tile name="Coverage queries open" value={String(p.counts.coverageQueries)} tone={p.counts.coverageQueries ? "warn" : undefined} />
              <Tile name="Past coverage-position date" value={String(p.counts.overdue)} hint="no coverage decision recorded" tone={p.counts.overdue ? "warn" : undefined} />
              <Tile name="Awaiting an approval" value={String(p.counts.awaitingApproval)} hint={`${p.counts.withSiu} with SIU · ${p.counts.feedbackPending} feedback unreleased`} />
              <Tile name="Claimed" value={fmtMoney(p.totals.claimed, cur)} hint="open claims, 100%" />
              <Tile name="Reserve supported" value={fmtMoney(p.totals.recommendedReserve, cur)} hint={`approved ${fmtMoney(p.totals.approvedReserve, cur)}`} />
              <Tile name="Outstanding" value={fmtMoney(p.totals.outstanding, cur)} hint={`our share ${fmtMoney(p.totals.ourShareOutstanding, cur)}`} />
              <Tile name="Paid" value={fmtMoney(p.totals.paid, cur)} hint={`reinsurance recoverable ${fmtMoney(p.totals.reinsuranceRecoverable, cur)}`} />
            </div>

            <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm font-semibold text-slate-900">Leakage identified <span className="font-normal text-slate-500">— {fmtMoney(p.leakage.total, cur)} claimed but not supported by the documents</span></p>
              <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
                <Tile name="Duplicated lines" value={fmtMoney(p.leakage.duplicates, cur)} />
                <Tile name="Average (under-insurance)" value={fmtMoney(p.leakage.average, cur)} />
                <Tile name="Unallocated lines" value={fmtMoney(p.leakage.unallocated, cur)} hint="held out pending allocation" />
                <Tile name="Above sum insured" value={fmtMoney(p.leakage.limits, cur)} />
              </div>
              <p className="mt-2 text-[11px] text-slate-500">The difference between what was presented and what the checks support, before the deductible. Unallocated lines may yet be payable.</p>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
              <p className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900">Cases</p>
              {p.rows.length === 0 ? (
                <p className="px-4 py-4 text-xs text-slate-500">No cases yet. <Link className="text-[#0A7A8C]" href="/notification-to-settlement">Open one</Link>.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[980px] text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-left text-[10px] uppercase tracking-wide text-slate-400">
                        <th className="px-4 py-2 font-semibold">Claim</th>
                        <th className="px-2 font-semibold">State</th>
                        <th className="px-2 text-right font-semibold">Claimed</th>
                        <th className="px-2 text-right font-semibold">Reserve</th>
                        <th className="px-2 text-right font-semibold">Paid</th>
                        <th className="px-2 text-right font-semibold">Leakage</th>
                        <th className="px-2 text-right font-semibold">Days open</th>
                        <th className="px-2 font-semibold">Waiting on</th>
                        <th className="px-4 font-semibold">Signals</th>
                      </tr>
                    </thead>
                    <tbody>
                      {p.rows.map((r) => (
                        <tr key={r.claimRef} className="border-b border-slate-100 align-top hover:bg-slate-50">
                          <td className="px-4 py-2">
                            <Link href={`/notification-to-settlement/case/${encodeURIComponent(r.claimRef)}`} className="font-semibold text-[#0D2B54] hover:underline">{r.claimRef}</Link>
                            <p className="text-[11px] text-slate-500">{r.cause} · {r.location} · v{r.version}</p>
                          </td>
                          <td className="px-2"><Pill value={r.state} /></td>
                          <td className="px-2 text-right tabular-nums">{fmtMoney(r.claimed)}</td>
                          <td className="px-2 text-right tabular-nums">{fmtMoney(r.approvedReserve ?? r.recommendedReserve)}<p className="text-[11px] text-slate-500">{r.approvedReserve != null ? "approved" : "recommended"}</p></td>
                          <td className="px-2 text-right tabular-nums">{fmtMoney(r.paid)}</td>
                          <td className="px-2 text-right tabular-nums">{fmtMoney(r.leakage)}</td>
                          <td className={cn("px-2 text-right tabular-nums", r.overdue && "font-semibold text-red-700")}>{r.daysOpen ?? "—"}<p className="text-[11px] font-normal text-slate-500">position due {r.coveragePositionDue ?? "—"}</p></td>
                          <td className="px-2 text-slate-700">{r.waitingOn}</td>
                          <td className="px-4">
                            <div className="flex flex-wrap gap-1">
                              <Pill value={r.triageBand} />
                              {r.triggeredCount > 0 && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700">{r.triggeredCount} trigger(s)</span>}
                              {r.fraudScore > 0 && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700">fraud {r.fraudScore}</span>}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {ew && (
          <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-4 py-3">
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-900"><CloudLightning className="size-4 text-[#0A7A8C]" aria-hidden /> Early warning — events against insured locations</p>
              {ew.simulated && <p className="mt-1 rounded-md bg-amber-50 px-2 py-1 text-[11px] text-amber-900 ring-1 ring-amber-200">Simulated event feed. These events are invented; no weather or catastrophe service is connected.</p>}
            </div>
            <ul className="divide-y divide-slate-100">
              {ew.exposures.map((e) => (
                <li key={`${e.event.id}-${e.policyNumber}`} className="px-4 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-900">{e.event.name} <span className="font-normal text-slate-500">· {e.event.date} · {e.event.severity}</span></p>
                      <p className="text-[11px] text-slate-500">{e.insured} · {e.policyNumber} · {e.exposed.length} location(s) exposed · {fmtMoney(e.totalTiv, e.currency)} insured value</p>
                    </div>
                    <div className="flex gap-1.5">
                      <span className={cn("rounded-full px-2 py-0.5 text-[11px]", e.perilInsured ? "bg-amber-50 text-amber-900" : "bg-slate-100 text-slate-600")}>{e.perilInsured ? "peril insured" : "peril not insured"}</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700">{e.notifiedCount} notified · {e.awaitingCount} not yet</span>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-700">{e.suggestion}</p>
                  <ul className="mt-2 grid gap-1 text-[11px] text-slate-600 sm:grid-cols-2">
                    {e.exposed.map((l) => (
                      <li key={l.ref ?? l.address} className="flex justify-between gap-2 rounded bg-slate-50 px-2 py-1">
                        <span><span className="font-medium text-slate-800">{l.ref}</span> {l.address}</span>
                        <span className="shrink-0">
                          {fmtMoney(l.tiv)}
                          {l.claimRef ? <Link className="ml-2 font-medium text-[#0A7A8C]" href={`/notification-to-settlement/case/${encodeURIComponent(l.claimRef)}`}>{l.claimRef}</Link> : <span className="ml-2 text-amber-700">no claim yet</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
              {ew.exposures.length === 0 && <li className="px-4 py-4 text-xs text-slate-500">No event in the feed touches an insured location.</li>}
            </ul>
            <div className="border-t border-slate-100 px-4 py-3 text-[11px] text-slate-500">
              {ew.eventsWithoutExposure.length > 0 && <p>No insured location affected: {ew.eventsWithoutExposure.map((x) => `${x.name} (${x.date})`).join("; ")}.</p>}
              {ew.unmatchedLocations.length > 0 && <p className="mt-1">Could not be matched because the schedule address is incomplete: {ew.unmatchedLocations.map((l) => `${l.ref ?? "(no id)"} — “${l.address ?? ""}”`).join("; ")}.</p>}
              <p className="mt-1">Matching is exact on city and state. This is a watch list: it opens no claim and contacts no one.</p>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
