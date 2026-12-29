"use client";

/**
 * Three views of a run that are drawn, not recomputed: the charts, the renewal
 * change, and why the run reached its result. Every figure is one the pipeline
 * already fixed and stored on the dossier; every chart names its source.
 */

import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/workbench/primitives";
import { ChartCard, Columns, ContributionBar, DivergingBars, Donut, EmptyChart, HBarChart, fmtMoney } from "@/components/workbench/charts";
import type { RiskDossier } from "@/lib/underwriting-workbench/stq/types";

const notRecorded = (what: string) => (
  <p className="mt-5 rounded-xl border border-wb-line bg-wb-surface p-5 text-sm text-wb-ink-muted">
    This run was saved before {what} was recorded. Run the submission again to see it.
  </p>
);

const pctFmt = (n: number) => `${n.toFixed(1)}%`;

// ---------------------------------------------------------------------------
// Charts
// ---------------------------------------------------------------------------

export function ChartsTab({ d }: { d: RiskDossier }) {
  const locs = d.cope.available ? d.cope.locations : [];
  const sovDoc = d.reconciliation.fields.find((f) => f.field === "Total sum insured")?.sources[0]?.document ?? "the schedule of values";
  const byZone = new Map<string, number>();
  for (const l of locs) {
    const z = l.exposure.floodZone ? l.exposure.floodZone.replace(/\s*\(.*\)/, "").replace(/^ZONE/i, "Zone") : "Not supplied";
    byZone.set(z, (byZone.get(z) ?? 0) + l.exposure.tiv);
  }
  const sprinkler = { Sprinklered: 0, "Not sprinklered": 0, "Not stated": 0 };
  for (const l of locs) sprinkler[l.protection.sprinklered == null ? "Not stated" : l.protection.sprinklered ? "Sprinklered" : "Not sprinklered"] += l.exposure.tiv;
  const loss = d.loss;
  const fin = d.financialSummary;

  return (
    <div className="mt-5 space-y-6">
      <section>
        <h3 className="text-[15px] font-semibold">Schedule of values</h3>
        {!d.cope.available ? (
          <EmptyChart reason={d.cope.unavailableReason ?? "No schedule was read."} />
        ) : (
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            <ChartCard title="Sum insured by site" source={`${sovDoc}, location rows`} className="lg:row-span-2">
              <HBarChart items={locs.map((l) => ({ label: l.ref ?? l.address ?? "Unnamed", value: l.exposure.tiv, note: l.address ?? undefined }))} />
            </ChartCard>
            <ChartCard title="Construction, by sum insured" source={`${sovDoc}, construction column`}>
              <Donut slices={d.cope.account.constructionMix.map((m) => ({ label: m.name, value: m.value }))} />
            </ChartCard>
            <ChartCard title="Occupancy, by sum insured" source={`${sovDoc}, occupancy column`}>
              <Donut slices={d.cope.account.occupancyMix.map((m) => ({ label: m.name, value: m.value }))} />
            </ChartCard>
            <ChartCard title="Sprinkler protection, by sum insured" source={`${sovDoc}, sprinkler column`}>
              <Donut slices={Object.entries(sprinkler).map(([label, value]) => ({ label, value }))} />
            </ChartCard>
            <ChartCard title="Flood zone, by sum insured" source="Flood zones supplied with the pack (simulated enrichment), by postcode — not a property-level assessment">
              <Donut slices={Array.from(byZone.entries()).map(([label, value]) => ({ label, value }))} />
            </ChartCard>
          </div>
        )}
      </section>

      <section>
        <h3 className="text-[15px] font-semibold">Loss history</h3>
        {!loss.available ? (
          <EmptyChart reason={loss.unavailableReason ?? "No loss run was read."} />
        ) : loss.claimCount === 0 ? (
          <p className="mt-2 text-[13px] text-wb-ink-muted">No claims in the period: the broker declared a nil return. Nothing to chart.</p>
        ) : (
          <div className="mt-3 grid gap-4 lg:grid-cols-3">
            <ChartCard title="Incurred by year" source="Loss run, sum of incurred per year of loss" className="lg:col-span-2">
              <Columns points={loss.byYear.map((y) => ({ label: String(y.year), value: y.incurred, note: `${y.count} claim${y.count === 1 ? "" : "s"}` }))} />
            </ChartCard>
            <ChartCard title="Incurred by cause" source="Loss run, cause column">
              <Donut slices={loss.byCause.map((c) => ({ label: c.cause, value: c.incurred }))} />
            </ChartCard>
            <ChartCard title="Paid against outstanding" source="Loss run, paid and reserve columns">
              <Donut slices={[{ label: "Paid", value: loss.totalPaid }, { label: "Outstanding", value: loss.openReserve }]} center={fmtMoney(loss.totalIncurred)} />
            </ChartCard>
            <ChartCard title="Claims status" source="Loss run, status column">
              <Donut slices={[{ label: "Closed", value: loss.claimCount - loss.openCount }, { label: "Open", value: loss.openCount }]} format={(n) => String(n)} />
            </ChartCard>
            <ChartCard title="Largest loss" source="Loss run">
              {loss.largestLoss ? (
                <div>
                  <p className="text-[22px] font-semibold tabular-nums">{fmtMoney(loss.largestLoss.amount)}</p>
                  <p className="text-[12px] text-wb-ink-muted">{loss.largestLoss.description ?? "No description"} — {loss.largestLossSharePct != null ? `${Math.round(loss.largestLossSharePct)}% of all incurred` : ""}</p>
                </div>
              ) : (
                <EmptyChart reason="No loss amounts recorded." />
              )}
            </ChartCard>
          </div>
        )}
      </section>

      <section>
        <h3 className="text-[15px] font-semibold">Financials</h3>
        {!fin ? (
          notRecorded("the financial summary")
        ) : !fin.available ? (
          <EmptyChart reason="No financial statements were read in this pack." />
        ) : (
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            <ChartCard title={`Key figures${fin.period ? `, ${fin.period}` : ""}`} source={fin.document ?? "Financial statements"}>
              <HBarChart items={fin.figures.map((f) => ({ label: f.label, value: f.value, note: f.source }))} />
            </ChartCard>
            <ChartCard title="Turnover, this year against last" source={fin.revenue.priorDerived ? `${fin.document} — last year derived from the stated growth rate` : fin.document ?? "Financial statements"}>
              {fin.revenue.current != null && fin.revenue.prior != null ? (
                <>
                  <Columns points={[{ label: "Last year", value: fin.revenue.prior }, { label: "This year", value: fin.revenue.current }]} />
                  {fin.revenue.growthPct != null && <p className="mt-2 text-[12px]">Growth {fin.revenue.growthPct > 0 ? "+" : ""}{fin.revenue.growthPct}%</p>}
                </>
              ) : (
                <EmptyChart reason="The accounts do not state last year's turnover or a growth rate." />
              )}
            </ChartCard>
          </div>
        )}
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Renewal change
// ---------------------------------------------------------------------------

const STATUS_TONE = { new: "info", removed: "alert", increased: "warn", decreased: "warn", unchanged: "good" } as const;
const STATUS_LABEL = { new: "New site", removed: "Removed", increased: "Increased", decreased: "Decreased", unchanged: "Unchanged" } as const;

export function RenewalTab({ d }: { d: RiskDossier }) {
  const r = d.renewal;
  if (!r) return notRecorded("the renewal comparison");
  const tile = (label: string, value: string, hint?: string) => (
    <div className="rounded-xl border border-wb-line bg-wb-surface px-4 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-wb-ink-muted">{label}</p>
      <p className="mt-1 text-[18px] font-semibold tabular-nums">{value}</p>
      {hint && <p className="text-[11px] text-wb-ink-muted">{hint}</p>}
    </div>
  );
  const sign = (n: number) => `${n >= 0 ? "+" : "−"}${fmtMoney(Math.abs(n))}`;
  return (
    <div className="mt-5 space-y-5">
      {r.headlines.length > 0 && (
        <section className="rounded-xl border border-wb-accent bg-wb-accent-surface px-4 py-3">
          <h3 className="text-[13px] font-semibold">What to ask about</h3>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[13px]">
            {r.headlines.map((h) => <li key={h}>{h}</li>)}
          </ul>
        </section>
      )}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tile("Sums insured", r.available ? sign(r.totals.change) : "Not comparable", r.available ? `${fmtMoney(r.totals.prior)} → ${fmtMoney(r.totals.current)}${r.totals.changePct != null ? ` (${r.totals.changePct > 0 ? "+" : ""}${r.totals.changePct}%)` : ""}` : r.unavailableReason ?? undefined)}
        {tile("Sites", r.available ? `${r.counts.new} new · ${r.counts.removed} gone` : "—", r.available ? `${r.counts.flagged} flagged (new, removed or moved over ${r.flagPct != null ? `${r.flagPct}%` : "the threshold"})` : undefined)}
        {tile("Property damage vs expiring", r.policy.expiringPd != null && r.policy.requestedPd != null ? sign(r.policy.requestedPd - r.policy.expiringPd) : "Not stated", r.policy.expiringPd != null ? `Expiring ${fmtMoney(r.policy.expiringPd)}${r.policy.requestedPd != null ? `, requested ${fmtMoney(r.policy.requestedPd)}` : ""}` : "No current policy schedule in the pack")}
        {tile("Claims in the last 12 months", r.claimsSinceRenewal.available ? String(r.claimsSinceRenewal.count) : "Not known", r.claimsSinceRenewal.available ? `${fmtMoney(r.claimsSinceRenewal.incurred)} incurred${r.claimsSinceRenewal.priorYearsAvgIncurred != null ? `; earlier years averaged ${fmtMoney(r.claimsSinceRenewal.priorYearsAvgIncurred)}` : ""}` : "No loss run or no inception date")}
      </div>

      {r.available ? (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <ChartCard title="Change in sum insured by site" source={`${r.priorDocument} against ${r.currentDocument}`}>
            <DivergingBars items={r.sites.filter((s) => s.change != null).slice(0, 14).map((s) => ({ label: s.ref ?? s.address ?? "Unnamed", value: s.change!, note: s.status === "new" ? "new" : s.status === "removed" ? "removed" : s.changePct != null ? pctFmt(s.changePct) : undefined }))} />
          </ChartCard>
          <section className="overflow-hidden rounded-xl border border-wb-line bg-wb-surface">
            <div className="max-h-[480px] overflow-auto">
              <table className="w-full text-left text-[12px]">
                <thead className="sticky top-0 bg-wb-hub text-[11px] uppercase tracking-wider text-wb-hub-muted">
                  <tr>
                    <th className="px-3 py-2">Site</th>
                    <th className="px-3 py-2 text-right">Last year</th>
                    <th className="px-3 py-2 text-right">This year</th>
                    <th className="px-3 py-2 text-right">Change</th>
                    <th className="px-3 py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-wb-line">
                  {r.sites.map((s, i) => (
                    <tr key={`${s.ref}-${i}`} className={cn(s.flagged && "bg-wb-warn-surface")}>
                      <td className="px-3 py-2">
                        <span className="font-medium">{s.ref ?? "—"}</span>
                        <span className="block text-[11px] text-wb-ink-muted">{s.address || "No address"}</span>
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">{s.prior != null ? fmtMoney(s.prior) : "—"}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{s.current != null ? fmtMoney(s.current) : "—"}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{s.change != null ? `${sign(s.change)}${s.changePct != null ? ` (${pctFmt(s.changePct)})` : ""}` : "—"}</td>
                      <td className="px-3 py-2"><StatusPill tone={STATUS_TONE[s.status]}>{STATUS_LABEL[s.status]}</StatusPill></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="border-t border-wb-line px-3 py-2 text-[11px] text-wb-ink-muted">
              Sites are matched by reference, or by address where there is none. Highlighted rows are new, removed, or moved by more than {r.flagPct != null ? `${r.flagPct}%` : "the flag threshold (not recorded on this run)"}.
            </p>
          </section>
        </div>
      ) : (
        <p className="text-[13px] text-wb-ink-muted">{r.unavailableReason}</p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <ChartCard title="Survey actions" source={r.survey.available ? "Risk survey, recommendations register" : "No survey in the pack"}>
          {r.survey.available ? (
            <Donut slices={[{ label: "Open — high priority", value: r.survey.openHigh }, { label: "Open — other", value: r.survey.open - r.survey.openHigh }, { label: "Completed", value: r.survey.completed }]} format={(n) => String(n)} />
          ) : (
            <EmptyChart reason="No survey was read, so open actions are not known." />
          )}
        </ChartCard>
        <ChartCard title="Business interruption vs expiring" source={r.policy.document ?? "No current policy schedule in the pack"}>
          {r.policy.expiringBi != null || r.policy.requestedBi != null ? (
            <Columns points={[...(r.policy.expiringBi != null ? [{ label: "Expiring", value: r.policy.expiringBi }] : []), ...(r.policy.requestedBi != null ? [{ label: "Requested", value: r.policy.requestedBi }] : [])]} />
          ) : (
            <EmptyChart reason="Neither the expiring nor the requested BI sum is stated." />
          )}
        </ChartCard>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Why this result
// ---------------------------------------------------------------------------

export function ExplainTab({ d }: { d: RiskDossier }) {
  const t = d.triage;
  const parts = t.components.map((c) => ({ label: c.label, value: c.weight * c.score, detail: c.rationale }));
  const unknowns: { what: string; why: string }[] = [
    ...d.stepsNotRun.map((s) => ({ what: `${s.step.replace(/_/g, " ")} did not run`, why: s.reason })),
    ...d.validation.missingDocuments.map((m) => ({ what: `No ${m.label}`, why: m.why })),
    ...d.validation.missingFields.map((f) => ({ what: `${f.charAt(0).toUpperCase()}${f.slice(1)} not found`, why: "A field this line requires was not stated in any document." })),
    ...(d.unreadableDocuments ?? []).map((u) => ({ what: `${u.fileName} could not be read`, why: u.reason })),
    ...d.riskInsights.unknowns.map((u) => ({ what: u, why: "Stated in prose, which only a language model reads; not established on this run." })),
  ];
  return (
    <div className="mt-5 space-y-5">
      <section className="rounded-xl border border-wb-line bg-wb-surface p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[15px] font-semibold">How the attention score was built</h3>
          <StatusPill tone={t.band === "GREEN" ? "good" : t.band === "AMBER" ? "warn" : "alert"}>
            {t.band === "GREEN" ? "Low" : t.band === "AMBER" ? "Medium" : "High"} attention
          </StatusPill>
        </div>
        <p className="mt-1 text-[12px] text-wb-ink-muted">Each factor is scored 0–100 by fixed rules, then weighted. The weights and the band thresholds are set in Admin Studio; no model sets this score.</p>
        <div className="mt-4">
          <ContributionBar
            parts={parts}
            total={t.complexityScore}
            thresholds={[
              { at: t.bands.green, label: `Low/medium ${t.bands.green}` },
              { at: t.bands.amber, label: `Medium/high ${t.bands.amber}` },
            ]}
          />
        </div>
        <table className="mt-3 w-full text-left text-[12px]">
          <thead className="text-[11px] uppercase tracking-wider text-wb-ink-muted">
            <tr>
              <th className="py-1.5 pr-2">Factor</th>
              <th className="py-1.5 pr-2 text-right">Score</th>
              <th className="py-1.5 pr-2 text-right">Weight</th>
              <th className="py-1.5 pr-2 text-right">Points</th>
              <th className="py-1.5">Why</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-wb-line">
            {t.components.map((c, i) => (
              <tr key={c.key} className="align-top">
                <td className="py-1.5 pr-2">
                  <span className="mr-1.5 inline-block size-2.5 rounded-sm align-middle" style={{ background: `var(--wb-series-${(i % 6) + 1})` }} aria-hidden />
                  {c.label}
                </td>
                <td className="py-1.5 pr-2 text-right tabular-nums">{c.score}</td>
                <td className="py-1.5 pr-2 text-right tabular-nums">{Math.round(c.weight * 100)}%</td>
                <td className="py-1.5 pr-2 text-right font-semibold tabular-nums">{(c.weight * c.score).toFixed(1)}</td>
                <td className="py-1.5 text-wb-ink-muted">{c.rationale}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {t.floorReason && <p className="mt-2 rounded-lg bg-wb-warn-surface px-3 py-2 text-[12px] text-wb-warn">Kept off the accelerated path: {t.floorReason}</p>}
      </section>

      <section className="rounded-xl border border-wb-line bg-wb-surface">
        <div className="border-b border-wb-line px-4 py-3">
          <h3 className="text-[15px] font-semibold">What each agent read, and what it concluded</h3>
          <p className="text-[12px] text-wb-ink-muted">In the order they ran. Rules give the same answer every time; a language model step says so.</p>
        </div>
        <ol className="divide-y divide-wb-line">
          {d.processMap.steps.map((s) => (
            <li key={s.seq} className="grid gap-3 px-4 py-3 text-[12px] lg:grid-cols-[14rem_minmax(0,1fr)_minmax(0,1fr)]">
              <div>
                <p className="font-semibold">{s.seq}. {s.agent ?? s.label}</p>
                <p className="mt-0.5 flex flex-wrap gap-1">
                  <StatusPill tone={s.kind === "model" ? "info" : "good"}>{s.kind === "model" ? "Language model" : s.kind === "deterministic" ? "Fixed rules" : "Rules + model"}</StatusPill>
                  {s.status !== "ok" && <StatusPill tone={s.status === "skipped" ? "unknown" : "warn"}>{s.status === "skipped" ? "Did not run" : s.status === "failed" ? "Failed" : "Partly"}</StatusPill>}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-wb-ink-muted">Read</p>
                <ul className="mt-0.5 space-y-0.5">
                  {s.inputs.slice(0, 5).map((v, i) => <li key={i}><span className="text-wb-ink-muted">{v.label}:</span> {v.value}</li>)}
                  {s.inputs.length === 0 && <li className="text-wb-ink-muted">Nothing recorded</li>}
                </ul>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-wb-ink-muted">Concluded</p>
                <ul className="mt-0.5 space-y-1">
                  {s.decisions.slice(0, 4).map((x, i) => (
                    <li key={i}>
                      {x.statement}
                      <span className="block text-[11px] text-wb-ink-muted">Because: {x.basis}</span>
                    </li>
                  ))}
                  {s.decisions.length === 0 && s.outputs.slice(0, 3).map((v, i) => <li key={i}><span className="text-wb-ink-muted">{v.label}:</span> {v.value}</li>)}
                  {s.decisions.length === 0 && s.outputs.length === 0 && <li className="text-wb-ink-muted">{s.note ?? "Nothing recorded"}</li>}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-xl border border-wb-line bg-wb-surface p-4">
        <h3 className="text-[15px] font-semibold">What this run could not establish</h3>
        <p className="text-[12px] text-wb-ink-muted">Not a confidence score: the specific things that are unknown, so nobody reads an absent fact as a clean one.</p>
        {unknowns.length === 0 ? (
          <p className="mt-2 text-[13px]"><StatusPill tone="good">Nothing outstanding</StatusPill></p>
        ) : (
          <ul className="mt-2 space-y-1.5 text-[12px]">
            {unknowns.map((u, i) => (
              <li key={i}>
                <span className="font-medium">{u.what}</span>
                <span className="block text-wb-ink-muted">{u.why}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
