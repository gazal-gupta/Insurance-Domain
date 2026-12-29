"use client";

/**
 * The slip and our line: what the leader wrote, what we would follow with,
 * and why. Every figure is one `stq/london-market.ts` fixed on the run from
 * the parsed slip and the line's settings; nothing is recomputed here.
 *
 * The line is shown as a ladder of steps, so an underwriter can disagree with
 * one rule (the flood halving, say) rather than with "the number". It is a
 * suggestion, and the screen says so above everything else.
 */

import { cn } from "@/lib/utils";
import { StatusPill, type StatusTone } from "@/components/workbench/primitives";
import { ChartCard, SERIES, fmtMoney } from "@/components/workbench/charts";
import type { RiskDossier } from "@/lib/underwriting-workbench/stq/types";
import type { LondonMarketAnalysis } from "@/lib/underwriting-workbench/stq/london-market";

const REC_LABEL: Record<LondonMarketAnalysis["line"]["recommendation"], { label: string; tone: StatusTone }> = {
  write: { label: "Write the full line", tone: "good" },
  write_reduced: { label: "Write a reduced line", tone: "warn" },
  refer: { label: "Refer before writing", tone: "warn" },
  decline_to_follow: { label: "Decline to follow", tone: "alert" },
};
const CHECK_TONE: Record<string, StatusTone> = { pass: "good", fail: "alert", unknown: "unknown" };
const CHECK_LABEL: Record<string, string> = { pass: "Meets ours", fail: "Does not meet ours", unknown: "Not checked" };
const ADEQ: Record<LondonMarketAnalysis["adequacy"]["status"], { label: string; tone: StatusTone }> = {
  adequate: { label: "Adequate", tone: "good" },
  marginal: { label: "Marginal", tone: "warn" },
  inadequate: { label: "Inadequate", tone: "alert" },
  unknown: { label: "Not tested", tone: "unknown" },
};
const pct = (n: number) => `${Math.round(n * 100) / 100}%`;

function Tile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-wb-line bg-wb-surface px-4 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-wb-ink-muted">{label}</p>
      <p className="mt-1 break-words text-[16px] font-semibold tabular-nums">{value}</p>
      {hint && <p className="text-[11px] text-wb-ink-muted">{hint}</p>}
    </div>
  );
}

export function LondonMarketTab({ d }: { d: RiskDossier }) {
  const a = d.londonMarket;
  if (!a) {
    return (
      <p className="mt-5 rounded-xl border border-wb-line bg-wb-surface p-5 text-sm text-wb-ink-muted">
        {d.londonMarketNotRun ?? "No Market Reform Contract slip was in this pack, so there is no lead to follow."}
      </p>
    );
  }
  const ccy = a.currency === "GBP" ? "" : `${a.currency} `;
  const money = (n: number | null) => (n == null ? "Not stated" : `${ccy}${fmtMoney(n)}`);
  const rec = REC_LABEL[a.line.recommendation];
  const scale = Math.max(100, a.panel.totalWrittenPct);

  // Retention, as a waterfall from our gross line down to what we keep.
  const r = a.retention;
  const top = r.gross ?? 0;
  // Anything above the excess of loss is already inside "we keep"; the detail line names it.
  const steps: { label: string; value: number; kind: "total" | "out" }[] =
    r.gross != null && r.gross > 0
      ? [
          { label: "Our gross line", value: r.gross, kind: "total" },
          { label: "Quota share ceded", value: r.quotaShareCeded ?? 0, kind: "out" },
          { label: "Layers recover", value: r.xolRecovery ?? 0, kind: "out" },
          { label: "We keep", value: r.retained ?? 0, kind: "total" },
        ]
      : [];

  return (
    <div className="mt-5 space-y-5">
      <section className="rounded-xl border border-wb-accent bg-wb-accent-surface px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-[13px] font-semibold">Suggested position</h3>
          <StatusPill tone={rec.tone}>{rec.label}</StatusPill>
          <span className="text-[11px] text-wb-ink-muted">A suggestion only. The underwriter writes and stamps the line.</span>
        </div>
        <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-[13px]">
          {a.headlines.map((h) => <li key={h}>{h}</li>)}
        </ul>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Tile label="Placement" value={a.placement === "facultative" ? "Inward facultative" : a.placement === "open_market" ? "Open market" : "Not stated"} hint={a.reinsured ? `Reinsured: ${a.reinsured}` : a.insured ?? undefined} />
        <Tile label="Unique market reference" value={a.umr ?? "Not stated"} hint={a.slipDocument} />
        <Tile label="Sum insured (100%)" value={money(a.sumInsured)} hint={`Order hereon ${a.panel.orderPct}%`} />
        <Tile label="Premium (100%)" value={money(a.premium100)} hint={a.ratePerMille != null ? `Rate ${a.ratePerMille.toFixed(2)}‰ on sum insured` : undefined} />
        <Tile label="Our share of the risk" value={pct(a.line.shareOfRiskPct)} hint={`${money(a.line.sumInsured)} sum insured · ${money(a.line.grossPremium)} gross premium`} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ChartCard title="The panel: written lines against the order" source={`${a.slipDocument}, security details. Lines are % of the order hereon.`}>
          <div className="relative">
            <div className="flex h-7 w-full gap-[2px] overflow-hidden rounded-[4px] bg-wb-canvas" role="img" aria-label={a.panel.lines.map((l) => `${l.market} ${l.pct}%`).join(", ")}>
              {a.panel.lines.map((l, i) => (
                <span key={l.market} className="h-full" style={{ width: `${(l.pct / scale) * 100}%`, background: SERIES[i % SERIES.length] }} title={`${l.market}: ${l.pct}% written${l.isLead ? " (lead)" : ""}`} />
              ))}
            </div>
            <span className="absolute -top-1 bottom-[-4px] w-0.5 bg-wb-ink" style={{ left: `${(100 / scale) * 100}%` }} aria-hidden />
            <p className="mt-1 text-right text-[10px] text-wb-ink-muted" style={{ marginRight: `${100 - (100 / scale) * 100}%` }}>100% of the order</p>
          </div>
          <table className="mt-3 w-full text-[12px] [&_td]:px-2 [&_th]:px-2 [&_td:first-child]:pl-0 [&_th:first-child]:pl-0">
            <thead className="text-left text-[10px] uppercase tracking-wider text-wb-ink-muted">
              <tr>
                <th className="py-1 font-semibold">Market</th>
                <th className="py-1 text-right font-semibold">Written</th>
                <th className="py-1 text-right font-semibold">Signed</th>
                <th className="py-1 text-right font-semibold">Of the risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-wb-line">
              {a.panel.lines.map((l, i) => {
                const signed = l.pct * a.panel.signingFactor;
                return (
                  <tr key={l.market}>
                    <td className="py-1.5 pr-2">
                      <span className="mr-1.5 inline-block size-2.5 rounded-sm align-middle" style={{ background: SERIES[i % SERIES.length] }} aria-hidden />
                      {l.market}
                      {l.isLead && <span className="ml-1.5 rounded bg-wb-accent-surface px-1.5 py-0.5 text-[10px] font-semibold text-wb-accent">Lead</span>}
                    </td>
                    <td className="py-1.5 text-right tabular-nums">{pct(l.pct)}</td>
                    <td className="py-1.5 text-right tabular-nums">{pct(Math.round(signed * 100) / 100)}</td>
                    <td className="py-1.5 text-right tabular-nums text-wb-ink-muted">{pct(Math.round(((signed * a.panel.orderPct) / 100) * 100) / 100)}</td>
                  </tr>
                );
              })}
              <tr className="font-semibold">
                <td className="py-1.5">Our suggested line {a.panel.ourMarketOnSlip ? "(we are already on the slip)" : "(not yet on the slip)"}</td>
                <td className="py-1.5 text-right tabular-nums">{pct(a.line.writtenPct)}</td>
                <td className="py-1.5 text-right tabular-nums">{pct(a.line.signedPct)}</td>
                <td className="py-1.5 text-right tabular-nums">{pct(a.line.shareOfRiskPct)}</td>
              </tr>
            </tbody>
          </table>
          <p className="mt-2 text-[11px] text-wb-ink-muted">
            Written lines total {pct(a.panel.totalWrittenPct)} of the order.{" "}
            {a.panel.signingFactor < 1
              ? `Over 100%, so every line signs down by the same proportion, to ${pct(Math.round(a.panel.signingFactor * 1000) / 10)} of what was written.`
              : a.panel.totalWrittenPct < 100
                ? "Under 100%, so nothing signs down yet; the signed lines could still change if the order is completed."
                : "Exactly 100%: lines sign as written."}
          </p>
        </ChartCard>

        <ChartCard title="How our line was reached" source="The line's London-market settings in Admin Studio, applied in order.">
          <ol className="space-y-2">
            {a.line.steps.map((s, i) => (
              <li key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,8rem)] items-center gap-3 text-[12px]">
                <div>
                  <p className="font-medium">{s.rule}</p>
                  <p className="text-wb-ink-muted">{s.effect}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 rounded-r-[4px]" style={{ width: `${Math.max(2, (s.linePct / Math.max(a.line.steps[0]?.linePct ?? 1, 1)) * 100)}%`, background: SERIES[0] }} aria-hidden />
                  <span className="whitespace-nowrap tabular-nums">{pct(s.linePct)}</span>
                </div>
              </li>
            ))}
          </ol>
        </ChartCard>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ChartCard title="The leader's terms against ours" source={`${a.slipDocument}: conditions, brokerage, deductible${a.placement === "facultative" ? ", the reinsured's retention" : ""}.`}>
          <ul className="divide-y divide-wb-line">
            {a.terms.map((t) => (
              <li key={t.check} className="flex flex-wrap items-start justify-between gap-2 py-2 text-[12px]">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{t.check}</p>
                  <p className="text-wb-ink-muted">{t.detail}</p>
                  {t.source && <p className="mt-0.5 font-mono text-[11px] text-wb-ink-muted">“{t.source}”</p>}
                </div>
                <StatusPill tone={CHECK_TONE[t.status]}>{CHECK_LABEL[t.status]}</StatusPill>
              </li>
            ))}
          </ul>
        </ChartCard>

        <ChartCard title="The leader's price against ours" source="Slip premium at 100% divided by our technical price for the same risk, from this run's pricing.">
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill tone={ADEQ[a.adequacy.status].tone}>{ADEQ[a.adequacy.status].label}</StatusPill>
            {a.adequacy.ratio != null && <span className="text-[18px] font-semibold tabular-nums">{a.adequacy.ratio.toFixed(2)}×</span>}
          </div>
          <p className="mt-2 text-[12px]">{a.adequacy.detail}</p>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
            <dt className="text-wb-ink-muted">Slip premium (100%)</dt>
            <dd className="text-right tabular-nums">{money(a.premium100)}</dd>
            <dt className="text-wb-ink-muted">Our technical price (100%)</dt>
            <dd className="text-right tabular-nums">{a.adequacy.technical100 != null ? money(a.adequacy.technical100) : "Not produced"}</dd>
            <dt className="text-wb-ink-muted">Our gross premium</dt>
            <dd className="text-right tabular-nums">{money(a.line.grossPremium)}</dd>
            <dt className="text-wb-ink-muted">Net of brokerage</dt>
            <dd className="text-right tabular-nums">{money(a.line.netPremium)}</dd>
          </dl>
        </ChartCard>
      </div>

      <ChartCard title="Our line at each size" source={`Slip premium and sum insured at 100%, ${a.slipDocument}; our technical price from this run's pricing; what we keep from ${a.programme?.name ?? "the reinsurance programme"}.`}>
        {!a.lineOptions || a.lineOptions.length === 0 ? (
          <p className="text-[12px] text-wb-ink-muted">This run was saved before line sizes were priced. Run the submission again to see them.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-[12px] [&_td]:px-2 [&_th]:px-2 [&_td:first-child]:pl-0 [&_th:first-child]:pl-0">
              <thead className="text-left text-[10px] uppercase tracking-wider text-wb-ink-muted">
                <tr>
                  <th className="py-1 font-semibold">Written</th>
                  <th className="py-1 text-right font-semibold">Signed</th>
                  <th className="py-1 text-right font-semibold">Sum insured</th>
                  <th className="py-1 text-right font-semibold">Our premium</th>
                  <th className="py-1 text-right font-semibold">After brokerage</th>
                  <th className="py-1 text-right font-semibold">Our technical price</th>
                  <th className="py-1 text-right font-semibold">Margin</th>
                  <th className="py-1 text-right font-semibold">We keep on a total loss</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wb-line">
                {a.lineOptions.map((o) => (
                  <tr key={o.writtenPct} className={cn(o.isSuggested && "bg-wb-accent-surface font-semibold")}>
                    <td className="py-1.5 pr-2">
                      {pct(o.writtenPct)}
                      {o.isSuggested && <span className="ml-1.5 rounded bg-wb-accent px-1.5 py-0.5 text-[10px] font-semibold text-wb-accent-ink">Suggested</span>}
                      {o.breaches.map((b) => (
                        <span key={b} className="mt-0.5 block text-[10px] font-normal text-wb-alert">{b}</span>
                      ))}
                    </td>
                    <td className="py-1.5 text-right tabular-nums">{pct(o.signedPct)}</td>
                    <td className="py-1.5 text-right tabular-nums">{money(o.sumInsured)}</td>
                    <td className="py-1.5 text-right tabular-nums">{money(o.grossPremium)}</td>
                    <td className="py-1.5 text-right tabular-nums">{money(o.netPremium)}</td>
                    <td className="py-1.5 text-right tabular-nums">{o.technicalPremium != null ? money(o.technicalPremium) : "Not produced"}</td>
                    <td className={cn("py-1.5 text-right tabular-nums", o.margin != null && o.margin < 0 && "text-wb-alert")}>
                      {o.margin == null ? "—" : `${o.margin < 0 ? "−" : "+"}${money(Math.abs(o.margin))}`}
                    </td>
                    <td className="py-1.5 text-right tabular-nums">{money(o.keepOnTotalLoss)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-[11px] text-wb-ink-muted">
              Margin is the slip&apos;s premium less our technical price for the same share; it is blank when this run produced no technical price.
              Signed lines include signing down. Breaches are against our own limits, set in Admin Studio.
            </p>
          </div>
        )}
      </ChartCard>

      <ChartCard title="Common losses, and what we keep" source="Losses to the whole risk built from this run's slip, schedule of values and loss run; carried down through our share and our reinsurance.">
        {!a.scenarios || a.scenarios.length === 0 ? (
          <p className="text-[12px] text-wb-ink-muted">{a.line.writtenPct === 0 ? "No line is suggested, so no loss reaches us." : "No scenario could be built: this run carries no line, no sum insured or no schedule."}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-[12px] [&_td]:px-2 [&_th]:px-2 [&_td:first-child]:pl-0 [&_th:first-child]:pl-0">
              <thead className="text-left text-[10px] uppercase tracking-wider text-wb-ink-muted">
                <tr>
                  <th className="py-1 font-semibold">Scenario</th>
                  <th className="py-1 text-right font-semibold">Loss (100%)</th>
                  <th className="py-1 text-right font-semibold">Our share</th>
                  <th className="py-1 text-right font-semibold">Quota share</th>
                  <th className="py-1 text-right font-semibold">Layers recover</th>
                  <th className="py-1 text-right font-semibold">We keep</th>
                  <th className="py-1 text-right font-semibold">Years of our premium</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wb-line">
                {a.scenarios.map((sc) => (
                  <tr key={sc.key}>
                    <td className="py-1.5 pr-2">
                      <p className="font-medium">{sc.label}</p>
                      <p className="text-[11px] text-wb-ink-muted">{sc.basis}</p>
                    </td>
                    <td className="py-1.5 text-right tabular-nums">{money(sc.loss100)}</td>
                    <td className="py-1.5 text-right tabular-nums">{money(sc.ourGross)}</td>
                    <td className="py-1.5 text-right tabular-nums">{sc.treaty.quotaShareCeded > 0 ? `−${money(sc.treaty.quotaShareCeded)}` : "—"}</td>
                    <td className="py-1.5 text-right tabular-nums">{sc.treaty.recovered > 0 ? `−${money(sc.treaty.recovered)}` : "—"}</td>
                    <td className="py-1.5 text-right font-semibold tabular-nums">{money(sc.treaty.retained)}</td>
                    <td className="py-1.5 text-right tabular-nums">{sc.paybackYears == null ? "—" : sc.paybackYears.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-[11px] text-wb-ink-muted">
              Years of our premium is what we keep divided by our premium after brokerage, before the cost of our own reinsurance. The scenarios
              are arithmetic on the documents, not a catastrophe model, and the flood damage percentage is a setting.
            </p>
          </div>
        )}
      </ChartCard>

      <ChartCard
        title={a.programme?.source === "treaty" ? `Our treaty: ${a.programme.name}` : "Our reinsurance (illustrative programme)"}
        source={a.programme?.source === "treaty" ? "Treaty terms set in Admin Studio. Fictional; not a treaty wording." : "Illustrative programme in Admin Studio: a simplified view, not a treaty."}
      >
        {a.programme && (
          <p className={cn("mb-3 rounded-lg px-3 py-2 text-[12px]", a.programme.source === "treaty" ? "bg-wb-good-surface text-wb-good" : "bg-wb-warn-surface text-wb-warn")}>{a.programme.note}</p>
        )}
        {a.programme && (
          <div className="overflow-x-auto">
            <table className="mb-4 w-full min-w-[560px] text-[12px] [&_td]:px-2 [&_th]:px-2 [&_td:first-child]:pl-0 [&_th:first-child]:pl-0">
              <thead className="text-left text-[10px] uppercase tracking-wider text-wb-ink-muted">
                <tr>
                  <th className="py-1 font-semibold">Layer</th>
                  <th className="py-1 text-right font-semibold">Attaches above</th>
                  <th className="py-1 text-right font-semibold">Limit each risk</th>
                  <th className="py-1 text-right font-semibold">Event limit</th>
                  <th className="py-1 text-right font-semibold">Reinstatements</th>
                  <th className="py-1 text-right font-semibold">Pays on our total loss</th>
                  <th className="py-1 text-right font-semibold">Left in the same event</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wb-line">
                <tr>
                  <td className="py-1.5">Quota share</td>
                  <td className="py-1.5 text-right text-wb-ink-muted" colSpan={4}>{a.programme.settings.quotaSharePct}% of every loss ceded, before the layers</td>
                  <td className="py-1.5 text-right tabular-nums">{money(r.quotaShareCeded)}</td>
                  <td className="py-1.5 text-right text-wb-ink-muted">—</td>
                </tr>
                {(a.scenarios?.find((x) => x.key === "total_loss")?.treaty.layers ?? a.programme.settings.layers.map((L) => ({ ...L, paid: null as number | null, eventLimitRemaining: null as number | null }))).map((L) => (
                  <tr key={L.name}>
                    <td className="py-1.5">{L.name}</td>
                    <td className="py-1.5 text-right tabular-nums">{money(L.attachment)}</td>
                    <td className="py-1.5 text-right tabular-nums">{money(L.limit)}</td>
                    <td className="py-1.5 text-right tabular-nums">{a.programme!.source === "treaty" ? money(L.eventLimit) : "Not modelled"}</td>
                    <td className="py-1.5 text-right tabular-nums">{a.programme!.source === "treaty" ? L.reinstatements : "Not modelled"}</td>
                    <td className="py-1.5 text-right tabular-nums">{L.paid == null ? "—" : money(L.paid)}</td>
                    <td className="py-1.5 text-right tabular-nums">{a.programme!.source === "treaty" && L.eventLimitRemaining != null ? money(L.eventLimitRemaining) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {steps.length === 0 ? (
          <p className="text-[12px] text-wb-ink-muted">{r.detail}</p>
        ) : (
          <>
            <p className="mb-1.5 text-[12px] font-medium">A total loss of our line, from gross to what we keep</p>
            <div className="space-y-1.5">
              {(() => {
                let level = top;
                return steps.map((s) => {
                  const start = s.kind === "total" ? 0 : level - s.value;
                  if (s.kind === "out") level -= s.value;
                  return (
                    <div key={s.label} className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)_minmax(0,5rem)] items-center gap-2 text-[12px]">
                      <span className={cn("truncate", s.kind === "total" ? "font-semibold" : "text-wb-ink-muted")}>{s.label}</span>
                      <span className="relative h-3">
                        <span
                          className="absolute top-0 h-3 rounded-[3px]"
                          style={{ left: `${(start / top) * 100}%`, width: `${Math.max(0.5, (s.value / top) * 100)}%`, background: s.kind === "total" ? SERIES[0] : SERIES[2] }}
                        />
                      </span>
                      <span className="text-right tabular-nums">
                        {s.kind === "out" ? "−" : ""}
                        {money(s.value)}
                      </span>
                    </div>
                  );
                });
              })()}
            </div>
            <p className="mt-2 text-[11px] text-wb-ink-muted">
              {r.detail} Reinstatement premiums are terms of the treaty that this workbench does not price. Each layer pays up to its limit for one
              risk and no more than its event limit for everything one event touches; the London-market book shows how the event limits hold
              across every risk we follow.
            </p>
          </>
        )}
      </ChartCard>

      <p className="text-[11px] text-wb-ink-muted">{a.convention}</p>
    </div>
  );
}
