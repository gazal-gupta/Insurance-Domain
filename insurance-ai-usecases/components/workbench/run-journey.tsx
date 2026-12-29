"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Download, FileText, CircleAlert, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill, type StatusTone } from "@/components/workbench/primitives";
import { buildRunSummary, type SummaryLine } from "@/lib/underwriting-workbench/stq/run-summary";
import type { CopeProfile, ReconciledField } from "@/lib/underwriting-workbench/stq/types";

/**
 * One run as a guided journey: what arrived, what was read from it, what the
 * risk looks like, what the workbench suggests, and the summary the decision is
 * made from. Then the agent pipeline, once, so the reader can see who did what.
 *
 * Everything here is arranged from the saved run. Nothing is recomputed and no
 * model is called on this screen.
 */

export const DOC_KIND_LABEL: Record<string, string> = {
  loss_run: "Loss run",
  sov_schedule: "Schedule of values",
  acord_form: "Application / proposal form",
  survey_report: "Survey report",
  financial_statement: "Financial statement",
  narrative: "Covering note or correspondence",
  mrc_slip: "Market Reform Contract (slip)",
  cargo_declaration: "Cargo declaration",
  sprinkler_certificate: "Sprinkler inspection certificate (reference)",
  policy_schedule: "Current policy schedule (reference)",
  draft_slip: "Draft slip (reference)",
  flood_screening: "Flood screening report (reference)",
  attachment_index: "Attachment index (reference)",
  unknown: "Not identified",
};

const STEPS = [
  { key: "received", label: "Documents received" },
  { key: "review", label: "Document review" },
  { key: "risk", label: "Risk profile" },
  { key: "assessment", label: "Assessment" },
  { key: "summary", label: "Summary and decision" },
] as const;
type StepKey = (typeof STEPS)[number]["key"];

/**
 * Which journey step each recorded "did not run" belongs to. A step that was
 * passed over must not wear the same tick as one that ran: an assessment that
 * never happened, shown as done, is the reassuring default this screen refuses.
 */
const GAP_STEP: Record<string, number> = {
  extraction: 1,
  appetite_and_pricing: 3,
  broker_query_and_memo: 4,
};

/** Which step the run has reached, from its recorded state. */
export function journeyStepFor(state: string | null | undefined): number {
  switch (state) {
    case "RECEIVED":
    case "CLASSIFIED":
      return 0;
    case "EXTRACTED":
    case "VALIDATED":
    case "INCOMPLETE":
    case "AWAITING_BROKER":
      return 1;
    case "TRIAGED":
      return 2;
    case "ASSESSED":
    case "PRICED":
      return 3;
    default:
      return 4;
  }
}

interface JourneyRun {
  id: string;
  source: "saved" | "live-sample";
  state: string;
  quote: { status: string; premium: { min: number; expected: number; max: number } | null } | null;
  narrative: {
    headline: string;
    agents: { seq: number; actor: string; kind: string; status: string; found: string | null; basis: string | null; durationMs: number }[];
    nextAction: string;
    blockers: string[];
  } | null;
  dossier: {
    documents?: { fileName: string; kind: string; reasons: string[] }[];
    unreadableDocuments?: { fileName: string; reason: string }[];
    stepsNotRun: { step: string; reason: string }[];
    executiveSummary: {
      broker: string | null;
      effectiveDate: string | null;
      quoteDeadline: string | null;
      totalInsuredValue: number | null;
      appetiteDecision: string;
      triageBand: string;
      recommendation: string;
    };
    validation: { verdict: string; findings: { rule_id: string; status: string; severity: string; detail: string; rule_text: string }[] };
    reconciliation: { fields: ReconciledField[]; conflictCount: number };
    cope: CopeProfile;
    triage: { band: string; complexityScore: number; drivers: string[] };
    appetite: { decision: string; compositeScore: number; rationale: string } | null;
    compliance: { overall: string; checks: { id: string; status: string; description: string; detail: string }[] };
    missingInformation: { items: string[]; missingDocuments: { label: string; critical: boolean }[] };
    processMap: {
      steps: { seq: number; step: string; label: string; agent: string | null; kind: string; status: string; durationMs: number; decisions: { statement: string; basis: string }[] }[];
    };
  };
}

export interface StoredDoc {
  id: number;
  fileName: string;
  kind: string | null;
  view: "pdf" | "text" | "download";
  url: string | null;
  sizeBytes: number;
}

function money(n: number | null | undefined): string {
  if (n == null) return "—";
  if (n >= 1_000_000) return `£${(n / 1_000_000).toFixed(1)}m`;
  return `£${Math.round(n).toLocaleString("en-GB")}`;
}

const ATTENTION: Record<string, string> = { GREEN: "Low", AMBER: "Medium", RED: "High" };
const BAND_TONE: Record<string, StatusTone> = { GREEN: "good", AMBER: "warn", RED: "alert" };

function topName(mix: { name: string; value: number }[]): string | null {
  return mix.filter((m) => m.name !== "Not stated").sort((a, b) => b.value - a.value)[0]?.name ?? null;
}

function Widget({ label, value, hint, navy }: { label: string; value: string; hint?: string; navy?: boolean }) {
  return (
    <div className={cn("rounded-xl border px-4 py-3", navy ? "border-transparent bg-gradient-to-br from-wb-hub to-wb-hub-deep text-wb-hub-ink" : "border-wb-line bg-wb-surface")}>
      <p className={cn("text-[10px] font-semibold uppercase tracking-[0.14em]", navy ? "text-wb-hub-muted" : "text-wb-ink-muted")}>{label}</p>
      <p className="mt-1 line-clamp-2 text-[15px] font-semibold leading-snug tabular-nums" title={value}>{value}</p>
      {hint && <p className={cn("mt-0.5 text-[11px]", navy ? "text-wb-hub-muted" : "text-wb-ink-muted")}>{hint}</p>}
    </div>
  );
}

function Column({ title, tone, lines, empty }: { title: string; tone: StatusTone; lines: SummaryLine[]; empty: string }) {
  return (
    <section className="rounded-xl border border-wb-line bg-wb-surface p-4">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-[13px] font-semibold">{title}</h4>
        <StatusPill tone={lines.length === 0 ? "unknown" : tone}>{lines.length}</StatusPill>
      </div>
      {lines.length === 0 ? (
        <p className="text-[12px] text-wb-ink-muted">{empty}</p>
      ) : (
        <ul className="space-y-2">
          {lines.map((l, i) => (
            <li key={i} className="text-[12px] leading-relaxed">
              {l.text}
              <span className="block text-[11px] text-wb-ink-muted">{l.source}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function DocumentViewer({ doc }: { doc: StoredDoc | null }) {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    setText(null);
    if (doc?.view === "text" && doc.url) {
      fetch(doc.url)
        .then((r) => r.text())
        .then((t) => setText(t.slice(0, 200_000)))
        .catch(() => setText("This document could not be loaded."));
    }
  }, [doc]);

  if (!doc) return <p className="p-6 text-sm text-wb-ink-muted">Choose a document.</p>;
  if (!doc.url) return <p className="p-6 text-sm text-wb-ink-muted">The link to this document could not be created.</p>;
  if (doc.view === "pdf") return <iframe title={doc.fileName} src={doc.url} className="h-[620px] w-full rounded-b-xl bg-wb-surface" />;
  if (doc.view === "text")
    return <pre className="h-[620px] overflow-auto whitespace-pre-wrap break-words p-5 font-mono text-[12px] leading-relaxed">{text ?? "Loading…"}</pre>;
  if (/\.(xlsx|xlsm|xls|csv)$/i.test(doc.fileName)) return <SheetViewer doc={doc} />;
  return (
    <div className="flex h-[300px] flex-col items-center justify-center gap-3 p-6 text-center text-sm text-wb-ink-muted">
      <FileText className="size-8" aria-hidden />
      <p>This file type cannot be shown in the browser.</p>
      <a href={doc.url} className="inline-flex items-center gap-1.5 rounded-lg border border-wb-line px-3 py-1.5 font-semibold text-wb-ink hover:bg-wb-canvas">
        <Download className="size-4" aria-hidden /> Download {doc.fileName}
      </a>
    </div>
  );
}

/** Rows shown per sheet. A schedule longer than this says so rather than scrolling forever. */
const SHEET_ROW_CAP = 500;

/**
 * A spreadsheet as a read-only table, sheet by sheet, cells exactly as stored.
 * Parsed in the browser from the same file the run read; nothing here can edit
 * it, and a value is changed only through an override, which is recorded.
 */
function SheetViewer({ doc }: { doc: StoredDoc }) {
  const [sheets, setSheets] = useState<{ name: string; rows: string[][]; total: number }[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    let cancelled = false;
    setSheets(null);
    setError(null);
    setActive(0);
    (async () => {
      try {
        const res = await fetch(doc.url!);
        if (!res.ok) throw new Error(`The file could not be fetched (${res.status}).`);
        const XLSX = await import("xlsx");
        const wb = XLSX.read(new Uint8Array(await res.arrayBuffer()), { type: "array", cellDates: true });
        const out = wb.SheetNames.map((name) => {
          const raw = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[name], { header: 1, blankrows: false, defval: "", raw: false });
          const rows = raw.map((r) => (r ?? []).map((c) => (c == null ? "" : String(c))));
          return { name, rows: rows.slice(0, SHEET_ROW_CAP), total: rows.length };
        });
        if (!cancelled) setSheets(out);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [doc]);

  if (error)
    return (
      <div className="p-6 text-sm text-wb-ink-muted">
        <p>This spreadsheet could not be shown: {error}</p>
        <a href={doc.url!} className="mt-2 inline-flex items-center gap-1.5 font-semibold text-wb-accent hover:underline"><Download className="size-4" aria-hidden /> Download {doc.fileName}</a>
      </div>
    );
  if (!sheets) return <p className="p-6 text-sm text-wb-ink-muted">Loading spreadsheet…</p>;
  const sheet = sheets[active];
  const width = Math.max(0, ...sheet.rows.map((r) => r.length));
  return (
    <div>
      <div className="flex items-center justify-between gap-2 border-b border-wb-line px-3 py-2">
        <div className="flex flex-wrap gap-1">
          {sheets.map((sh, i) => (
            <button key={sh.name} type="button" onClick={() => setActive(i)} className={cn("rounded-md px-2.5 py-1 text-[11px] font-semibold", i === active ? "bg-wb-accent-surface text-wb-accent" : "text-wb-ink-muted hover:text-wb-ink")}>
              {sh.name}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-wb-ink-muted">Read only</span>
      </div>
      <div className="h-[580px] overflow-auto">
        <table className="border-collapse text-[11px] tabular-nums">
          <thead className="sticky top-0 bg-wb-canvas text-wb-ink-muted">
            <tr>
              <th className="border border-wb-line px-2 py-1" />
              {Array.from({ length: width }, (_, c) => (
                <th key={c} className="border border-wb-line px-2 py-1 font-semibold">{columnLetter(c)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sheet.rows.map((r, i) => (
              <tr key={i}>
                <td className="border border-wb-line bg-wb-canvas px-2 py-1 text-right text-wb-ink-muted">{i + 1}</td>
                {Array.from({ length: width }, (_, c) => (
                  <td key={c} className="max-w-[220px] truncate whitespace-nowrap border border-wb-line px-2 py-1" title={r[c] ?? ""}>{r[c] ?? ""}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {sheet.total > sheet.rows.length && (
          <p className="px-3 py-2 text-[11px] text-wb-ink-muted">Showing the first {sheet.rows.length} of {sheet.total} rows. Download the file to see the rest.</p>
        )}
      </div>
    </div>
  );
}

function columnLetter(i: number): string {
  let s = "";
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}

export function RunJourney({ run, onOpenTab }: { run: JourneyRun; onOpenTab: (tab: "decision" | "process" | "dossier" | "documents") => void }) {
  const d = run.dossier;
  const reached = journeyStepFor(run.state);
  const gaps = new Set(d.stepsNotRun.map((x) => GAP_STEP[x.step]).filter((n) => n != null));
  const [step, setStep] = useState<StepKey>(STEPS[reached].key);

  const summary = useMemo(() => buildRunSummary(d, run.narrative), [d, run.narrative]);
  const classified = d.documents ?? [];
  const premium = run.quote?.premium?.expected ?? null;
  const es = d.executiveSummary;

  return (
    <div className="mt-5 space-y-5">
      {/* --- What this submission is, at a glance ------------------------ */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Widget label="Broker" value={es.broker ?? "Not stated"} />
        <Widget label="Policy inception" value={es.effectiveDate ?? "Not stated"} />
        <Widget label="Quote by" value={es.quoteDeadline ?? "Not stated"} />
        <Widget label="Sum insured" value={money(es.totalInsuredValue)} hint="Summed from the schedule rows" navy />
        <Widget
          label="Suggested premium"
          value={premium != null ? money(premium) : "Not priced"}
          hint={premium != null ? "A suggestion for the underwriter to recheck" : "No price was produced for this run"}
          navy
        />
      </div>

      {/* --- The journey ---------------------------------------------------- */}
      <section className="rounded-xl border border-wb-line bg-wb-surface">
        <ol className="flex flex-wrap items-start gap-y-3 border-b border-wb-line px-4 py-4">
          {STEPS.map((s, i) => {
            const gap = gaps.has(i) && i <= reached;
            const done = i < reached && !gap;
            const isCurrent = i === reached;
            const active = step === s.key;
            return (
              <li key={s.key} className="flex flex-1 items-center">
                <button type="button" onClick={() => setStep(s.key)} aria-current={active ? "step" : undefined} className="flex min-w-[110px] flex-col items-center gap-1.5 px-1 text-center">
                  <span
                    className={cn(
                      "flex size-8 items-center justify-center rounded-full border-2 text-[12px] font-bold transition-colors",
                      gap ? "border-wb-warn bg-wb-warn-surface text-wb-warn" : done ? "border-wb-good bg-wb-good text-wb-accent-ink" : isCurrent ? "border-wb-accent bg-wb-accent-surface text-wb-accent" : "border-wb-line bg-wb-surface text-wb-ink-muted",
                      active && "ring-2 ring-wb-accent ring-offset-2"
                    )}
                  >
                    {gap ? "!" : done ? <Check className="size-4" aria-hidden /> : i + 1}
                  </span>
                  <span className={cn("text-[12px] font-medium", active ? "text-wb-ink" : "text-wb-ink-muted")}>{s.label}</span>
                  {gap && <span className="text-[10px] font-semibold text-wb-warn">Partly not run</span>}
                </button>
                {i < STEPS.length - 1 && <span className={cn("mx-1 h-0.5 flex-1", done ? "bg-wb-good" : "bg-wb-line")} aria-hidden />}
              </li>
            );
          })}
        </ol>

        <div className="p-5">
          {step === "received" && (
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
              <div>
                <h3 className="text-[15px] font-semibold">What the broker sent</h3>
                <p className="mb-3 text-[12px] text-wb-ink-muted">Each file, what it was identified as, and why.</p>
                <ul className="divide-y divide-wb-line rounded-lg border border-wb-line">
                  {classified.length === 0 && <li className="px-4 py-3 text-[13px] text-wb-ink-muted">This run did not record its document list.</li>}
                  {classified.map((c) => (
                    <li key={c.fileName} className="flex items-start gap-3 px-4 py-3">
                      <Check className="mt-0.5 size-4 shrink-0 text-wb-good" aria-hidden />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium">{c.fileName}</p>
                        <p className="text-[12px] text-wb-ink-muted">
                          {DOC_KIND_LABEL[c.kind] ?? c.kind}
                          {c.reasons[0] && ` · ${c.reasons[0]}`}
                        </p>
                      </div>
                    </li>
                  ))}
                  {(d.unreadableDocuments ?? []).map((u) => (
                    <li key={u.fileName} className="flex items-start gap-3 px-4 py-3">
                      <CircleAlert className="mt-0.5 size-4 shrink-0 text-wb-alert" aria-hidden />
                      <div><p className="text-[13px] font-medium">{u.fileName}</p><p className="text-[12px] text-wb-alert">Could not be read: {u.reason}</p></div>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-[15px] font-semibold">Checklist</h3>
                <p className="mb-3 text-[12px] text-wb-ink-muted">What this line requires that did not arrive.</p>
                {d.missingInformation.missingDocuments.length === 0 ? (
                  <StatusPill tone="good">Everything required arrived</StatusPill>
                ) : (
                  <ul className="space-y-2">
                    {d.missingInformation.missingDocuments.map((m) => (
                      <li key={m.label} className="flex items-start gap-2 text-[13px]">
                        <CircleAlert className={cn("mt-0.5 size-4 shrink-0", m.critical ? "text-wb-alert" : "text-wb-warn")} aria-hidden />
                        <span>{m.label.charAt(0).toUpperCase() + m.label.slice(1)} <span className="text-wb-ink-muted">{m.critical ? "required before a quote" : "helpful"}</span></span>
                      </li>
                    ))}
                  </ul>
                )}
                {d.missingInformation.missingDocuments.length > 0 && (
                  <button className="mt-4 text-[12px] font-semibold text-wb-accent" onClick={() => onOpenTab("dossier")}>
                    Ask the broker for these <ChevronRight className="inline size-3.5" aria-hidden />
                  </button>
                )}
              </div>
            </div>
          )}

          {step === "review" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <StatusPill tone="info">{classified.length} documents read</StatusPill>
                <StatusPill tone={d.reconciliation.conflictCount > 0 ? "alert" : "good"}>
                  {d.reconciliation.conflictCount} figure{d.reconciliation.conflictCount === 1 ? "" : "s"} in conflict
                </StatusPill>
                <StatusPill tone={d.missingInformation.missingDocuments.length > 0 ? "warn" : "good"}>
                  {d.missingInformation.missingDocuments.length} missing
                </StatusPill>
                <StatusPill tone={d.validation.verdict === "Complete" ? "good" : "warn"}>{d.validation.verdict}</StatusPill>
              </div>
              {d.reconciliation.conflictCount > 0 && (
                <ul className="space-y-1.5 text-[13px]">
                  {d.reconciliation.fields.filter((f) => f.conflict).map((f) => (
                    <li key={f.field}>
                      <span className="font-medium">{f.field}:</span> the documents disagree; the run used {f.reconciledValue} from {f.reconciledSource.document}.
                    </li>
                  ))}
                </ul>
              )}
              <button className="text-[12px] font-semibold text-wb-accent" onClick={() => onOpenTab("documents")}>
                View each file beside what was read from it <ChevronRight className="inline size-3.5" aria-hidden />
              </button>
            </div>
          )}

          {step === "risk" && (
            <div className="space-y-3">
              <h3 className="text-[15px] font-semibold">Construction, occupancy, protection and exposure</h3>
              {d.cope.available ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <Widget label="Locations" value={String(d.cope.locations.length)} />
                  <Widget label="Main construction" value={topName(d.cope.account.constructionMix) ?? "Not stated"} />
                  <Widget label="Sprinklered" value={d.cope.account.protectionSummary.sprinkleredPct == null ? "Not stated" : `${Math.round(d.cope.account.protectionSummary.sprinkleredPct)}% of sum insured`} />
                  <Widget label="Flood-exposed" value={d.cope.account.exposureSummary.floodExposedPct == null ? "No flood zones supplied" : `${Math.round(d.cope.account.exposureSummary.floodExposedPct)}% of sum insured`} />
                </div>
              ) : (
                <p className="text-[13px] text-wb-ink-muted">{d.cope.unavailableReason}</p>
              )}
              <button className="text-[12px] font-semibold text-wb-accent" onClick={() => onOpenTab("dossier")}>
                COPE by location, losses, accumulation and validation <ChevronRight className="inline size-3.5" aria-hidden />
              </button>
            </div>
          )}

          {step === "assessment" && (
            <div className="grid gap-4 lg:grid-cols-3">
              <section className="rounded-xl border border-wb-line p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-wb-ink-muted">Attention needed</p>
                <div className="mt-2"><StatusPill tone={BAND_TONE[d.triage.band] ?? "unknown"}>{ATTENTION[d.triage.band] ?? d.triage.band}</StatusPill></div>
                <p className="mt-2 text-[12px] text-wb-ink-muted">Complexity {d.triage.complexityScore}/100, from weighted factors set in Admin Studio.</p>
                <ul className="mt-2 space-y-1 text-[12px]">{d.triage.drivers.slice(0, 4).map((x) => <li key={x}>· {x}</li>)}</ul>
              </section>
              <section className="rounded-xl border border-wb-line p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-wb-ink-muted">Suggested position</p>
                {d.appetite ? (
                  <>
                    <p className="mt-2 text-[18px] font-semibold">{d.appetite.decision}</p>
                    <p className="text-[12px] text-wb-ink-muted">Weighted risk score {d.appetite.compositeScore}/100. A suggestion; the underwriter decides.</p>
                    <p className="mt-2 text-[12px] leading-relaxed">{d.appetite.rationale}</p>
                  </>
                ) : (
                  <p className="mt-2 text-[13px] text-wb-ink-muted">No position was reached: the scoring step did not run. {d.stepsNotRun.map((s) => s.reason).join(" ")}</p>
                )}
                <p className="mt-3 text-[12px]">
                  <span className="font-semibold">Suggested premium: </span>
                  {premium != null ? `${money(premium)} (range ${money(run.quote?.premium?.min)} to ${money(run.quote?.premium?.max)}), for recheck` : "not priced"}
                </p>
              </section>
              <section className="rounded-xl border border-wb-line p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-wb-ink-muted">Compliance</p>
                <ul className="mt-2 space-y-2">
                  {d.compliance.checks.map((c) => (
                    <li key={c.id} className="flex items-start justify-between gap-2 text-[12px]">
                      <span>{c.description}</span>
                      <StatusPill tone={c.status === "PASS" ? "good" : c.status === "NOT_RUN" ? "unknown" : c.status === "FAIL" ? "alert" : "warn"}>
                        {c.status === "NOT_RUN" ? "Not run" : c.status === "PASS" ? "Pass" : c.status === "FAIL" ? "Fail" : "Review"}
                      </StatusPill>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          )}

          {step === "summary" && (
            <div className="space-y-4">
              {run.narrative && <p className="rounded-xl bg-wb-canvas px-4 py-3 text-[14px] leading-relaxed">{run.narrative.headline}</p>}
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <Column title="Key findings" tone="info" lines={summary.keyFindings} empty="No agent recorded a finding." />
                <Column title="Risk flags" tone="alert" lines={summary.riskFlags} empty="No critical or major flag." />
                <Column title="Anomalies" tone="warn" lines={summary.anomalies} empty="No figure disagreed between documents." />
                <Column title="Recommended actions" tone="info" lines={summary.actions} empty="Nothing outstanding." />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-wb-accent bg-wb-accent-surface px-4 py-3">
                <p className="text-[13px]">The workbench has prepared the case. The decision is yours, and it is recorded with your reasons.</p>
                <button onClick={() => onOpenTab("decision")} className="rounded-lg bg-wb-accent px-4 py-2 text-sm font-semibold text-wb-accent-ink hover:bg-wb-accent-hover">
                  Go to the decision
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* The full agent pipeline lives on the Process map tab; this line points there rather than repeating it. */}
      <button
        type="button"
        onClick={() => onOpenTab("process")}
        className="flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-wb-line bg-wb-surface px-5 py-3 text-left text-[13px] hover:bg-wb-canvas"
      >
        <span>
          <span className="font-semibold">How this was prepared:</span> {d.processMap.steps.length} steps,{" "}
          {d.processMap.steps.filter((x) => x.kind !== "model").length} by fixed rules and {d.processMap.steps.filter((x) => x.kind === "model").length} by a language model
          {d.stepsNotRun.length > 0 && `, ${d.stepsNotRun.length} did not run`}.
        </span>
        <span className="font-semibold text-wb-accent">Process map <ChevronRight className="inline size-3.5" aria-hidden /></span>
      </button>
    </div>
  );
}
