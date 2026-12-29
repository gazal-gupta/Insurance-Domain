"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Anchor } from "lucide-react";
import { cn } from "@/lib/utils";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import { MetricTile, StatusPill, type StatusTone } from "@/components/workbench/primitives";
import { ChartCard, Donut, HBarChart, SERIES, fmtMoney } from "@/components/workbench/charts";
import type { LondonBook } from "@/lib/underwriting-workbench/stq/london-book";

/**
 * The London-market book: every slip we have been offered, what following
 * them would commit us to, how much one leader controls, and whether the
 * treaty's event limits hold if one event reaches every risk we follow.
 * Drawn from stored analyses; nothing here is recomputed except the treaty
 * test, which uses the treaty as it stands today and says so.
 */

interface Payload {
  source: "saved" | "live-sample";
  databaseConfigured: boolean;
  unavailable: string | null;
  configVersion: number | null;
  book: LondonBook;
}

const REC: Record<string, { label: string; tone: StatusTone }> = {
  write: { label: "Write", tone: "good" },
  write_reduced: { label: "Write reduced", tone: "warn" },
  refer: { label: "Refer", tone: "warn" },
  decline_to_follow: { label: "Decline to follow", tone: "alert" },
};
const pct = (n: number) => `${Math.round(n * 100) / 100}%`;
const money = (n: number | null) => (n == null ? "—" : fmtMoney(n));

export default function LondonMarketBookPage() {
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function load(samples = false) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/underwriting-workbench/stq/london-book${samples ? "?samples=1" : ""}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);

  const b = data?.book;
  const prov = b?.basis === "real" ? "observed" : "synthetic";

  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Underwriting", "Submission to Quote", "London market"]}
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="london-market"
      workspace={{ name: "Underwriting", scope: "Submission to Quote" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="mx-auto max-w-6xl pb-16">
        <div className="mb-4">
          <h1 className="flex items-center gap-2 text-[26px] font-semibold tracking-tight">
            <Anchor className="size-5 text-wb-accent" aria-hidden />
            London market
          </h1>
          <p className="text-sm text-wb-ink-muted">
            Every slip we have been offered: the lines we would write, what they commit us to, who leads them, and whether our treaty&apos;s
            event limits hold if one event reaches them all. Suggested lines only; the underwriter writes and stamps each one.
          </p>
        </div>

        {error && <p className="mb-4 rounded-lg border border-wb-alert bg-wb-alert-surface px-4 py-3 text-sm text-wb-alert">{error}</p>}
        {!data && !error && <div className="h-40 animate-pulse rounded-xl border border-wb-line bg-wb-surface" />}

        {data?.source === "live-sample" && (
          <p className="mb-4 rounded-lg border border-wb-warn bg-wb-warn-surface px-4 py-3 text-sm text-wb-warn">
            Showing the shipped sample slips, run just now through the real pipeline. Nothing was written, they are synthetic, and they will not be
            here tomorrow.
          </p>
        )}
        {data?.unavailable && (
          <div className="mb-4 rounded-xl border border-wb-line bg-wb-surface p-5 text-sm">
            <p className="text-wb-ink-muted">{data.unavailable}</p>
            <button
              disabled={loading}
              onClick={() => void load(true)}
              className={cn("mt-3 rounded-lg px-4 py-2 text-sm font-semibold", loading ? "cursor-wait bg-wb-unknown-surface text-wb-unknown" : "bg-wb-accent text-wb-accent-ink hover:bg-wb-accent-hover")}
            >
              {loading ? "Running the sample slips…" : "Show the shipped sample slips (F and G)"}
            </button>
            <p className="mt-2 text-[11px] text-wb-ink-muted">Each is a full run of the pipeline; with a model configured, that spends model calls.</p>
          </div>
        )}

        {b && b.basis !== "none" && (
          <div className="space-y-5">
            {b.basis === "synthetic" && data?.source === "saved" && (
              <p className="rounded-lg bg-wb-info-surface px-4 py-2 text-[13px] text-wb-info">Every slip here is a sample run. Real submissions are counted separately and never added to these.</p>
            )}
            {b.basis === "real" && b.otherBasisCount > 0 && (
              <p className="rounded-lg bg-wb-info-surface px-4 py-2 text-[13px] text-wb-info">{b.otherBasisCount} sample slip(s) are left out of these figures. Real and sample are never totalled together.</p>
            )}

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <MetricTile label="Slips offered" value={String(b.totals.slips)} detail={`${b.totals.following} we would follow · ${b.totals.referred} referred · ${b.totals.declined} declined`} provenance={prov} />
              <MetricTile label="Sum insured we would commit" value={fmtMoney(b.totals.sumInsured)} detail="Our signed share of each risk we would follow" provenance={prov} />
              <MetricTile label="Gross premium" value={fmtMoney(b.totals.grossPremium)} detail={`${fmtMoney(b.totals.netPremium)} after brokerage`} provenance={prov} />
              <MetricTile
                label="Rate on our lines"
                value={b.totals.ratePerMille != null ? `${b.totals.ratePerMille.toFixed(2)}‰` : null}
                detail="Gross premium per thousand of sum insured"
                provenance={b.totals.ratePerMille != null ? prov : "unavailable"}
                unavailableReason="No line we would write carries a sum insured."
              />
            </div>

            {b.notes.length > 0 && (
              <ul className="list-disc space-y-0.5 rounded-xl border border-wb-accent bg-wb-accent-surface py-3 pl-9 pr-4 text-[13px]">
                {b.notes.map((n) => <li key={n}>{n}</li>)}
              </ul>
            )}

            <div className="grid gap-5 lg:grid-cols-2">
              <ChartCard title="Sum insured we would commit, by leader" source="Our signed line on each risk we would follow, grouped by the slip leader.">
                <HBarChart items={b.byLeader.map((l) => ({ label: l.leader, value: l.sumInsured, note: `${l.risks} risk(s), ${l.sharePct}% of the book` }))} />
              </ChartCard>
              <ChartCard title="By placement" source="Open market and inward facultative, from each slip's type.">
                <Donut slices={b.byPlacement.map((p) => ({ label: p.placement, value: p.sumInsured }))} />
              </ChartCard>
            </div>

            <ChartCard title="Every slip" source="The newest run of each submission. Lines are suggestions from each run's own settings stamp.">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-[12px] [&_td]:px-2 [&_th]:px-2 [&_td:first-child]:pl-0 [&_th:first-child]:pl-0">
                  <thead className="text-left text-[10px] uppercase tracking-wider text-wb-ink-muted">
                    <tr>
                      <th className="py-1 font-semibold">Submission</th>
                      <th className="py-1 font-semibold">Placement</th>
                      <th className="py-1 font-semibold">Leader</th>
                      <th className="py-1 text-right font-semibold">Written / signed</th>
                      <th className="py-1 text-right font-semibold">Of the risk</th>
                      <th className="py-1 text-right font-semibold">Sum insured</th>
                      <th className="py-1 text-right font-semibold">Premium</th>
                      <th className="py-1 font-semibold">Protection</th>
                      <th className="py-1 font-semibold">Suggested</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-wb-line">
                    {b.rows.map((r) => (
                      <tr key={r.runId}>
                        <td className="py-1.5">
                          {r.runId.startsWith("sample-") ? (
                            <span className="font-medium">{r.ref}</span>
                          ) : (
                            <Link className="font-medium text-wb-accent hover:underline" href={`/underwriting/runs/${r.runId}`}>{r.ref ?? `Run ${r.runId}`}</Link>
                          )}
                          <span className="block text-[11px] text-wb-ink-muted">{r.insured ?? "Insured not stated"}</span>
                        </td>
                        <td className="py-1.5">{r.placement === "facultative" ? "Inward facultative" : r.placement === "open_market" ? "Open market" : "Not stated"}</td>
                        <td className="py-1.5">{r.leader ?? "Not stated"}</td>
                        <td className="py-1.5 text-right tabular-nums">{pct(r.writtenPct)} / {pct(r.signedPct)}</td>
                        <td className="py-1.5 text-right tabular-nums">{pct(r.shareOfRiskPct)}</td>
                        <td className="py-1.5 text-right tabular-nums">{money(r.sumInsured)}</td>
                        <td className="py-1.5 text-right tabular-nums">{money(r.grossPremium)}</td>
                        <td className="py-1.5">{r.protection === "treaty" ? "Treaty" : "Illustrative only"}</td>
                        <td className="py-1.5">
                          <StatusPill tone={REC[r.recommendation].tone}>{REC[r.recommendation].label}</StatusPill>
                          {r.failedTerms > 0 && <span className="mt-0.5 block text-[10px] text-wb-alert">{r.failedTerms} term(s) not ours</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ChartCard>

            <ChartCard
              title={b.treatyName ? `Does our treaty hold? ${b.treatyName}` : "Does our treaty hold?"}
              source={`The treaty in Admin Studio as it stands today (${data?.configVersion == null ? "shipped settings" : `version ${data.configVersion}`}), applied to one event reaching several risks at once.`}
            >
              {b.treatyEvents.length === 0 ? (
                <p className="text-[12px] text-wb-ink-muted">{b.notes.find((n) => /treaty/i.test(n)) ?? "No event test could be run."}</p>
              ) : (
                <div className="space-y-5">
                  {b.treatyEvents.map((ev) => (
                    <div key={ev.label}>
                      <p className="text-[13px] font-semibold">{ev.label}</p>
                      <p className="text-[11px] text-wb-ink-muted">{ev.basis}</p>
                      <div className="mt-2 overflow-x-auto">
                        <table className="w-full min-w-[620px] text-[12px] [&_td]:px-2 [&_th]:px-2 [&_td:first-child]:pl-0 [&_th:first-child]:pl-0">
                          <thead className="text-left text-[10px] uppercase tracking-wider text-wb-ink-muted">
                            <tr>
                              <th className="py-1 font-semibold">Layer</th>
                              <th className="py-1 text-right font-semibold">Would pay, risk by risk</th>
                              <th className="py-1 text-right font-semibold">Event limit</th>
                              <th className="py-1 text-right font-semibold">Pays</th>
                              <th className="py-1 font-semibold">Result</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-wb-line">
                            {ev.result.layers.map((L) => (
                              <tr key={L.name}>
                                <td className="py-1.5">{L.name} <span className="text-wb-ink-muted">({fmtMoney(L.limit)} xs {fmtMoney(L.attachment)})</span></td>
                                <td className="py-1.5 text-right tabular-nums">{fmtMoney(L.perRiskTotal)}</td>
                                <td className="py-1.5 text-right tabular-nums">{fmtMoney(L.eventLimit)}</td>
                                <td className="py-1.5 text-right font-semibold tabular-nums">{fmtMoney(L.paid)}</td>
                                <td className="py-1.5">
                                  {L.eventLimitBinding ? (
                                    <StatusPill tone="alert">Exhausted: {fmtMoney(L.perRiskTotal - L.paid)} falls back on us</StatusPill>
                                  ) : (
                                    <StatusPill tone="good">Holds: {fmtMoney(L.eventLimitRemaining)} left</StatusPill>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="mt-2 flex h-4 w-full overflow-hidden rounded-[4px] bg-wb-canvas" role="img" aria-label={`Of ${fmtMoney(ev.result.gross)}: quota share ${fmtMoney(ev.result.quotaShareCeded)}, layers ${fmtMoney(ev.result.recovered)}, we keep ${fmtMoney(ev.result.retained)}`}>
                        {[
                          { v: ev.result.quotaShareCeded, c: SERIES[2], t: "Quota share" },
                          { v: ev.result.recovered, c: SERIES[0], t: "Layers" },
                          { v: ev.result.retained, c: SERIES[1], t: "We keep" },
                        ].map((seg) => (
                          <span key={seg.t} style={{ width: `${ev.result.gross > 0 ? (seg.v / ev.result.gross) * 100 : 0}%`, background: seg.c }} title={`${seg.t}: ${fmtMoney(seg.v)}`} />
                        ))}
                      </div>
                      <p className="mt-1 flex flex-wrap gap-x-4 text-[11px] text-wb-ink-muted">
                        <span><span className="mr-1 inline-block size-2.5 rounded-sm align-middle" style={{ background: SERIES[2] }} aria-hidden />Quota share {fmtMoney(ev.result.quotaShareCeded)}</span>
                        <span><span className="mr-1 inline-block size-2.5 rounded-sm align-middle" style={{ background: SERIES[0] }} aria-hidden />Layers {fmtMoney(ev.result.recovered)}</span>
                        <span><span className="mr-1 inline-block size-2.5 rounded-sm align-middle" style={{ background: SERIES[1] }} aria-hidden />We keep {fmtMoney(ev.result.retained)}{ev.result.uncovered > 0 ? `, of which ${fmtMoney(ev.result.uncovered)} above the layers or past an event limit` : ""}</span>
                      </p>
                    </div>
                  ))}
                  <p className="text-[11px] text-wb-ink-muted">
                    Each layer pays up to its limit on each risk, but no more than its event limit for everything one event touches. Where the event limit
                    runs out first, the rest stays with us. {b.outsideTreaty.risks > 0 ? `${b.outsideTreaty.risks} line(s) worth ${fmtMoney(b.outsideTreaty.sumInsured)} sit outside the treaty and are not in this test.` : ""}
                  </p>
                </div>
              )}
            </ChartCard>
          </div>
        )}
      </div>
    </WorkbenchShell>
  );
}
