"use client";

import { DocumentReviewTab } from "@/components/workbench/document-review-tab";
import { AiThinking } from "@/components/workbench/ai-thinking";
import { OntologyTab } from "@/components/workbench/ontology-tab";
import { ChartsTab, RenewalTab, ExplainTab } from "@/components/workbench/insight-tabs";
import { LondonMarketTab } from "@/components/workbench/london-market-tab";
import { CargoTab } from "@/components/workbench/cargo-tab";
import type { RiskDossier as ReviewDossier } from "@/lib/underwriting-workbench/stq/types";
import { stateLabel } from "@/lib/underwriting-workbench/stq/state";
import { QuoteSheetPanel } from "@/components/workbench/quote-sheet-panel";
import type { QuoteSheet } from "@/lib/underwriting-workbench/stq/types";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  RefreshCw,
  GitCompare,
  CheckCircle2,
  XCircle,
  MinusCircle,
  HelpCircle,
  Cpu,
  Code2,
  ArrowDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import { DecisionPanel } from "@/components/workbench/decision-panel";
import { BrokerRequestPanel } from "@/components/workbench/broker-request-panel";
import { WhatIfPanel } from "@/components/workbench/what-if-panel";
import { AgentOverview } from "@/components/workbench/agent-overview";
import { plainStepsNotRun } from "@/lib/underwriting-workbench/stq/plain-reason";
import { PipelineBoard } from "@/components/workbench/pipeline-board";
import { EvidenceTrigger } from "@/components/workbench/evidence-drawer";
import { ReconciliationPanel } from "@/components/workbench/reconciliation-panel";
import { CopePanel } from "@/components/workbench/cope-panel";
import { RunJourney } from "@/components/workbench/run-journey";
import type { RunNarrative } from "@/lib/underwriting-workbench/stq/run-narrative";
import {
  MetricTile,
  Panel,
  StatusPill,
  ProvenanceTag,
  HumanCheckpoint,
  RationaleBar,
  type StatusTone,
} from "@/components/workbench/primitives";

/**
 * One transaction, end to end.
 *
 * Four views of the same run, because four different people ask four different
 * questions of it: the underwriter wants the position, the auditor wants which
 * step produced it, the CFO wants what it cost, and model governance wants
 * which model saw what. They are tabs over one payload rather than four pages,
 * so none of them can drift from the others.
 *
 * The screen never asserts more than the run supports. A dossier assembled
 * without a language model carries `deterministic_only` and lists the steps
 * that did not run, at the top, before anything else — a risk nobody priced
 * must not be mistaken for one assessed and found unremarkable.
 */

// --- Types mirrored from lib/underwriting-workbench/stq -------------------

interface EvidenceRef {
  document: string;
  locator: string;
  value: string;
}
interface Finding {
  rule_id: string;
  rule_text: string;
  severity: string;
  status: string;
  detail: string;
  evidence: EvidenceRef[];
}
interface ComplianceCheck {
  id: string;
  description: string;
  status: string;
  detail: string;
  source: string;
  checkedAt: string;
  sourceAsAt: string | null;
  limitations: string[];
  evidence: EvidenceRef[];
}
interface FieldSource {
  document: string;
  locator: string;
  value: string;
  numericValue: number | null;
  evidenceType: "declared" | "computed" | "extracted" | "parsed";
}
interface ReconciledField {
  field: string;
  sources: FieldSource[];
  reconciledValue: string;
  reconciledSource: FieldSource;
  reason: string;
  conflict: boolean;
}
interface LocationCope {
  ref: string | null;
  address: string | null;
  construction: string | null;
  occupancy: string | null;
  protection: { sprinklered: boolean | null };
  exposure: { tiv: number; sharePct: number; floodZone: string | null };
  evidence: EvidenceRef[];
}
interface CopeProfile {
  available: boolean;
  unavailableReason: string | null;
  account: {
    constructionMix: { name: string; value: number }[];
    occupancyMix: { name: string; value: number }[];
    protectionSummary: { sprinkleredPct: number | null; unknownPct: number };
    exposureSummary: { totalTiv: number; floodExposedPct: number | null; topSector: string | null };
  };
  locations: LocationCope[];
}
interface ProcessStep {
  seq: number;
  step: string;
  label: string;
  agent: string | null;
  kind: string;
  purpose: string;
  trigger: string;
  rationale: string;
  dependsOn: string[];
  parallelWith: string[];
  status: string;
  durationMs: number;
  modelCalls: number;
  tokens: number;
  inputs: { label: string; value: string }[];
  outputs: { label: string; value: string }[];
  decisions: { statement: string; basis: string }[];
  note: string | null;
}
interface RunView {
  id: string;
  source: "saved" | "live-sample";
  synthetic: boolean;
  createdAt: string;
  submissionRef: string;
  productLine: string;
  state: string;
  auditNote: string;
  supersedesRunId: number | null;
  kpis: {
    machineSeconds: number | null;
    agentCalls: number | null;
    humanTouchpoints: number | null;
    aiAssistedMinutes: number | null;
    baselineManualMinutes: number | null;
    baselineIsAssumption: boolean;
    reductionPct: number | null;
    submissionToTriageSeconds: number | null;
    acceleratedPath: boolean | null;
    dataQualityScore: number | null;
    complexityScore: number | null;
    stepsRun: number | null;
    stepsSkipped: number | null;
    modelCalls: number | null;
    deterministicSteps: number | null;
    parallelSavingMs: number | null;
  };
  decisions: {
    id: number;
    createdAt: string;
    decision: string;
    decidedBy: string | null;
    rationale: string | null;
    overrideFlag: boolean;
    overrideReason: string | null;
    aiRecommendation: string | null;
    amendedPremium: number | null;
  }[];
  audit: {
    id: number;
    createdAt: string;
    agentName: string | null;
    inputSummary: string | null;
    provider: string | null;
    model: string | null;
    promptVersion: string | null;
    durationMs: number | null;
    tokens: number | null;
    guardrailTriggered: boolean | null;
  }[];
  quote: {
    status: string;
    premium: { min: number; expected: number; max: number } | null;
    /** Absent on runs saved before the market sheet existed — handled, not assumed. */
    marketTerms?: QuoteSheet | null;
  } | null;
  narrative: RunNarrative | null;
  dossier: {
    completeness: string;
    stepsNotRun: { step: string; reason: string }[];
    provenanceNotes: string[];
    executiveSummary: {
      insured: string | null;
      broker: string | null;
      lineLabel: string;
      effectiveDate: string | null;
      quoteDeadline: string | null;
      requestedLimit: string | null;
      totalInsuredValue: number | null;
      appetiteDecision: string;
      triageBand: string;
      autonomy: string;
      recommendation: string;
    };
    validation: {
      verdict: string;
      findings: Finding[];
      dataQualityScore: number;
      counts: { critical: number; major: number; minor: number; passed: number; notApplicable: number };
    };
    reconciliation: { fields: ReconciledField[]; conflictCount: number };
    cope: CopeProfile;
    triage: {
      band: string;
      complexityScore: number;
      bands: { green: number; amber: number };
      drivers: string[];
      components: { key: string; label: string; weight: number; score: number; rationale: string }[];
    };
    appetite: {
      decision: string;
      compositeScore: number;
      rationale: string;
      dimensionScores: Record<
        string,
        { score: number; rationale: string; cited_rules: string[]; anchor?: { source: "code"; basis: string; modelScore: number } }
      >;
      scoreAnchors: { anchored: { dimension: string }[]; notAnchored: { dimension: string; reason: string }[] };
    } | null;
    compliance: { overall: string; incomplete: boolean; checks: ComplianceCheck[] };
    configStamp?: { version: number | null; source: string };
    overrides?: { applied: unknown[] };
    missingInformation: { items: string[]; missingDocuments: { label: string; critical: boolean }[] };
    processMap: {
      steps: ProcessStep[];
      totalSteps: number;
      stepsRun: number;
      stepsSkipped: number;
      deterministicSteps: number;
      modelSteps: number;
      modelCalls: number;
      totalTokens: number;
      sumOfStepMs: number;
      elapsedMs: number;
      parallelSavingMs: number;
    };
    stateHistory: { from: string | null; to: string; at: string; reason: string }[];
  } | null;
}

const BAND_TONE: Record<string, StatusTone> = { GREEN: "good", AMBER: "warn", RED: "alert" };
const APPETITE_TONE: Record<string, StatusTone> = { Accept: "good", Refer: "warn", Decline: "alert" };
const STATUS_TONE: Record<string, StatusTone> = {
  PASS: "good",
  FAIL: "alert",
  REVIEW: "warn",
  NOT_RUN: "unknown",
  ok: "good",
  degraded: "warn",
  failed: "alert",
  skipped: "unknown",
};

function StatusGlyph({ status }: { status: string }) {
  const c = "size-4 shrink-0";
  if (status === "PASS" || status === "pass" || status === "ok")
    return <CheckCircle2 className={cn(c, "text-wb-good")} aria-hidden />;
  if (status === "FAIL" || status === "fail" || status === "failed")
    return <XCircle className={cn(c, "text-wb-alert")} aria-hidden />;
  if (status === "NOT_RUN" || status === "skipped")
    return <MinusCircle className={cn(c, "text-wb-unknown")} aria-hidden />;
  return <HelpCircle className={cn(c, "text-wb-warn")} aria-hidden />;
}

function money(n: number | null | undefined): string {
  if (n == null) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}m`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}k`;
  return String(Math.round(n));
}

type Tab = "overview" | "documents" | "charts" | "renewal" | "slip" | "cargo" | "explain" | "ontology" | "dossier" | "quote" | "decision" | "process" | "cycle" | "audit";

const TABS: { key: Tab; label: string; question: string }[] = [
  // Overview opens by default. Someone arriving at a run for the first time
  // wants "what happened and what do I do", not a validation table — and the
  // detail is one click behind, not hidden.
  { key: "overview", label: "Overview", question: "What happened, in plain English?" },
  { key: "documents", label: "Document review", question: "What arrived, and what was read from it?" },
  { key: "charts", label: "Charts", question: "What does the schedule, the loss history and the accounts look like?" },
  { key: "renewal", label: "Renewal change", question: "What is different from last year?" },
  { key: "slip", label: "Slip & our line", question: "What did the leader write, and what line would we follow with?" },
  { key: "cargo", label: "Cargo", question: "What moves, how, through where, and how much sits still?" },
  { key: "explain", label: "Why this result", question: "How was the score built, and what did each agent conclude?" },
  { key: "ontology", label: "Ontology", question: "Which insurance facts did this submission give us, and how do they link?" },
  { key: "dossier", label: "Dossier", question: "What is the position, in detail?" },
  // Between the position and the decision, because that is the order the work
  // happens in: this is what would go to the broker, and the decision is
  // whether it does.
  { key: "quote", label: "Quote", question: "What would go to the broker?" },
  { key: "decision", label: "Decision", question: "What did the underwriter do about it?" },
  { key: "process", label: "Process map", question: "Which step decided it, and on what?" },
  { key: "cycle", label: "Cycle time", question: "What did it cost?" },
  { key: "audit", label: "Audit trail", question: "Which model saw what?" },
];

export default function RunDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "sample";
  const [run, setRun] = useState<RunView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("overview");
  const [openStep, setOpenStep] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/underwriting-workbench/stq/run-view/${id}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `Request failed (${res.status})`);
      setRun(json.run as RunView);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const d = run?.dossier ?? null;
  const hasCargo = Boolean(d && (d as unknown as ReviewDossier).cargo);
  const hasSlip = Boolean(d && ((d as unknown as ReviewDossier).londonMarket || (d as unknown as ReviewDossier).londonMarketNotRun));
  const summary = d?.executiveSummary;

  return (
    <WorkbenchShell
      active="underwriting"
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="runs"
      breadcrumb={["Operations", "Transaction ledger", run?.submissionRef ?? String(id)]}
      workspace={{ name: "Underwriting", scope: "Commercial Property · Cyber" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link
            href="/underwriting/runs"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-wb-ink-muted transition-colors hover:text-wb-ink"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            Transaction ledger
          </Link>
          <h1 className="mt-2 flex flex-wrap items-center gap-2.5 text-[28px] font-semibold leading-tight tracking-tight">
            {summary?.insured ?? run?.submissionRef ?? "Loading…"}
            {run?.synthetic && <ProvenanceTag kind="synthetic" label="Sample pack" />}
            {(run?.dossier?.overrides?.applied.length ?? 0) > 0 && (
              <StatusPill tone="warn">{run!.dossier!.overrides!.applied.length} value{run!.dossier!.overrides!.applied.length === 1 ? "" : "s"} overridden by an underwriter</StatusPill>
            )}
          </h1>
          {run && (
            <p className="mt-1 text-sm text-wb-ink-muted">
              <span className="font-mono">{run.submissionRef}</span> · {summary?.lineLabel ?? run.productLine}
              {summary?.broker && ` · via ${summary.broker}`} · {stateLabel(run.state)}
              {run.dossier && ` · Rules: ${run.dossier.configStamp ? (run.dossier.configStamp.version == null ? "shipped defaults" : `version ${run.dossier.configStamp.version}`) : "not recorded"}`}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {/* Offered on every saved run rather than only where a sibling is
              known: the comparison page says plainly when there is only one
              run, which is better than a control that appears and disappears. */}
          {run && run.source === "saved" && (
            <Link
              href={`/underwriting/runs/compare?ref=${encodeURIComponent(run.submissionRef)}`}
              className="inline-flex items-center gap-2 rounded-lg border border-wb-line bg-wb-surface px-3.5 py-2.5 text-sm font-semibold transition-colors hover:bg-wb-canvas"
            >
              <GitCompare className="size-4" aria-hidden />
              What changed
            </Link>
          )}
          <button
            onClick={() => void load()}
            aria-label="Refresh"
            className="rounded-lg border border-wb-line bg-wb-surface p-2.5 text-wb-ink-muted transition-colors hover:text-wb-ink"
          >
            <RefreshCw className={cn("size-4", loading && "animate-spin")} aria-hidden />
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-5 rounded-lg border border-wb-alert bg-wb-alert-surface px-4 py-3 text-sm text-wb-alert">
          {error}
        </p>
      )}

      {/* What this record is, and is not. Before anything else on the page. */}
      {run && (
        <div className="mt-5 space-y-2.5">
          {run.source === "live-sample" && (
            <div className="rounded-lg border border-wb-info bg-wb-info-surface px-4 py-3">
              <p className="text-[13px] font-semibold text-wb-info">
                Computed on request — not a transaction record
              </p>
              <p className="mt-1 text-xs leading-relaxed text-wb-info">
                This run was produced from the shipped sample pack when you opened the page and
                nothing was written, so it has no audit trail and will not be here tomorrow.
                Everything below is reproducible from documents in the pack. Apply{" "}
                <code className="font-mono">supabase/bundle.sql</code> to start keeping records.
              </p>
            </div>
          )}
          {d && d.completeness !== "full" && (
            <div className="rounded-lg border border-wb-warn bg-wb-warn-surface px-4 py-3">
              <p className="text-[13px] font-semibold text-wb-warn">
                Partial dossier — {d.stepsNotRun.length} step(s) did not run
              </p>
              {/* The provider's own message is kept on the record and stays
                  off the screen: an underwriter reading a dossier is not the
                  person who needs an HTTP status, and printing one here makes
                  a business decision look like a broken system. */}
              <ul className="mt-1.5 space-y-1">
                {plainStepsNotRun(d.stepsNotRun).map((s) => (
                  <li key={s.step} className="text-xs leading-relaxed text-wb-warn">
                    <span className="font-semibold">{s.label}:</span> {s.message}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs font-medium text-wb-warn">
                A risk nobody priced is not a risk assessed and found unremarkable.
              </p>
            </div>
          )}
        </div>
      )}

      {/* --- The guided journey, then the agent pipeline once ------------ */}
      {run && d && (
        <RunJourney
          run={run as unknown as Parameters<typeof RunJourney>[0]["run"]}
          onOpenTab={(t) => {
            setTab(t);
            document.getElementById("run-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        />
      )}

      {/* --- Headline -------------------------------------------------- */}
      {/* Stretched rather than top-aligned: the limits panel on the right is the
          taller of the two, and leaving the position card short opened a band of
          dead space directly under the headline. */}
      {d && summary && (
        <div className="mt-5 grid items-stretch gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Panel
            // A Decline reads at the same visual weight as a routine Accept
            // otherwise — a left rule in the same tone as the pill below
            // means the card itself signals "stop here" before the sentence
            // is even read, on a ledger being scanned rather than studied.
            className={cn(
              "h-full",
              summary.appetiteDecision === "Decline" && "border-l-4 border-l-wb-alert",
              summary.appetiteDecision === "Refer" && "border-l-4 border-l-wb-warn"
            )}
            title="Prepared position"
            subtitle={`Recommendation as at ${new Date(run!.createdAt).toLocaleString("en-GB")}`}
          >
            <div className="px-5 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill tone={BAND_TONE[summary.triageBand] ?? "unknown"}>
                  Triage {summary.triageBand}
                </StatusPill>
                <StatusPill tone={APPETITE_TONE[summary.appetiteDecision] ?? "unknown"}>
                  Appetite: {summary.appetiteDecision}
                </StatusPill>
                <StatusPill tone={d.validation.verdict === "Complete" ? "good" : "warn"}>
                  {d.validation.verdict}
                </StatusPill>
                {run?.quote && (
                  <StatusPill tone={run.quote.status === "QUOTE_READY" ? "good" : "warn"}>
                    {run.quote.status.replace("_", " ")}
                  </StatusPill>
                )}
              </div>
              <p className="mt-3 text-[15px] leading-relaxed">{summary.recommendation}</p>
              <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 border-t border-wb-line pt-4 text-[13px] sm:grid-cols-3">
                {[
                  ["Requested limit", summary.requestedLimit ?? "—"],
                  ["Autonomy", summary.autonomy],
                  ["Data quality", `${d.validation.dataQualityScore}/100`],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[11px] uppercase tracking-wider text-wb-ink-muted">{k}</dt>
                    <dd className="mt-0.5 font-semibold tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Panel>

          <Panel className="h-full" title="What is not real here" subtitle="Carried on the artefact, not in a footnote">
            <ul className="space-y-2 px-5 py-4">
              {d.provenanceNotes.length === 0 ? (
                <li className="text-xs text-wb-ink-muted">Nothing recorded.</li>
              ) : (
                d.provenanceNotes.map((n) => (
                  <li key={n} className="flex gap-2 text-xs leading-relaxed text-wb-ink-muted">
                    <span className="mt-1.5 size-1 shrink-0 rounded-full bg-wb-unknown" aria-hidden />
                    {n}
                  </li>
                ))
              )}
            </ul>
          </Panel>
        </div>
      )}

      {/* --- Tabs ------------------------------------------------------ */}
      {/* The slip tab is shown only to a run that received a slip; it would be empty on every other. */}
      {d && (
        <>
          <div id="run-tabs" className="mt-6 flex scroll-mt-20 flex-wrap items-center gap-1 border-b border-wb-line">
            {TABS.filter((t) => (t.key !== "slip" || hasSlip) && (t.key !== "cargo" || hasCargo)).map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                title={t.question}
                className={cn(
                  "-mb-px flex items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors",
                  tab === t.key
                    ? "border-wb-accent font-semibold text-wb-ink"
                    : "border-transparent text-wb-ink-muted hover:text-wb-ink"
                )}
              >
                {t.label}
                {t.key === "decision" && run && run.decisions.length > 0 && (
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[10px] font-semibold",
                      run.decisions[0].overrideFlag
                        ? "bg-wb-warn-surface text-wb-warn"
                        : "bg-wb-good-surface text-wb-good"
                    )}
                  >
                    {run.decisions[0].overrideFlag ? "Overridden" : run.decisions[0].decision}
                  </span>
                )}
              </button>
            ))}
          </div>

          {tab === "overview" && (
            <div className="mt-5">
              {run?.narrative ? (
                <AgentOverview narrative={run.narrative} showLimits={false} />
              ) : (
                <p className="text-sm text-wb-ink-muted">
                  No overview could be derived for this run.
                </p>
              )}
            </div>
          )}
          {tab === "documents" && <DocumentReviewTab runId={id} d={d as unknown as ReviewDossier} />}
          {tab === "charts" && <ChartsTab d={d as unknown as ReviewDossier} />}
          {tab === "renewal" && <RenewalTab d={d as unknown as ReviewDossier} />}
          {tab === "slip" && <LondonMarketTab d={d as unknown as ReviewDossier} />}
          {tab === "cargo" && <CargoTab d={d as unknown as ReviewDossier} />}
          {tab === "explain" && <ExplainTab d={d as unknown as ReviewDossier} />}
          {tab === "ontology" && <OntologyTab ontology={(d as unknown as ReviewDossier).ontology} />}
          {tab === "dossier" && <DossierTab d={d} run={run!} />}
          {tab === "quote" && (
            <div className="mt-5">
              {run?.quote?.marketTerms ? (
                <QuoteSheetPanel sheet={run.quote.marketTerms} />
              ) : (
                <p className="text-sm leading-relaxed text-wb-ink-muted">
                  This run carries no market quote sheet. Runs saved before the sheet existed kept the premium and the
                  subjectivities but not the terms around them, and those terms are not reconstructed here — a sheet
                  rebuilt from today&apos;s rules would state terms this run was never assessed against.
                </p>
              )}
            </div>
          )}
          {tab === "decision" && run && <DecisionTab run={run} onDecided={() => void load()} />}
          {tab === "process" && (
            <ProcessTab d={d} openStep={openStep} setOpenStep={setOpenStep} />
          )}
          {tab === "cycle" && run && <CycleTab run={run} d={d} />}
          {tab === "audit" && run && <AuditTab run={run} />}
        </>
      )}

      {!d && loading && (
        <div className="mt-10 flex flex-col items-center gap-3 text-center text-wb-accent">
          <AiThinking className="size-16" label="Preparing the run" />
          <p className="text-sm font-semibold text-wb-ink">{id === "sample" ? "Running the sample pack through every agent…" : "Loading the run…"}</p>
          {id === "sample" && <p className="max-w-md text-xs text-wb-ink-muted">This is the real pipeline, so it takes as long as a real run — longer when a language model is answering.</p>}
        </div>
      )}

      {!d && !loading && !error && (
        <p className="mt-6 text-sm text-wb-ink-muted">
          This run has no dossier recorded against it.
        </p>
      )}
    </WorkbenchShell>
  );
}


// ---------------------------------------------------------------------------

/**
 * What the workbench was effectively recommending, in the vocabulary the
 * underwriter decides in. Mirrors the server's own reduction so the panel can
 * warn about an override before the request is made rather than after it is
 * rejected — the server still decides, and still wins.
 */
function impliedRecommendation(run: RunView): string {
  const d = run.dossier;
  if (d?.executiveSummary.appetiteDecision === "Decline") return "Decline";
  if (run.quote?.status === "DECLINED") return "Decline";
  if (run.quote?.status === "QUOTE_READY") return "Approve";
  return "Refer";
}

function DecisionTab({ run, onDecided }: { run: RunView; onDecided: () => void }) {
  const recommendation = impliedRecommendation(run);
  const saved = run.source === "saved";

  return (
    <div className="mt-5 space-y-5">
      <DecisionPanel
        runId={run.id}
        recommendation={recommendation}
        canDecide={saved}
        cannotDecideReason={
          saved
            ? undefined
            : "This run was computed on request and never saved, so there is nothing to attach a decision to. An unrecorded decision is not an audit trail."
        }
        onDecided={onDecided}
      />

      {/* Beside the decision, because it is the question asked immediately
          before making one: what would have to be true to quote this. */}
      <WhatIfPanel
        runId={run.id}
        available={saved}
        unavailableReason="This run was computed on request and never saved, so there is no stored position to vary."
      />

      <Panel
        title="Decision history"
        subtitle="Newest first. Nothing here is edited — a changed mind is a new row."
      >
        {run.decisions.length === 0 ? (
          <p className="px-5 py-8 text-sm leading-relaxed text-wb-ink-muted">
            Undecided. That is a real state and not the same as agreement — nothing in the
            workbench counts an unreviewed run as an accepted recommendation.
          </p>
        ) : (
          <ul className="divide-y divide-wb-line">
            {run.decisions.map((dec) => (
              <li key={dec.id} className="px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[15px] font-semibold">{dec.decision}</span>
                  {dec.overrideFlag ? (
                    <StatusPill tone="warn" title="The decision differed from the workbench's position.">
                      Override of {dec.aiRecommendation ?? "the workbench"}
                    </StatusPill>
                  ) : (
                    <StatusPill tone="good">Agreed with the workbench</StatusPill>
                  )}
                  {dec.amendedPremium != null && (
                    <StatusPill tone="info">Premium set to {money(dec.amendedPremium)}</StatusPill>
                  )}
                </div>
                <p className="mt-1 text-[12px] text-wb-ink-muted">
                  {dec.decidedBy ?? "Underwriter not named"} ·{" "}
                  {new Date(dec.createdAt).toLocaleString("en-GB")}
                </p>
                {dec.overrideReason && (
                  <p className="mt-2 rounded-lg bg-wb-warn-surface px-3 py-2 text-[13px] leading-relaxed text-wb-warn">
                    <span className="font-semibold">Why it was overridden: </span>
                    {dec.overrideReason}
                  </p>
                )}
                {dec.rationale && (
                  <p className="mt-1.5 text-[13px] leading-relaxed text-wb-ink-muted">
                    {dec.rationale}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <p className="text-xs leading-relaxed text-wb-ink-muted">
        The override flag is computed on the server by comparing the decision against the
        prepared position — it is never accepted from this page. An override that could be
        reported as agreement would not be a control.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------

function DossierTab({ d, run }: { d: NonNullable<RunView["dossier"]>; run: RunView }) {
  const failures = d.validation.findings.filter((f) => f.status === "fail");
  return (
    <div className="mt-5 space-y-5">
      <Panel
        title="Submission truth"
        subtitle={
          d.reconciliation.conflictCount === 0
            ? `${d.reconciliation.fields.length} field(s) reconciled — sources agree throughout.`
            : `${d.reconciliation.fields.length} field(s) reconciled — ${d.reconciliation.conflictCount} conflict(s) between sources, never silently picked.`
        }
      >
        <ReconciliationPanel fields={d.reconciliation.fields} />
      </Panel>

      <Panel
        title="COPE profile"
        subtitle="Construction, Occupancy, Protection, Exposure — account and location level"
      >
        <CopePanel cope={d.cope} />
      </Panel>

      <div className="grid items-start gap-5 lg:grid-cols-2">
      <Panel
        title="Validation"
        subtitle={`${d.validation.counts.critical} critical · ${d.validation.counts.major} major · ${d.validation.counts.minor} minor · ${d.validation.counts.passed} passed`}
      >
        <ul className="divide-y divide-wb-line">
          {failures.length === 0 && (
            <li className="px-5 py-6 text-sm text-wb-ink-muted">No rule failed.</li>
          )}
          {failures.map((f) => (
            <li key={f.rule_id} className="px-5 py-3.5">
              <div className="flex items-start gap-2.5">
                <StatusGlyph status={f.status} />
                <div className="min-w-0">
                  {/* The rule's full text, never the bare code. A reader who
                      cannot act on "V001" cannot act on the finding either. */}
                  <p className="text-[13px] font-semibold">{f.rule_text}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-wb-ink-muted">{f.detail}</p>
                  {f.evidence.length > 0 && (
                    <div className="mt-1.5">
                      <EvidenceTrigger evidence={f.evidence} />
                    </div>
                  )}
                </div>
                <StatusPill tone={f.severity === "critical" ? "alert" : f.severity === "major" ? "warn" : "info"}>
                  {f.severity}
                </StatusPill>
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <div className="space-y-5">
        {d.appetite && (
          <Panel
            title="Appetite scoring"
            subtitle={`Composite ${d.appetite.compositeScore}/100 → ${d.appetite.decision}. ${d.appetite.scoreAnchors.anchored.length} of ${Object.keys(d.appetite.dimensionScores).length} scores set by code from parsed figures.`}
          >
            <div className="divide-y divide-wb-line px-5 py-1">
              {Object.entries(d.appetite.dimensionScores).map(([key, ds]) => (
                <div key={key} className="py-2.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="flex flex-wrap items-center gap-2 text-[13px] font-semibold">
                      {key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                      <span
                        title={
                          ds.anchor
                            ? "Arithmetic over parsed figures. The same documents give the same score every run."
                            : "The model's judgement. This is the part of the price that can vary between runs."
                        }
                        className={cn(
                          "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                          ds.anchor ? "bg-wb-good-surface text-wb-good" : "bg-wb-info-surface text-wb-info"
                        )}
                      >
                        {ds.anchor ? <Code2 className="size-3" aria-hidden /> : <Cpu className="size-3" aria-hidden />}
                        {ds.anchor ? "Code" : "Model"}
                      </span>
                    </p>
                    <span className="shrink-0 text-xs tabular-nums text-wb-ink-muted">
                      {ds.score}
                      {/* The disagreement is evidence: a model scoring 60 against a
                          loss run showing 1.5 claims a year is a prompt problem. */}
                      {ds.anchor && ds.anchor.modelScore !== ds.score && (
                        <span className="ml-1 text-wb-unknown" title="What the model said before code set the score">
                          (model said {ds.anchor.modelScore})
                        </span>
                      )}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-wb-ink-muted">
                    {ds.anchor ? ds.anchor.basis : ds.rationale}
                  </p>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-wb-unknown-surface">
                    <div
                      className={cn("h-full rounded-full", ds.anchor ? "bg-wb-good" : "bg-wb-info")}
                      style={{ width: `${Math.max(0, Math.min(100, ds.score))}%` }}
                      role="presentation"
                    />
                  </div>
                </div>
              ))}
              {d.appetite.scoreAnchors.notAnchored.length > 0 && (
                <p className="py-2.5 text-[11px] leading-relaxed text-wb-ink-muted">
                  Left to the model for want of a structured input:{" "}
                  {d.appetite.scoreAnchors.notAnchored.map((n) => n.dimension.replace(/_/g, " ")).join(", ")}.
                </p>
              )}
            </div>
          </Panel>
        )}
        <Panel
          title="What drives the triage band"
          subtitle={`Complexity ${d.triage.complexityScore} against thresholds ${d.triage.bands.green}/${d.triage.bands.amber}`}
        >
          <div className="divide-y divide-wb-line px-5 py-1">
            {d.triage.components.map((c) => (
              <RationaleBar
                key={c.key}
                label={c.label}
                weightPct={Math.round(c.weight * 100)}
                scorePct={Math.round(c.score)}
                rationale={c.rationale}
              />
            ))}
          </div>
        </Panel>

        <Panel
          title="Compliance"
          subtitle={
            d.compliance.incomplete
              ? "A check did not run, so an overall pass would mislead — and it blocks the quote."
              : `Overall: ${d.compliance.overall}`
          }
        >
          <ul className="divide-y divide-wb-line">
            {d.compliance.checks.map((c) => (
              <li key={c.id} className="px-5 py-3.5">
                <div className="flex items-start gap-2.5">
                  <StatusGlyph status={c.status} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold">{c.description}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-wb-ink-muted">{c.detail}</p>
                    <p className="mt-1 text-[11px] text-wb-ink-muted">
                      Source: {c.source}
                      {c.sourceAsAt && ` · as at ${c.sourceAsAt}`}
                    </p>
                    {c.limitations.length > 0 && (
                      <p className="mt-1.5 rounded bg-wb-unknown-surface px-2 py-1.5 text-[11px] leading-relaxed text-wb-unknown">
                        <span className="font-semibold">Does not cover: </span>
                        {c.limitations.join("; ")}
                      </p>
                    )}
                    {c.evidence.length > 0 && (
                      <div className="mt-1.5">
                        <EvidenceTrigger evidence={c.evidence} />
                      </div>
                    )}
                    {/* An authority breach is a different kind of blocker from
                        an ordinary compliance finding: no amount of appetite
                        agreement clears it without a person. A REVIEW pill
                        the same weight as the two PASS rows above it does not
                        say that — this does. */}
                    {c.id === "C003" && c.status !== "PASS" && (
                      <div className="mt-2">
                        <HumanCheckpoint>
                          Outside delegated authority — a senior underwriter must approve before terms can be
                          offered, whatever the appetite recommendation says.
                        </HumanCheckpoint>
                      </div>
                    )}
                  </div>
                  <StatusPill tone={STATUS_TONE[c.status] ?? "unknown"}>{c.status}</StatusPill>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        {(d.missingInformation.items.length > 0 || d.missingInformation.missingDocuments.length > 0) && (
          <Panel title="Outstanding from the broker" subtitle="What the pack still needs">
            <div className="space-y-2 px-5 py-4">
              {d.missingInformation.missingDocuments.map((doc) => (
                <HumanCheckpoint key={doc.label}>
                  {doc.label}
                  {doc.critical && " — required before a quote can be issued."}
                </HumanCheckpoint>
              ))}
              {d.missingInformation.items.map((item) => (
                <p key={item} className="text-[13px] leading-relaxed text-wb-ink-muted">
                  · {item}
                </p>
              ))}
            </div>
            <BrokerRequestPanel
              runId={run.id}
              canSend={run.source === "saved"}
              cannotSendReason="This run was computed on request and never saved, so there is nothing to attach a broker request to."
            />
          </Panel>
        )}
      </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------

function ProcessTab({
  d,
  openStep,
  setOpenStep,
}: {
  d: NonNullable<RunView["dossier"]>;
  openStep: string | null;
  setOpenStep: (s: string | null) => void;
}) {
  const map = d.processMap;
  return (
    <div className="mt-5 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="Steps run"
          value={`${map.stepsRun} / ${map.totalSteps}`}
          detail={`${map.stepsSkipped} skipped, each with a stated reason.`}
          provenance="observed"
        />
        <MetricTile
          label="Decided in code"
          value={`${map.deterministicSteps}`}
          detail={`${map.modelSteps} step(s) used a model. Scores, thresholds and rule outcomes never do.`}
          provenance="observed"
        />
        <MetricTile
          label="Model calls"
          value={String(map.modelCalls)}
          detail={`${map.totalTokens.toLocaleString()} tokens. Cost and latency both scale with this.`}
          provenance="observed"
        />
        <MetricTile
          label="Saved by parallelism"
          value={`${(map.parallelSavingMs / 1000).toFixed(2)}s`}
          detail={`Steps total ${(map.sumOfStepMs / 1000).toFixed(2)}s; wall clock was ${(map.elapsedMs / 1000).toFixed(2)}s.`}
          provenance="observed"
        />
      </div>

      {/* The same board the live run draws, over the saved record.
          A numbered list answers "what ran"; it cannot show that four of these
          agents ran at the same time, or how much of the pipeline is code —
          which are the two things a room asks first. Rendering the recorded
          steps through the live component means the two views cannot drift. */}
      <PipelineBoard
        steps={map.steps.map((s) => ({ stage: s.step, status: s.status, durationMs: s.durationMs }))}
        running={false}
      />

      <Panel
        title="What ran, in order"
        subtitle="Click a step for its inputs, outputs, and why it is code rather than a model."
      >
        <ol className="divide-y divide-wb-line">
          {map.steps.map((s, i) => {
            const open = openStep === s.step;
            const isModel = s.kind !== "deterministic";
            return (
              <li key={s.step}>
                <button
                  onClick={() => setOpenStep(open ? null : s.step)}
                  className="flex w-full items-start gap-3 px-5 py-3.5 text-left transition-colors hover:bg-wb-canvas"
                >
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-wb-unknown-surface text-[11px] font-semibold tabular-nums text-wb-ink-muted">
                    {s.seq}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[14px] font-semibold">{s.label}</span>
                      <span
                        title={
                          isModel
                            ? "A model ran here. Its output is drafted for a human, or scored with reasons."
                            : "Decided in code, so it is reproducible and cannot be fabricated."
                        }
                        className={cn(
                          "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                          isModel ? "bg-wb-info-surface text-wb-info" : "bg-wb-good-surface text-wb-good"
                        )}
                      >
                        {isModel ? <Cpu className="size-3" aria-hidden /> : <Code2 className="size-3" aria-hidden />}
                        {isModel ? "Model" : "Code"}
                      </span>
                      <StatusPill tone={STATUS_TONE[s.status] ?? "unknown"}>{s.status}</StatusPill>
                    </span>
                    <span className="mt-0.5 block text-[13px] text-wb-ink-muted">{s.purpose}</span>
                    {s.decisions.length > 0 && (
                      <span className="mt-1 block text-[12px] text-wb-ink">
                        → {s.decisions[0].statement}{" "}
                        <span className="text-wb-ink-muted">({s.decisions[0].basis})</span>
                      </span>
                    )}
                    {s.status === "skipped" && s.note && (
                      <span className="mt-1 block text-[12px] text-wb-unknown">{s.note}</span>
                    )}
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-[12px] tabular-nums text-wb-ink-muted">
                      {s.durationMs}ms
                    </span>
                    {s.modelCalls > 0 && (
                      <span className="block text-[11px] tabular-nums text-wb-ink-muted">
                        {s.modelCalls} call{s.modelCalls > 1 ? "s" : ""}
                      </span>
                    )}
                  </span>
                </button>

                {open && (
                  <div className="space-y-4 border-t border-wb-line bg-wb-canvas px-5 py-4 pl-14">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-wb-ink-muted">
                        Why this is {isModel ? "a model" : "code"}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed">{s.rationale}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-wb-ink-muted">
                        Triggered by
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed text-wb-ink-muted">{s.trigger}</p>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <TraceList title="In" items={s.inputs} />
                      <TraceList title="Out" items={s.outputs} />
                    </div>
                    {s.decisions.length > 0 && (
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-wb-ink-muted">
                          Decided here
                        </p>
                        <ul className="mt-1 space-y-1.5">
                          {s.decisions.map((dec, j) => (
                            <li key={j} className="text-[13px] leading-relaxed">
                              {dec.statement}
                              <span className="block text-[11px] text-wb-ink-muted">{dec.basis}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {(s.dependsOn.length > 0 || s.parallelWith.length > 0) && (
                      <p className="text-[11px] text-wb-ink-muted">
                        {s.dependsOn.length > 0 && <>Depends on: {s.dependsOn.join(", ")}. </>}
                        {s.parallelWith.length > 0 && <>Ran alongside: {s.parallelWith.join(", ")}.</>}
                      </p>
                    )}
                  </div>
                )}
                {i < map.steps.length - 1 && !open && (
                  <div className="flex justify-center pb-1" aria-hidden>
                    <ArrowDown className="size-3 text-wb-line" />
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </Panel>

      <Panel title="State history" subtitle="Every transition, with the reason it was made">
        <ol className="divide-y divide-wb-line">
          {d.stateHistory.map((t, i) => (
            <li key={i} className="flex items-baseline gap-3 px-5 py-2.5 text-[13px]">
              <span className="font-mono text-[11px] text-wb-ink-muted">
                {new Date(t.at).toLocaleTimeString("en-GB")}
              </span>
              <span className="font-semibold">
                {t.from ?? "—"} → {t.to}
              </span>
              <span className="text-wb-ink-muted">{t.reason}</span>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}

function TraceList({ title, items }: { title: string; items: { label: string; value: string }[] }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-wb-ink-muted">{title}</p>
      {items.length === 0 ? (
        <p className="mt-1 text-[13px] text-wb-ink-muted">Nothing recorded.</p>
      ) : (
        <dl className="mt-1 space-y-1">
          {items.map((it, i) => (
            <div key={i} className="text-[12px] leading-relaxed">
              <dt className="inline font-semibold">{it.label}: </dt>
              <dd className="inline text-wb-ink-muted">{it.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------

function CycleTab({ run, d }: { run: RunView; d: NonNullable<RunView["dossier"]> }) {
  const k = run.kpis;
  const prov = run.synthetic ? "synthetic" : "observed";
  return (
    <div className="mt-5 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="Machine time"
          value={k.machineSeconds != null ? `${k.machineSeconds.toFixed(2)}s` : null}
          detail="Pipeline wall-clock for this transaction."
          provenance={prov}
          unavailableReason="Not recorded for this run."
        />
        <MetricTile
          label="Submission to triage"
          value={k.submissionToTriageSeconds != null ? `${k.submissionToTriageSeconds.toFixed(2)}s` : null}
          detail="Receipt to a handling band being set."
          provenance={prov}
          unavailableReason="Not recorded for this run."
        />
        <MetricTile
          label="Manual baseline"
          value={k.baselineManualMinutes != null ? `${k.baselineManualMinutes}m` : null}
          detail={
            k.baselineIsAssumption
              ? "A shipped estimate for the same work by hand. Nobody timed it here."
              : "Timings observed in this deployment."
          }
          provenance={k.baselineManualMinutes == null ? "unavailable" : k.baselineIsAssumption ? "assumption" : "observed"}
          unavailableReason="No baseline configured for this line."
        />
        <MetricTile
          label="Reduction"
          value={k.reductionPct != null ? `${k.reductionPct.toFixed(0)}%` : null}
          detail={
            k.baselineIsAssumption
              ? "Inherits the baseline's assumption — it is not a measured saving."
              : "Against observed manual timings."
          }
          provenance={k.reductionPct == null ? "unavailable" : k.baselineIsAssumption ? "assumption" : "observed"}
          unavailableReason="Needs a baseline and a completed run."
        />
      </div>

      <Panel title="How this transaction was worked" subtitle="Machine effort against human effort">
        <dl className="grid gap-x-8 gap-y-3 px-5 py-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["AI-assisted minutes", k.aiAssistedMinutes != null ? `${k.aiAssistedMinutes}m` : "—",
              "Machine time plus the underwriter attention the touchpoints assume."],
            ["Human touchpoints", String(k.humanTouchpoints ?? "—"),
              "Points where the run could not continue without a person."],
            ["Model calls", String(k.agentCalls ?? 0),
              "Zero means every step here ran deterministically."],
            ["Steps run", k.stepsRun != null ? `${k.stepsRun} of ${d.processMap.totalSteps}` : "—",
              `${k.stepsSkipped ?? 0} skipped, each with a reason on the process map.`],
            ["Decided in code", String(k.deterministicSteps ?? "—"),
              "Scores, thresholds and rule outcomes are never a model's."],
            ["Straight through", k.acceleratedPath == null ? "—" : k.acceleratedPath ? "Yes" : "No",
              "Needed no human preparation: green band, complete pack, quote-ready."],
          ].map(([label, value, note]) => (
            <div key={label}>
              <dt className="text-[11px] uppercase tracking-wider text-wb-ink-muted">{label}</dt>
              <dd className="mt-0.5 text-[17px] font-semibold tabular-nums">{value}</dd>
              <p className="mt-0.5 text-[11px] leading-relaxed text-wb-ink-muted">{note}</p>
            </div>
          ))}
        </dl>
      </Panel>

      {k.baselineIsAssumption && (
        <div className="rounded-lg border border-wb-warn bg-wb-warn-surface px-4 py-3">
          <p className="text-[13px] font-semibold text-wb-warn">
            The saving on this transaction is not a measurement
          </p>
          <p className="mt-1 text-xs leading-relaxed text-wb-warn">
            The machine time is measured. The manual baseline it is compared against is a
            number somebody chose. Time the same submission by hand once and record it, and
            this becomes a figure you can put in front of a CFO.
          </p>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------

function AuditTab({ run }: { run: RunView }) {
  return (
    <div className="mt-5 space-y-5">
      <Panel
        title="Model calls made on this transaction"
        subtitle="Joined to this run by its back-link, so the trail reads back to the decision it explains"
      >
        {run.audit.length === 0 ? (
          <div className="px-5 py-8">
            <p className="text-sm text-wb-ink-muted">{run.auditNote}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-wb-line text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-wb-ink-muted">
                  <th className="px-5 py-2.5">At</th>
                  <th className="px-3 py-2.5">Agent</th>
                  <th className="px-3 py-2.5">Provider / model</th>
                  <th className="px-3 py-2.5">Prompt</th>
                  <th className="px-3 py-2.5 text-right">Duration</th>
                  <th className="px-3 py-2.5 text-right">Tokens</th>
                  <th className="px-3 py-2.5">Guardrail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wb-line">
                {run.audit.map((a) => (
                  <tr key={a.id}>
                    <td className="whitespace-nowrap px-5 py-2.5 font-mono text-[11px] text-wb-ink-muted">
                      {new Date(a.createdAt).toLocaleTimeString("en-GB")}
                    </td>
                    <td className="px-3 py-2.5 font-semibold">{a.agentName ?? "—"}</td>
                    <td className="px-3 py-2.5 text-[12px] text-wb-ink-muted">
                      {a.provider ?? "—"}
                      {a.model && ` · ${a.model}`}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-wb-ink-muted">
                      {a.promptVersion ?? "—"}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {a.durationMs != null ? `${a.durationMs}ms` : "—"}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{a.tokens ?? "—"}</td>
                    <td className="px-3 py-2.5">
                      {a.guardrailTriggered ? (
                        <StatusPill tone="warn">Triggered</StatusPill>
                      ) : (
                        <span className="text-[12px] text-wb-ink-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <p className="text-xs leading-relaxed text-wb-ink-muted">
        Prompts and raw model output are recorded but not shown here: a prompt carries the
        submission&apos;s own content, and this is a screen rather than a disclosure. The
        prompt version identifies exactly which prompt ran.
      </p>
    </div>
  );
}
