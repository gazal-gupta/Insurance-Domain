/* eslint-disable @typescript-eslint/no-explicit-any --
   The streamed `working` state is untyped JSON from the UC5 pipeline and every nested
   `any` here derives from it. Typing it belongs with the UC5 owner; this unblocks the
   production build without changing behaviour. */
"use client";

import { useState } from "react";
import Link from "next/link";
import { Play, Loader2, ScrollText } from "lucide-react";
import { AppHeader } from "@/components/bordereaux-workbench/panels/app-header";
import {
  AgentCard,
  DecisionBanner,
  NotAssessedPanel,
  StepTracker,
  type StepState,
} from "@/components/bordereaux-workbench/panels/pipeline-panels";
import {
  EmptyFindings,
  FindingsTable,
  type FindingRow,
} from "@/components/bordereaux-workbench/panels/findings-panels";

// UC5 Workbench.
//
// Progress is real backend state, not an estimated timer: every line in the
// tracker is an event the pipeline emitted as that agent actually started or
// finished, streamed as NDJSON from /api/bordereaux-workbench/process.

const STEPS: Omit<StepState, "status" | "detail" | "ms">[] = [
  { agent: "agent1_binder_terms", label: "Binder Terms Extractor", order: 1, kind: "llm" },
  { agent: "agent2_profiler", label: "File Profiler", order: 2, kind: "deterministic", whyNotAModel: "Structure detection has one right answer and it is checkable. Where the header row is, is not a judgement." },
  { agent: "agent3_column_mapper", label: "Column Mapper", order: 3, kind: "llm" },
  { agent: "agent4_row_validator", label: "Row Validator", order: 4, kind: "deterministic", whyNotAModel: "Validation against a published standard. A model that mostly applies a format rule produces a file that mostly passes DDM, which is the same as failing." },
  { agent: "agent5_binder_compliance", label: "Binder Compliance / Breach Detector", order: 5, kind: "deterministic", whyNotAModel: "A breach allegation against a coverholder must be reproducible, defensible at audit, identical on every re-run, and it carries a contractual consequence. A model could invent a limit, a territory or a clause." },
  { agent: "agent6_accumulation", label: "Aggregate & Accumulation", order: 6, kind: "deterministic", whyNotAModel: "Arithmetic. Aggregate erosion against a binder cap is not a judgement." },
  { agent: "agent7_screening", label: "Sanctions & Tax Screening", order: 7, kind: "deterministic", whyNotAModel: "Never generates a designation or a tax rate — both come from a reference corpus, so a match cannot be invented." },
  { agent: "agent8_reconciliation", label: "Claims↔Risk Reconciliation", order: 8, kind: "deterministic", whyNotAModel: "Set reconciliation between two files. A claim with no matching risk is a factual absence, not a judgement." },
  { agent: "guardrail_clause_support", label: "Clause-support guardrail", order: 9, kind: "hybrid" },
  { agent: "agent9_coverholder", label: "Coverholder Performance & Outcomes", order: 10, kind: "hybrid" },
  { agent: "agent10_audit_pack", label: "Audit Pack Drafter", order: 11, kind: "llm" },
];

interface ResultEvent {
  fileId: number;
  binderId: number;
  decision: string;
  decisionReasons: string[];
  findings: number;
  notAssessed: string[];
  totalMs: number;
  working: any;
}

export default function BordereauxWorkbenchPage() {
  const [riskFileId, setRiskFileId] = useState("ugly-june-2026");
  const [withClaims, setWithClaims] = useState(true);
  const [extractBinder, setExtractBinder] = useState(false);
  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState<StepState[]>(
    STEPS.map((s) => ({ ...s, status: "pending", detail: "" }))
  );
  const [result, setResult] = useState<ResultEvent | null>(null);
  const [findings, setFindings] = useState<FindingRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setRunning(true);
    setResult(null);
    setFindings([]);
    setError(null);
    setSteps(STEPS.map((s) => ({ ...s, status: "pending", detail: "" })));

    const res = await fetch("/api/bordereaux-workbench/process", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        riskFileId,
        claimsFileId: withClaims ? "claims-june-2026" : undefined,
        extractBinder,
        daysLate: 22,
      }),
    });

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    const apply = (e: any) => {
      if (e.type === "agent_start" || e.type === "agent_done" || e.type === "agent_skipped") {
        setSteps((prev) =>
          prev.map((s) =>
            s.agent === e.agent
              ? {
                  ...s,
                  status: e.type === "agent_start" ? "running" : e.type === "agent_skipped" ? "skipped" : "done",
                  detail: e.detail ?? e.reason ?? s.detail,
                  ms: e.ms,
                }
              : s
          )
        );
      }
      if (e.type === "error") {
        setError(e.message);
        setSteps((prev) => prev.map((s) => (s.status === "running" ? { ...s, status: "error" } : s)));
      }
      if (e.type === "result") {
        setResult(e);
        // The deterministic agents emit no individual event — they run inside
        // one synchronous pass — so they are marked done together when the
        // result arrives, with what each of them actually produced.
        setSteps((prev) =>
          prev.map((s) => {
            if (s.status !== "pending") return s;
            const w = e.working;
            const detail: Record<string, string> = {
              agent2_profiler: `${w.profile.sheet}, ${w.profile.rowCount} rows, basis ${w.profile.basis}`,
              agent4_row_validator: `${w.mappedColumns.length} columns mapped`,
              agent5_binder_compliance: `${w.terms.filter((t: any) => t.verified).length} verified binder terms applied`,
              agent6_accumulation: `${fmt(w.accumulation.totalSumInsured)} total sum insured, ${w.accumulation.aggregateUsedPct}% of the aggregate`,
              agent7_screening: `${w.screening.namesScreened} names screened, ${w.screening.taxAssessed} rows tax-checked`,
              agent8_reconciliation: w.reconciliation
                ? `${w.reconciliation.claimsMatched} claims matched, ${w.reconciliation.claimsOrphaned} orphaned`
                : "no claims bordereau supplied",
              guardrail_clause_support: `${w.guardrails.citationsChecked} citations checked, ${w.guardrails.supportBlocked} blocked, ${w.guardrails.supportWeak} weak`,
            };
            return detail[s.agent] ? { ...s, status: "done", detail: detail[s.agent] } : s;
          })
        );
        fetch(`/api/bordereaux-workbench/files/${e.fileId}/findings`)
          .then((r) => r.json())
          .then((b) => setFindings(b.findings ?? []));
      }
    };

    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) if (line.trim()) apply(JSON.parse(line));
    }
    setRunning(false);
  }

  const w = result?.working;

  return (
    <main className="min-h-screen bg-slate-50">
      <AppHeader active="workbench" />

      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          {/* Intake */}
          <div className="space-y-4">
            <section className="rounded-xl border bg-white p-4">
              <h2 className="text-sm font-semibold text-slate-900">Bordereau</h2>
              <p className="mt-1 text-xs text-slate-600">
                Kestrel Underwriting Limited · UK Property SME · binder B1234KES2026001
              </p>

              <label className="mt-3 block text-xs font-medium text-slate-700">Risk bordereau</label>
              <select
                value={riskFileId}
                onChange={(e) => setRiskFileId(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
              >
                <option value="ugly-june-2026">June 2026 — as received</option>
                <option value="clean-june-2026">June 2026 — clean control</option>
              </select>
              <p className="mt-1.5 text-[11px] text-slate-500">
                {riskFileId === "ugly-june-2026"
                  ? "Three sheets, five rows of file furniture above a merged two-row header, a hidden column, numbers stored as text and four seeded defects."
                  : "The false-positive control. Every mandatory CRS field present and every value correct — this file must produce zero findings."}
              </p>

              <label className="mt-3 flex items-center gap-2 text-xs text-slate-700">
                <input type="checkbox" checked={withClaims} onChange={(e) => setWithClaims(e.target.checked)} />
                Include the claims bordereau (enables reconciliation)
              </label>
              <label className="mt-1.5 flex items-center gap-2 text-xs text-slate-700">
                <input type="checkbox" checked={extractBinder} onChange={(e) => setExtractBinder(e.target.checked)} />
                Re-extract binder terms from the PDF with Agent 1
              </label>
              <p className="mt-1 text-[11px] text-slate-500">
                Off by default: the binder&apos;s terms are already extracted and clause-verified, and
                re-running costs a model call for the same answer.
              </p>

              <button
                type="button"
                onClick={run}
                disabled={running}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#7C3AED] px-3 py-2 text-sm font-medium text-white hover:bg-[#6D28D9] disabled:opacity-60"
              >
                {running ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Play className="size-4" aria-hidden />}
                {running ? "Processing…" : "Process bordereau"}
              </button>
            </section>

            <StepTracker steps={steps} running={running} />

            {result && (
              <Link
                href={`/bordereaux/audit/${result.fileId}`}
                className="flex items-center justify-center gap-2 rounded-xl border bg-white p-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <ScrollText className="size-4" aria-hidden />
                Audit trail for this run
              </Link>
            )}
          </div>

          {/* Results */}
          <div className="space-y-4">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">{error}</div>
            )}

            {!result && !running && (
              <div className="rounded-xl border bg-white p-8 text-center">
                <h1 className="text-lg font-semibold text-slate-900">
                  Delegated Authority / Bordereaux Intelligence
                </h1>
                <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
                  Reads a coverholder bordereau and the binding authority agreement that governs it,
                  maps the file to Lloyd&apos;s Coverholder Reporting Standards v5.2, and checks every row
                  against the binder. Every finding names the cell it came from and, for a breach, the
                  clause it alleges was breached.
                </p>
                <p className="mx-auto mt-3 max-w-xl text-xs text-slate-500">
                  Six of the ten agents make no model call at all. Each one says why on its card once
                  the pipeline has run.
                </p>
              </div>
            )}

            {result && (
              <>
                <DecisionBanner decision={result.decision} reasons={result.decisionReasons} />

                <div className="grid gap-3 sm:grid-cols-3">
                  <Stat label="Findings" value={String(result.findings)} />
                  <Stat label="Rows read" value={String(w.profile.rowCount)} />
                  <Stat label="Processing" value={`${(result.totalMs / 1000).toFixed(1)}s`} />
                </div>

                <section>
                  <h2 className="mb-2 text-sm font-semibold text-slate-900">Findings</h2>
                  {findings.length === 0 ? <EmptyFindings /> : <FindingsTable findings={findings} />}
                </section>

                <NotAssessedPanel items={result.notAssessed} />

                <section className="space-y-3">
                  <h2 className="text-sm font-semibold text-slate-900">What each agent did</h2>

                  <AgentCard
                    order={2}
                    title="File Profiler"
                    kind="deterministic"
                    whyNotAModel={STEPS[1].whyNotAModel}
                    detail={`Chose sheet "${w.profile.sheet}" of the workbook, found the header on row ${w.profile.headerRowIndex}, and read ${w.profile.rowCount} data rows.`}
                  >
                    <Field label="Bordereau type">{w.profile.detectedType}</Field>
                    <Field label="Basis">
                      {w.profile.basis}
                      {w.profile.basis === "unknown" && (
                        <span className="ml-1 text-xs text-slate-500">
                          — no movement or cumulative marker in any header; nothing was summed on this basis
                        </span>
                      )}
                    </Field>
                    <Field label="Hidden columns">{w.profile.hiddenColumns.join(", ") || "none"}</Field>
                    <Field label="Currencies">{w.profile.currencies.join(", ") || "none detected"}</Field>
                  </AgentCard>

                  <AgentCard
                    order={3}
                    title="Column Mapper"
                    kind="llm"
                    detail={`Code resolved ${w.mappedColumns.length} columns on its own. ${
                      w.mapperDecisions.length === 0
                        ? "Nothing was left for the model."
                        : `${w.mapperDecisions.length} column(s) went to the model.`
                    }`}
                  >
                    {w.mapperDecisions.length > 0 && (
                      <ul className="space-y-1.5">
                        {w.mapperDecisions.map((d: any) => (
                          <li key={d.column} className="rounded-md bg-slate-50 p-2 text-xs">
                            <span className="font-mono font-medium">{d.column}</span> &ldquo;{d.header}&rdquo; →{" "}
                            {d.chose ?? <em>declined</em>}{" "}
                            <span
                              className={
                                d.outcome === "accepted"
                                  ? "text-emerald-700"
                                  : d.outcome === "rejected_by_validator"
                                    ? "text-red-700"
                                    : "text-slate-500"
                              }
                            >
                              ({d.outcome.replace(/_/g, " ")})
                            </span>
                            <span className="mt-0.5 block text-slate-600">{d.rationale}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="text-xs text-slate-500">
                      The model never sees a row — only the header and about five sample values per
                      column. Its choice is then re-validated against the target field&apos;s own format, so
                      confidence never decides anything.
                    </p>
                  </AgentCard>

                  <AgentCard
                    order={5}
                    title="Binder Compliance / Breach Detector"
                    kind="deterministic"
                    whyNotAModel={STEPS[4].whyNotAModel}
                    detail={`Checked every row against ${w.terms.filter((t: any) => t.verified).length} binder terms, each located in the binder PDF by code.`}
                  >
                    <ul className="flex flex-wrap gap-1.5">
                      {w.terms.map((t: any) => (
                        <li
                          key={t.id}
                          className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-700"
                        >
                          {t.kind.replace(/_/g, " ")} · cl. {t.clause_ref} · p{t.page}
                        </li>
                      ))}
                    </ul>
                  </AgentCard>

                  <AgentCard
                    order={6}
                    title="Aggregate & Accumulation"
                    kind="deterministic"
                    whyNotAModel={STEPS[5].whyNotAModel}
                    detail={`${fmt(w.accumulation.totalSumInsured)} total sum insured against a ${fmt(w.accumulation.aggregateCap)} aggregate limit — ${w.accumulation.aggregateUsedPct}% used by this file alone.`}
                  >
                    <Field label="Gross written premium">{fmt(w.accumulation.totalGrossPremium)}</Field>
                    <Field label="Largest concentrations">
                      {w.accumulation.concentrations
                        .map((c: any) => `${c.key} (${c.count} risks, ${fmt(c.sumInsured)})`)
                        .join(" · ") || "none placed"}
                    </Field>
                    <p className="text-xs text-slate-500">
                      Prior periods are not included in these figures. One month under the cap says
                      nothing about the year.
                    </p>
                  </AgentCard>

                  <AgentCard
                    order={7}
                    title="Sanctions & Tax Screening"
                    kind="deterministic"
                    whyNotAModel={STEPS[6].whyNotAModel}
                    detail={`${w.screening.namesScreened} insured names screened against the UK Sanctions List (${w.screening.listPublished ?? "—"}); ${w.screening.taxAssessed} rows checked against the premium-tax rate for their own territory.`}
                  />

                  {w.reconciliation && (
                    <AgentCard
                      order={8}
                      title="Claims↔Risk Reconciliation"
                      kind="deterministic"
                      whyNotAModel={STEPS[7].whyNotAModel}
                      detail={`${w.reconciliation.claimsMatched} claims matched to a reported risk, ${w.reconciliation.claimsOrphaned} orphaned.`}
                    >
                      <Field label="Incurred in period">
                        {w.reconciliation.totalIncurred === null
                          ? "not computed — the claims basis is unknown, and summing a cumulative file would double-count every prior period"
                          : fmt(w.reconciliation.totalIncurred)}
                      </Field>
                    </AgentCard>
                  )}

                  <AgentCard
                    order={9}
                    title="Guardrails"
                    kind="hybrid"
                    detail={`${w.guardrails.citationsChecked} citations re-read against the file (${w.guardrails.citationsBlocked} blocked). ${w.guardrails.supportChecked} breach findings checked against the clause they cite: ${w.guardrails.supportBlocked} blocked, ${w.guardrails.supportWeak} downgraded to weak.`}
                  >
                    <p className="text-xs text-slate-600">
                      A finding is blocked only when the code layer and an isolated judge agree. A judge
                      verdict on its own downgrades a finding but never suppresses it — the judge is a
                      model, and an uncorroborated verdict hiding a correct breach is just a new way to
                      be wrong.
                    </p>
                    {!w.guardrails.judgeRan && (
                      <p className="rounded-md bg-amber-50 p-2 text-xs text-amber-900">
                        The isolated judge did not run on this pass, so breach findings were checked by
                        the code layer only. Nothing was suppressed because of it.
                      </p>
                    )}
                  </AgentCard>

                  {w.metrics.length > 0 && (
                    <AgentCard
                      order={10}
                      title="Coverholder Performance & Outcomes"
                      kind="hybrid"
                      detail="Every figure below is computed in code. The model may only interpret them, so each observation can be checked against the number beside it."
                    >
                      <dl className="space-y-1.5">
                        {w.metrics.map((m: any) => (
                          <div key={m.name} className="rounded-md bg-slate-50 p-2">
                            <dt className="text-xs font-medium text-slate-800">{m.name}</dt>
                            <dd className="text-xs text-slate-900">{m.value}</dd>
                            {m.caveat && <dd className="mt-0.5 text-[11px] text-slate-500">{m.caveat}</dd>}
                          </div>
                        ))}
                      </dl>
                      {w.consumerDuty && (
                        <div className="rounded-md border border-violet-200 bg-violet-50 p-2.5">
                          <p className="text-xs font-semibold text-violet-900">Consumer Duty</p>
                          <p className="mt-1 text-xs leading-relaxed text-violet-950">{w.consumerDuty}</p>
                        </div>
                      )}
                      {w.recommendedActions.length > 0 && (
                        <ul className="list-inside list-disc space-y-0.5 text-xs text-slate-700">
                          {w.recommendedActions.map((a: string) => (
                            <li key={a}>{a}</li>
                          ))}
                        </ul>
                      )}
                    </AgentCard>
                  )}

                  {w.auditPack && (
                    <AgentCard
                      order={11}
                      title="Audit Pack Drafter"
                      kind="llm"
                      detail={`Drafted the coverholder findings letter. ${
                        w.auditPackInvented.length > 0
                          ? `${w.auditPackInvented.length} invented finding reference(s) were stripped before display.`
                          : "Every finding it cited exists."
                      }`}
                    >
                      <p className="text-sm font-medium text-slate-900">{w.auditPack.subject}</p>
                      <p className="text-xs leading-relaxed text-slate-700">{w.auditPack.summary}</p>
                      {w.auditPack.sections.map((s: any) => (
                        <div key={s.heading} className="rounded-md bg-slate-50 p-2">
                          <p className="text-xs font-semibold text-slate-800">{s.heading}</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-slate-700">{s.body}</p>
                          {s.finding_ids.length > 0 && (
                            <p className="mt-1 font-mono text-[10px] text-slate-500">
                              cites {s.finding_ids.join(", ")}
                            </p>
                          )}
                        </div>
                      ))}
                    </AgentCard>
                  )}
                </section>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-white p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-0.5 text-lg font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-2 text-xs">
      <span className="w-40 shrink-0 text-slate-500">{label}</span>
      <span className="min-w-0 text-slate-900">{children}</span>
    </div>
  );
}

function fmt(n: number | null): string {
  if (n === null) return "—";
  return `GBP ${n.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`;
}
