"use client";

import { useState } from "react";
import { AccumulationPanel } from "@/components/workbench/accumulation-panel";
import type { SectorExposure } from "@/lib/underwriting-workbench/stq/types";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  FileWarning,
  Gauge,
  HelpCircle,
  Layers,
  ShieldQuestion,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

// The dossier's job is to be arguable. Every material statement shows the
// document and row it came from, because the underwriter answering a broker on
// the phone needs the source, not the conclusion.

export interface EvidenceRef {
  document: string;
  locator: string;
  value: string;
}

export interface DerivedInsight {
  kind: "fact" | "insight" | "concern";
  statement: string;
  evidence: EvidenceRef[];
}

export interface Dossier {
  submissionRef: string;
  generatedAt: string;
  state: string;
  completeness: "full" | "deterministic_only";
  stepsNotRun: { step: string; reason: string }[];
  executiveSummary: {
    insured: string | null;
    broker: string | null;
    lineLabel: string;
    effectiveDate: string | null;
    quoteDeadline: string | null;
    requestedLimit: string | null;
    totalInsuredValue: number | null;
    indicativePremium: { min: number; expected: number; max: number } | null;
    appetiteDecision: string;
    compositeScore: number | null;
    triageBand: "GREEN" | "AMBER" | "RED";
    autonomy: string;
    confidence: number;
    recommendation: string;
  };
  validation: {
    verdict: string;
    dataQualityScore: number;
    counts: { critical: number; major: number; minor: number; passed: number; notApplicable: number };
    findings: {
      rule_id: string;
      rule_text: string;
      severity: string;
      status: string;
      detail: string;
      evidence: EvidenceRef[];
    }[];
    missingDocuments: { kind: string; label: string; critical: boolean; why: string }[];
    missingFields: string[];
  };
  triage: {
    complexityScore: number;
    band: "GREEN" | "AMBER" | "RED";
    autonomy: string;
    drivers: string[];
    bands: { green: number; amber: number };
    components: { key: string; label: string; weight: number; score: number; rationale: string }[];
  };
  exposure: {
    available: boolean;
    unavailableReason: string | null;
    totalTiv: number;
    locationCount: number;
    topFiveConcentrationPct: number | null;
    topLocations: { ref: string | null; address: string | null; tiv: number; sharePct: number; construction: string | null; occupancy: string | null; sprinklered: boolean | null }[];
    byRegion: { region: string; tiv: number; sharePct: number; locationCount: number }[];
    bySector: SectorExposure[];
    byPeril: { peril: string; tier: string; tiv: number; sharePct: number; locationRefs: string[] }[];
    perilDataIsSimulated: boolean;
    insights: DerivedInsight[];
  };
  loss: {
    available: boolean;
    unavailableReason: string | null;
    claimCount: number;
    yearsCovered: number[];
    frequencyPerYear: number | null;
    totalIncurred: number;
    openCount: number;
    openReserve: number;
    averageSeverity: number | null;
    largestLossSharePct: number | null;
    topThreeSharePct: number | null;
    byYear: { year: number; count: number; incurred: number }[];
    byCause: { cause: string; count: number; incurred: number; sharePct: number }[];
    trend: { direction: string; changePct: number | null; recentYears: number[]; priorYears: number[] };
    insights: DerivedInsight[];
  };
  appetite: {
    decision: string;
    compositeScore: number;
    rationale: string;
    triggeredAdRules: string[];
    triggeredMcFailures: string[];
    dimensionScores: Record<string, { score: number; rationale: string; cited_rules: string[] }>;
  } | null;
  riskInsights: { positives: DerivedInsight[]; concerns: DerivedInsight[]; unknowns: string[] };
  enrichment: {
    noLiveExternalData: boolean;
    counts: Record<string, number>;
    facts: {
      label: string;
      value: string;
      sourceKind: string;
      source: string;
      simulated: boolean;
      evidence: EvidenceRef[];
      underwritingRelevance: string | null;
    }[];
  };
  compliance: {
    overall: "PASS" | "REVIEW" | "FAIL" | "NOT_RUN";
    incomplete: boolean;
    checks: {
      id: string;
      description: string;
      status: "PASS" | "REVIEW" | "FAIL" | "NOT_RUN";
      detail: string;
      source: string;
      checkedAt: string;
      sourceAsAt: string | null;
      limitations: string[];
      evidence: EvidenceRef[];
    }[];
  };
  pricing: { baseRate: number; loadings: { label: string; multiplier: number; driven_by: string[] }[]; min: number; expected: number; max: number; assumptions: string[] } | null;
  missingInformation: { items: string[]; missingDocuments: { label: string; critical: boolean; why: string }[]; brokerRequestDraft: string | null };
  stq: { eligible: boolean; failedCriteria: { code: string; description: string; reason: string }[] } | null;
  routing: { target: string; priority: string; reasons: string[] } | null;
  memoText: string | null;
  cycleTime: {
    steps: { step: string; label: string; machineMs: number; deterministic: boolean }[];
    totalMachineMs: number;
    agentCalls: number;
    humanTouchpoints: number;
    baseline: { steps: { step: string; label: string; manualMinutes: number; source: string }[]; totalManualMinutes: number; isAssumption: boolean; sourceNote: string };
    aiAssistedMinutes: number;
    reductionPct: number;
  };
  stateHistory: { from: string | null; to: string; at: string; by: string; reason: string }[];
  provenanceNotes: string[];
}

const BAND_STYLE: Record<string, string> = {
  GREEN: "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  AMBER: "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  RED: "border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
};

const DECISION_STYLE: Record<string, string> = {
  Accept: BAND_STYLE.GREEN,
  Refer: BAND_STYLE.AMBER,
  Decline: BAND_STYLE.RED,
};

const COMPLIANCE_STYLE: Record<string, string> = {
  PASS: "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  REVIEW: "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  FAIL: "border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
  NOT_RUN: "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
};

const SEVERITY_STYLE: Record<string, string> = {
  critical: "border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
  major: "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  minor: "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
};

function money(n: number | null | undefined): string {
  if (n == null) return "—";
  return n.toLocaleString("en-GB", { maximumFractionDigits: 0 });
}

function Section({
  title,
  icon,
  subtitle,
  children,
  tone,
}: {
  title: string;
  icon?: React.ReactNode;
  subtitle?: string;
  children: React.ReactNode;
  tone?: string;
}) {
  return (
    <section className="rounded-xl border bg-card">
      <header className="flex items-start justify-between gap-3 border-b px-4 py-3">
        <div className="flex items-start gap-2">
          {icon}
          <div>
            <h3 className="text-sm font-semibold">{title}</h3>
            {subtitle && <p className="text-[11px] text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
        {tone && <span className={cn("shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold", tone)}>{tone}</span>}
      </header>
      <div className="px-4 py-3">{children}</div>
    </section>
  );
}

/** A statement with its sources behind a disclosure, never a bare claim. */
function InsightRow({ insight }: { insight: DerivedInsight }) {
  const [open, setOpen] = useState(false);
  const kindLabel = insight.kind === "fact" ? "Fact" : insight.kind === "insight" ? "Derived" : "Concern";
  const kindStyle =
    insight.kind === "concern"
      ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
      : insight.kind === "insight"
        ? "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300"
        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";

  return (
    <li className="border-b py-2 last:border-0">
      <div className="flex items-start gap-2">
        <span className={cn("mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase", kindStyle)}>{kindLabel}</span>
        <p className="flex-1 text-sm">{insight.statement}</p>
      </div>
      {insight.evidence.length > 0 && (
        <div className="pl-[3.25rem]">
          <button
            onClick={() => setOpen((v) => !v)}
            className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
          >
            <ChevronDown className={cn("size-3 transition-transform", open && "rotate-180")} aria-hidden />
            {insight.evidence.length} source{insight.evidence.length === 1 ? "" : "s"}
          </button>
          {open && (
            <ul className="mt-1 space-y-1 rounded-md bg-muted/50 p-2">
              {insight.evidence.map((e, i) => (
                <li key={i} className="text-[11px] text-muted-foreground">
                  <span className="font-medium text-foreground">{e.document}</span> · {e.locator} → <span className="font-mono">{e.value}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </li>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border bg-background p-2.5">
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="text-lg font-bold leading-tight">{value}</p>
      {hint && <p className="text-[10px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function StqDossier({ dossier }: { dossier: Dossier }) {
  const es = dossier.executiveSummary;
  const [showAllFindings, setShowAllFindings] = useState(false);

  const failedFindings = dossier.validation.findings.filter((f) => f.status === "fail");
  const shownFindings = showAllFindings ? dossier.validation.findings : failedFindings;

  return (
    <div className="space-y-4">
      {/* --- Executive summary ------------------------------------------- */}
      {dossier.completeness === "deterministic_only" && (
        <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-3 dark:border-amber-700 dark:bg-amber-950">
          <p className="flex items-center gap-2 text-sm font-semibold text-amber-900 dark:text-amber-300">
            <AlertTriangle className="size-4" aria-hidden /> Partial dossier — the risk was not assessed
          </p>
          <p className="mt-1 text-xs text-amber-900 dark:text-amber-300">
            Document parsing, validation, exposure, loss and triage all ran and are complete below. Appetite, pricing,
            referral routing and the memo did not run. This is not a risk that was assessed and found unremarkable — it is
            a risk nobody has priced yet.
          </p>
          {dossier.stepsNotRun.length > 0 && (
            <ul className="mt-2 space-y-0.5">
              {dossier.stepsNotRun.map((s) => (
                <li key={s.step} className="text-[11px] text-amber-900 dark:text-amber-300">
                  <span className="font-mono font-semibold">{s.step.replace(/_/g, " ")}</span> — {s.reason}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <Section
        title="Executive summary"
        subtitle={`${dossier.submissionRef} · ${es.lineLabel} · generated ${new Date(dossier.generatedAt).toLocaleString("en-GB")}`}
        icon={<Layers className="mt-0.5 size-4 text-[#0891B2]" aria-hidden />}
      >
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Insured" value={es.insured ?? "—"} hint={es.broker ? `via ${es.broker}` : undefined} />
          <Stat label="Total sum insured" value={money(es.totalInsuredValue)} hint={es.requestedLimit ? `limit ${es.requestedLimit}` : undefined} />
          <Stat
            label="Indicative premium"
            value={es.indicativePremium ? money(es.indicativePremium.expected) : "—"}
            hint={es.indicativePremium ? `${money(es.indicativePremium.min)} – ${money(es.indicativePremium.max)}` : undefined}
          />
          <Stat label="Effective" value={es.effectiveDate ?? "—"} hint={es.quoteDeadline ? `quote by ${es.quoteDeadline}` : undefined} />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "rounded-full border px-2.5 py-1 text-xs font-semibold",
              DECISION_STYLE[es.appetiteDecision] ?? "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            )}
          >
            {es.appetiteDecision}
            {es.compositeScore != null ? ` · ${es.compositeScore}/100` : ""}
          </span>
          <span className={cn("rounded-full border px-2.5 py-1 text-xs font-semibold", BAND_STYLE[es.triageBand])}>
            {es.triageBand} · {es.autonomy}
          </span>
          <span className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground">Extraction confidence {es.confidence}/100</span>
          <span className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground">State: {dossier.state}</span>
        </div>

        <p className="mt-3 rounded-lg border-l-4 border-[#0891B2] bg-muted/50 p-3 text-sm">
          <span className="font-semibold">Recommendation. </span>
          {es.recommendation}
        </p>
        <p className="mt-2 text-[11px] text-muted-foreground">
          The AI prepares the risk; the underwriter decides it. Nothing here is issued to a broker without approval.
        </p>
      </Section>

      {/* --- Validation --------------------------------------------------- */}
      <Section
        title="Submission validation"
        subtitle={`Data quality ${dossier.validation.dataQualityScore}/100 · ${dossier.validation.counts.critical} critical, ${dossier.validation.counts.major} major, ${dossier.validation.counts.minor} minor · ${dossier.validation.counts.passed} checks passed`}
        icon={<FileWarning className="mt-0.5 size-4 text-amber-600" aria-hidden />}
        tone={dossier.validation.verdict}
      >
        {dossier.validation.missingDocuments.length > 0 && (
          <div className="mb-3 rounded-lg border border-amber-300 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950">
            <p className="text-xs font-semibold text-amber-900 dark:text-amber-300">Documents not supplied</p>
            <ul className="mt-1 space-y-1">
              {dossier.validation.missingDocuments.map((m) => (
                <li key={m.label} className="text-xs text-amber-900 dark:text-amber-300">
                  <span className="font-medium">{m.label}</span>
                  {m.critical && <span className="ml-1 rounded bg-red-200 px-1 text-[10px] font-semibold uppercase text-red-800">required</span>}
                  <span className="block text-[11px] opacity-80">{m.why}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <ul className="space-y-2">
          {shownFindings.map((f) => (
            <li key={f.rule_id} className="rounded-lg border p-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white dark:bg-slate-100 dark:text-slate-900">
                  {f.rule_id}
                </span>
                <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase", SEVERITY_STYLE[f.severity])}>
                  {f.severity}
                </span>
                <span
                  className={cn(
                    "text-[10px] font-semibold uppercase",
                    f.status === "fail" ? "text-red-600" : f.status === "pass" ? "text-emerald-600" : "text-muted-foreground"
                  )}
                >
                  {f.status.replace(/_/g, " ")}
                </span>
              </div>
              {/* The rule's own words, not just its code: "V001" tells an
                  underwriter nothing they can act on or argue with. */}
              <p className="mt-1.5 text-[11px] italic text-muted-foreground">{f.rule_text}</p>
              <p className="mt-1 text-sm">{f.detail}</p>
              {f.evidence.length > 0 && (
                <ul className="mt-1.5 space-y-0.5 rounded bg-muted/50 p-2">
                  {f.evidence.map((e, i) => (
                    <li key={i} className="text-[11px] text-muted-foreground">
                      <span className="font-medium text-foreground">{e.document}</span> · {e.locator} → <span className="font-mono">{e.value}</span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>

        <button
          onClick={() => setShowAllFindings((v) => !v)}
          className="mt-2 text-[11px] font-medium text-muted-foreground hover:text-foreground"
        >
          {showAllFindings ? "Show failures only" : `Show all ${dossier.validation.findings.length} checks, including those that passed`}
        </button>
      </Section>

      {/* --- Triage ------------------------------------------------------- */}
      <Section
        title="Triage and complexity"
        subtitle={`Score ${dossier.triage.complexityScore}/100 · thresholds GREEN ≤${dossier.triage.bands.green}, AMBER ≤${dossier.triage.bands.amber}`}
        icon={<Gauge className="mt-0.5 size-4 text-[#0891B2]" aria-hidden />}
        tone={`${dossier.triage.band} · ${dossier.triage.autonomy}`}
      >
        <ul className="space-y-1.5">
          {dossier.triage.components.map((c) => (
            <li key={c.key} className="rounded-lg border p-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold">
                  {c.label} <span className="font-normal text-muted-foreground">· weight {Math.round(c.weight * 100)}%</span>
                </p>
                <span className="text-sm font-bold tabular-nums">{c.score}</span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-[#0891B2]" style={{ width: `${c.score}%` }} />
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">{c.rationale}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* --- Exposure ----------------------------------------------------- */}
      <Section
        title="Exposure"
        subtitle={
          dossier.exposure.available
            ? `${dossier.exposure.locationCount} locations · TIV ${money(dossier.exposure.totalTiv)}${dossier.exposure.topFiveConcentrationPct != null ? ` · top five hold ${dossier.exposure.topFiveConcentrationPct}%` : ""}`
            : undefined
        }
        icon={<Layers className="mt-0.5 size-4 text-[#0891B2]" aria-hidden />}
      >
        {!dossier.exposure.available ? (
          <p className="rounded-lg border border-dashed p-3 text-sm text-muted-foreground">{dossier.exposure.unavailableReason}</p>
        ) : (
          <>
            {dossier.exposure.byRegion.length > 0 && (
              <div className="mb-3">
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Concentration by region</p>
                <ul className="space-y-1">
                  {dossier.exposure.byRegion.slice(0, 6).map((r) => (
                    <li key={r.region} className="flex items-center gap-2 text-xs">
                      <span className="w-36 shrink-0 truncate">{r.region}</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-[#0891B2]" style={{ width: `${r.sharePct}%` }} />
                      </div>
                      <span className="w-28 shrink-0 text-right tabular-nums text-muted-foreground">
                        {r.sharePct}% · {money(r.tiv)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Accumulation, below the regional rollup because it answers the
                harder question: a region is four counties, a sector is one
                event. */}
            <div className="mb-3">
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Accumulation by postcode sector
              </p>
              <AccumulationPanel
                sectors={dossier.exposure.bySector}
                totalTiv={dossier.exposure.totalTiv}
                perilDataIsSimulated={dossier.exposure.perilDataIsSimulated}
              />
            </div>

            {dossier.exposure.byPeril.length > 0 && (
              <div className="mb-3">
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Peril exposure
                  {dossier.exposure.perilDataIsSimulated && (
                    <span className="ml-2 rounded bg-violet-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                      simulated data
                    </span>
                  )}
                </p>
                <ul className="space-y-1">
                  {dossier.exposure.byPeril.slice(0, 6).map((p, i) => (
                    <li key={`${p.peril}-${p.tier}-${i}`} className="flex items-center justify-between gap-2 rounded border px-2 py-1 text-xs">
                      <span className="capitalize">
                        {p.peril} · <span className="font-semibold">{p.tier}</span>
                      </span>
                      <span className="tabular-nums text-muted-foreground">
                        {p.sharePct}% of TIV ({money(p.tiv)}) across {p.locationRefs.length} location{p.locationRefs.length === 1 ? "" : "s"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Largest locations</p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="text-left text-muted-foreground">
                  <tr className="border-b">
                    <th className="py-1 pr-2 font-medium">Ref</th>
                    <th className="py-1 pr-2 font-medium">Address</th>
                    <th className="py-1 pr-2 font-medium">Occupancy</th>
                    <th className="py-1 pr-2 font-medium">Sprinklered</th>
                    <th className="py-1 pr-2 text-right font-medium">TIV</th>
                    <th className="py-1 text-right font-medium">Share</th>
                  </tr>
                </thead>
                <tbody>
                  {dossier.exposure.topLocations.map((l) => (
                    <tr key={l.ref ?? l.address ?? Math.random()} className="border-b last:border-0">
                      <td className="py-1 pr-2 font-mono">{l.ref ?? "—"}</td>
                      <td className="py-1 pr-2">{l.address ?? "—"}</td>
                      <td className="py-1 pr-2">{l.occupancy ?? "—"}</td>
                      <td className="py-1 pr-2">{l.sprinklered == null ? "not stated" : l.sprinklered ? "Yes" : "No"}</td>
                      <td className="py-1 pr-2 text-right tabular-nums">{money(l.tiv)}</td>
                      <td className="py-1 text-right tabular-nums">{l.sharePct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {dossier.exposure.insights.length > 0 && (
              <ul className="mt-3 border-t pt-1">
                {dossier.exposure.insights.map((i, idx) => (
                  <InsightRow key={idx} insight={i} />
                ))}
              </ul>
            )}
          </>
        )}
      </Section>

      {/* --- Loss --------------------------------------------------------- */}
      <Section
        title="Loss history"
        subtitle={
          dossier.loss.available
            ? `${dossier.loss.claimCount} claims over ${dossier.loss.yearsCovered.length} years · incurred ${money(dossier.loss.totalIncurred)}`
            : undefined
        }
        icon={
          dossier.loss.trend.direction === "deteriorating" ? (
            <TrendingUp className="mt-0.5 size-4 text-red-600" aria-hidden />
          ) : (
            <TrendingDown className="mt-0.5 size-4 text-emerald-600" aria-hidden />
          )
        }
      >
        {!dossier.loss.available ? (
          <p className="rounded-lg border border-dashed p-3 text-sm text-muted-foreground">{dossier.loss.unavailableReason}</p>
        ) : (
          <>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Frequency" value={dossier.loss.frequencyPerYear != null ? `${dossier.loss.frequencyPerYear.toFixed(1)}/yr` : "—"} />
              <Stat label="Average severity" value={money(dossier.loss.averageSeverity)} />
              <Stat
                label="Severity concentration"
                value={dossier.loss.topThreeSharePct != null ? `${dossier.loss.topThreeSharePct}%` : "—"}
                hint="in the three largest claims"
              />
              <Stat label="Open claims" value={String(dossier.loss.openCount)} hint={`reserve ${money(dossier.loss.openReserve)}`} />
            </div>

            {dossier.loss.byYear.length > 0 && (
              <div className="mt-3">
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Incurred by year</p>
                <ul className="space-y-1">
                  {dossier.loss.byYear.map((y) => {
                    const max = Math.max(...dossier.loss.byYear.map((p) => p.incurred), 1);
                    return (
                      <li key={y.year} className="flex items-center gap-2 text-xs">
                        <span className="w-12 shrink-0 tabular-nums">{y.year}</span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                          <div className="h-full rounded-full bg-amber-500" style={{ width: `${(y.incurred / max) * 100}%` }} />
                        </div>
                        <span className="w-40 shrink-0 text-right tabular-nums text-muted-foreground">
                          {y.count} claim{y.count === 1 ? "" : "s"} · {money(y.incurred)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {dossier.loss.insights.length > 0 && (
              <ul className="mt-3 border-t pt-1">
                {dossier.loss.insights.map((i, idx) => (
                  <InsightRow key={idx} insight={i} />
                ))}
              </ul>
            )}
          </>
        )}
      </Section>

      {/* --- Appetite ----------------------------------------------------- */}
      {dossier.appetite == null ? (
        <Section
          title="Appetite assessment"
          icon={<ShieldQuestion className="mt-0.5 size-4 text-muted-foreground" aria-hidden />}
          tone="Not run"
        >
          <p className="rounded-lg border border-dashed p-3 text-sm text-muted-foreground">
            No appetite position was reached. Scoring the risk against the appetite guidelines needs a language model, and
            there is no deterministic stand-in for a judgement of whether a risk is one the insurer wants.
          </p>
        </Section>
      ) : (
      <Section
        title="Appetite assessment"
        subtitle={`Composite ${dossier.appetite.compositeScore}/100`}
        icon={<ShieldQuestion className="mt-0.5 size-4 text-[#0891B2]" aria-hidden />}
        tone={dossier.appetite.decision}
      >
        <p className="text-sm">{dossier.appetite.rationale}</p>
        {(dossier.appetite.triggeredAdRules.length > 0 || dossier.appetite.triggeredMcFailures.length > 0) && (
          <div className="mt-2 flex flex-wrap gap-1">
            {[...dossier.appetite.triggeredAdRules, ...dossier.appetite.triggeredMcFailures].map((r) => (
              <span key={r} className="rounded border border-red-300 bg-red-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                {r}
              </span>
            ))}
          </div>
        )}
        <ul className="mt-3 space-y-1.5">
          {Object.entries(dossier.appetite.dimensionScores).map(([dim, ds]) => (
            <li key={dim} className="rounded-lg border p-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold capitalize">{dim.replace(/_/g, " ")}</p>
                <span className="text-sm font-bold tabular-nums">{ds.score}</span>
              </div>
              <p className="mt-0.5 text-[11px] text-muted-foreground">{ds.rationale}</p>
              {ds.cited_rules.length > 0 && (
                <div className="mt-1 flex flex-wrap gap-1">
                  {ds.cited_rules.map((r) => (
                    <span key={r} className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">{r}</span>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      </Section>
      )}

      {/* --- Risk insights ------------------------------------------------ */}
      <Section title="Risk insights" icon={<CircleAlert className="mt-0.5 size-4 text-amber-600" aria-hidden />}>
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <p className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-red-700">
              <AlertTriangle className="size-3" aria-hidden /> Concerns ({dossier.riskInsights.concerns.length})
            </p>
            <ul>
              {dossier.riskInsights.concerns.map((i, idx) => (
                <InsightRow key={idx} insight={i} />
              ))}
              {dossier.riskInsights.concerns.length === 0 && <li className="py-2 text-xs text-muted-foreground">None identified.</li>}
            </ul>
          </div>
          <div>
            <p className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
              <CheckCircle2 className="size-3" aria-hidden /> Positives ({dossier.riskInsights.positives.length})
            </p>
            <ul>
              {dossier.riskInsights.positives.map((i, idx) => (
                <InsightRow key={idx} insight={i} />
              ))}
              {dossier.riskInsights.positives.length === 0 && <li className="py-2 text-xs text-muted-foreground">None identified.</li>}
            </ul>
          </div>
        </div>
        {dossier.riskInsights.unknowns.length > 0 && (
          <div className="mt-3 rounded-lg border border-dashed p-3">
            <p className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              <HelpCircle className="size-3" aria-hidden /> Material unknowns ({dossier.riskInsights.unknowns.length})
            </p>
            <ul className="list-inside list-disc space-y-0.5">
              {dossier.riskInsights.unknowns.map((u, i) => (
                <li key={i} className="text-xs text-muted-foreground">{u}</li>
              ))}
            </ul>
          </div>
        )}
      </Section>

      {/* --- Enrichment ---------------------------------------------------- */}
      {dossier.enrichment.facts.length > 0 && (
        <Section
          title="Enrichment"
          subtitle={`${dossier.enrichment.facts.length} fact(s) we hold that the broker did not send`}
          icon={<Layers className="mt-0.5 size-4 text-[#0891B2]" aria-hidden />}
        >
          {dossier.enrichment.noLiveExternalData && (
            <p className="mb-3 rounded-lg border border-violet-300 bg-violet-50 p-2 text-[11px] text-violet-800 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-300">
              No live external data service was called. Everything below came from our own book, from a document in the
              pack, or from a simulated file — and each row says which.
            </p>
          )}
          <ul className="space-y-2">
            {dossier.enrichment.facts.map((f, i) => (
              <li key={i} className="rounded-lg border p-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold">{f.label}</span>
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase",
                      f.simulated
                        ? "border-violet-300 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-300"
                        : "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    )}
                  >
                    {f.sourceKind.replace(/_/g, " ")}
                  </span>
                </div>
                <p className="mt-1 text-sm">{f.value}</p>
                {f.underwritingRelevance && (
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{f.underwritingRelevance}</p>
                )}
                <p className="mt-1 text-[10px] text-muted-foreground">Source: {f.source}</p>
                {f.evidence.length > 0 && (
                  <ul className="mt-1.5 space-y-0.5 rounded bg-muted/50 p-2">
                    {f.evidence.map((e, j) => (
                      <li key={j} className="text-[11px] text-muted-foreground">
                        <span className="font-medium text-foreground">{e.document}</span> · {e.locator} →{" "}
                        <span className="font-mono">{e.value}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* --- Compliance --------------------------------------------------- */}
      <Section
        title="Compliance"
        subtitle={`${dossier.compliance.checks.length} check(s)${dossier.compliance.incomplete ? " — one or more could not run" : ""}`}
        icon={<ShieldQuestion className="mt-0.5 size-4 text-[#0891B2]" aria-hidden />}
        tone={dossier.compliance.overall}
      >
        {dossier.compliance.incomplete && (
          <p className="mb-3 rounded-lg border border-amber-400 bg-amber-50 p-2.5 text-[11px] text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300">
            At least one check did not run. A check that did not run cannot clear this risk, so the overall result is not
            a pass — resolve it before quoting.
          </p>
        )}
        <ul className="space-y-2">
          {dossier.compliance.checks.map((c) => (
            <li key={c.id} className="rounded-lg border p-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white dark:bg-slate-100 dark:text-slate-900">
                  {c.id}
                </span>
                <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase", COMPLIANCE_STYLE[c.status])}>
                  {c.status.replace("_", " ")}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] italic text-muted-foreground">{c.description}</p>
              <p className="mt-1 text-sm">{c.detail}</p>
              <p className="mt-1.5 text-[10px] text-muted-foreground">
                Source: {c.source}
                {c.sourceAsAt ? ` · as at ${c.sourceAsAt}` : ""} · checked {new Date(c.checkedAt).toLocaleString("en-GB")}
              </p>
              {c.evidence.length > 0 && (
                <ul className="mt-1.5 space-y-0.5 rounded bg-muted/50 p-2">
                  {c.evidence.map((e, i) => (
                    <li key={i} className="text-[11px] text-muted-foreground">
                      <span className="font-medium text-foreground">{e.document}</span> · {e.locator} →{" "}
                      <span className="font-mono">{e.value}</span>
                    </li>
                  ))}
                </ul>
              )}
              {/* A compliance pass invites more trust than anything else here,
                  so what it does not cover sits next to it, not in a footnote. */}
              {c.limitations.length > 0 && (
                <details className="mt-1.5">
                  <summary className="cursor-pointer text-[10px] font-medium text-muted-foreground">
                    What this check does not cover
                  </summary>
                  <ul className="mt-1 list-inside list-disc space-y-0.5">
                    {c.limitations.map((l, i) => (
                      <li key={i} className="text-[10px] text-muted-foreground">{l}</li>
                    ))}
                  </ul>
                </details>
              )}
            </li>
          ))}
        </ul>
      </Section>

      {/* --- Pricing ------------------------------------------------------ */}
      {dossier.pricing && (
        <Section
          title="Pricing support"
          subtitle={`Base rate ${dossier.pricing.baseRate} · indicative ${money(dossier.pricing.min)} – ${money(dossier.pricing.max)}`}
          icon={<Gauge className="mt-0.5 size-4 text-[#0891B2]" aria-hidden />}
        >
          <p className="text-2xl font-bold">{money(dossier.pricing.expected)}</p>
          <p className="text-xs text-muted-foreground">
            expected, within {money(dossier.pricing.min)} – {money(dossier.pricing.max)}
          </p>
          {dossier.pricing.loadings.length > 0 && (
            <ul className="mt-2 space-y-1">
              {dossier.pricing.loadings.map((l, i) => (
                <li key={i} className="flex items-center justify-between gap-2 rounded border px-2 py-1 text-xs">
                  <span>{l.label}</span>
                  <span className="font-mono tabular-nums">×{l.multiplier.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-3 rounded-lg bg-muted/50 p-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Assumptions</p>
            <ul className="mt-1 list-inside list-disc space-y-0.5">
              {dossier.pricing.assumptions.map((a, i) => (
                <li key={i} className="text-[11px] text-muted-foreground">{a}</li>
              ))}
            </ul>
          </div>
        </Section>
      )}

      {/* --- Missing information ------------------------------------------ */}
      <Section
        title="Missing information"
        subtitle={`${dossier.missingInformation.items.length} outstanding item(s), ${dossier.missingInformation.missingDocuments.length} document(s) not supplied`}
        icon={<FileWarning className="mt-0.5 size-4 text-amber-600" aria-hidden />}
      >
        {dossier.missingInformation.items.length > 0 && (
          <ul className="list-inside list-disc space-y-0.5">
            {dossier.missingInformation.items.map((i, idx) => (
              <li key={idx} className="text-sm">{i}</li>
            ))}
          </ul>
        )}
        {dossier.missingInformation.brokerRequestDraft && (
          <details className="mt-3 rounded-lg border p-2.5">
            <summary className="cursor-pointer text-xs font-semibold">Draft broker request</summary>
            <pre className="mt-2 whitespace-pre-wrap text-[11px] text-muted-foreground">{dossier.missingInformation.brokerRequestDraft}</pre>
          </details>
        )}
      </Section>

      {/* --- Straight-through quote and routing --------------------------- */}
      {dossier.stq && (
        <Section
          title="Straight-through quote and routing"
          icon={<CheckCircle2 className="mt-0.5 size-4 text-[#0891B2]" aria-hidden />}
          tone={dossier.stq.eligible ? "Eligible" : "Not eligible"}
        >
          {dossier.stq.failedCriteria.length > 0 ? (
            <ul className="space-y-1">
              {dossier.stq.failedCriteria.map((c) => (
                <li key={c.code} className="rounded border p-2">
                  <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white dark:bg-slate-100 dark:text-slate-900">
                    {c.code}
                  </span>
                  <p className="mt-1 text-[11px] italic text-muted-foreground">{c.description}</p>
                  <p className="text-sm">{c.reason}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm">All auto-quote criteria passed.</p>
          )}
          {dossier.routing && (
            <div className="mt-3 rounded-lg bg-muted/50 p-2.5">
              <p className="text-xs font-semibold">
                Routed to {dossier.routing.target} · {dossier.routing.priority} priority
              </p>
              <ul className="mt-1 list-inside list-disc">
                {dossier.routing.reasons.map((r, i) => (
                  <li key={i} className="text-[11px] text-muted-foreground">{r}</li>
                ))}
              </ul>
            </div>
          )}
        </Section>
      )}

      {/* --- Memo --------------------------------------------------------- */}
      {dossier.memoText && (
        <Section title="Underwriting file memo" icon={<Layers className="mt-0.5 size-4 text-[#0891B2]" aria-hidden />}>
          <pre className="max-h-96 overflow-y-auto whitespace-pre-wrap rounded-lg bg-muted/50 p-3 text-[11px]">{dossier.memoText}</pre>
        </Section>
      )}

      {/* --- Workflow trail ------------------------------------------------ */}
      <Section
        title="Workflow trail"
        subtitle={`${dossier.stateHistory.length} logged state transition(s)`}
        icon={<Layers className="mt-0.5 size-4 text-muted-foreground" aria-hidden />}
      >
        <ol className="space-y-1">
          {dossier.stateHistory.map((t, i) => (
            <li key={i} className="flex items-baseline gap-2 text-xs">
              <span className="w-16 shrink-0 font-mono text-[10px] text-muted-foreground">
                {new Date(t.at).toLocaleTimeString("en-GB")}
              </span>
              <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold">{t.to}</span>
              <span className="text-muted-foreground">{t.reason}</span>
            </li>
          ))}
        </ol>
      </Section>

      {/* --- Provenance ---------------------------------------------------- */}
      {dossier.provenanceNotes.length > 0 && (
        <div className="rounded-xl border border-violet-300 bg-violet-50 p-3 dark:border-violet-900 dark:bg-violet-950">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-violet-800 dark:text-violet-300">
            What in this dossier is not real
          </p>
          <ul className="mt-1 list-inside list-disc space-y-0.5">
            {dossier.provenanceNotes.map((n, i) => (
              <li key={i} className="text-[11px] text-violet-800 dark:text-violet-300">{n}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
