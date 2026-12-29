"use client";

import { useCallback, useEffect, useState } from "react";
import { AiThinking } from "@/components/workbench/ai-thinking";
import Link from "next/link";
import { AlertTriangle, ChevronRight, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import { MetricTile, Panel, StatusPill } from "@/components/workbench/primitives";

/**
 * Cycle time across runs.
 *
 * The screen a sponsor reads, so the rule that shapes it is the same one that
 * shapes the rest: **the saving is the gap between something measured and
 * something somebody chose**, and the two must never be presented as one
 * number. Machine time is measured. The manual baseline is an assumption until
 * an underwriter times the work with a stopwatch and records it here, which is
 * what the table at the bottom is for.
 *
 * Real and sample-pack runs are reported in separate blocks and never averaged
 * together: a demo pack in a board figure is how a POC becomes a claim nobody
 * can support.
 */

interface Summary {
  runs: number;
  avgAiAssistedMinutes: number | null;
  avgBaselineMinutes: number | null;
  avgReductionPct: number | null;
  avgMachineSeconds: number | null;
  avgAgentCalls: number | null;
  avgHumanTouchpoints: number | null;
  avgDataQuality: number | null;
  avgComplexity: number | null;
  byBand: Record<string, number>;
  byVerdict: Record<string, number>;
  byDecision: Record<string, number>;
  byQuoteStatus: Record<string, number>;
  anyBaselineIsAssumption: boolean;
}

interface BaselineStep {
  step: string;
  label: string;
  manualMinutes: number;
  source: string;
}

interface Baseline {
  steps: BaselineStep[];
  totalManualMinutes: number;
  allAssumed: boolean;
}

interface KpiResponse {
  databaseConfigured: boolean;
  real: Summary;
  synthetic: Summary;
  baselines: Record<string, Baseline>;
  note: string;
}

const BAND_BAR: Record<string, string> = {
  GREEN: "bg-wb-good",
  AMBER: "bg-wb-warn",
  RED: "bg-wb-alert",
};

/** A distribution as labelled bars. Nothing here is a percentage of anything invented. */
function Distribution({
  title,
  data,
  colors,
}: {
  title: string;
  data: Record<string, number>;
  colors?: Record<string, string>;
}) {
  const total = Object.values(data).reduce((s, v) => s + v, 0);
  if (total === 0) return null;
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-wb-ink-muted">{title}</p>
      <ul className="mt-2 space-y-1.5">
        {Object.entries(data)
          .sort((a, b) => b[1] - a[1])
          .map(([k, v]) => (
            <li key={k} className="flex items-center gap-2 text-xs">
              <span className="w-32 shrink-0 truncate">{k}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-wb-canvas">
                <div
                  className={cn("h-full rounded-full", colors?.[k] ?? "bg-wb-rail")}
                  style={{ width: `${(v / total) * 100}%` }}
                />
              </div>
              <span className="w-16 shrink-0 text-right tabular-nums text-wb-ink-muted">
                {v} ({Math.round((v / total) * 100)}%)
              </span>
            </li>
          ))}
      </ul>
    </div>
  );
}

function SummaryBlock({
  title,
  subtitle,
  summary,
  synthetic,
  emptyReason,
}: {
  title: string;
  subtitle: string;
  summary: Summary;
  synthetic: boolean;
  emptyReason: string;
}) {
  const none = summary.runs === 0;
  // Every tile inherits the set it belongs to: a figure over sample-pack runs
  // is synthetic however it was calculated.
  const provenance = none ? "unavailable" : synthetic ? "synthetic" : "observed";

  return (
    <Panel
      title={title}
      subtitle={subtitle}
      right={
        <StatusPill tone={none ? "unknown" : synthetic ? "info" : "good"}>
          {none ? "No runs" : `${summary.runs} run${summary.runs === 1 ? "" : "s"}`}
        </StatusPill>
      }
    >
      <div className="space-y-5 px-5 py-4">
        <div className="grid auto-rows-fr gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricTile
            label="Machine time"
            value={summary.avgMachineSeconds != null ? `${summary.avgMachineSeconds}s` : null}
            detail={`${summary.avgAgentCalls ?? 0} model call(s), ${summary.avgHumanTouchpoints ?? 0} human touchpoint(s) per run.`}
            provenance={provenance}
            unavailableReason={emptyReason}
          />
          <MetricTile
            label="AI-assisted minutes"
            value={summary.avgAiAssistedMinutes != null ? `${summary.avgAiAssistedMinutes}m` : null}
            detail="Machine time plus the underwriter attention the touchpoints assume."
            provenance={provenance}
            unavailableReason={emptyReason}
          />
          <MetricTile
            label="Manual baseline"
            value={summary.avgBaselineMinutes != null ? `${summary.avgBaselineMinutes}m` : null}
            detail="What the same work takes by hand."
            // Separate tile from the saving, and marked as an assumption
            // whenever any run in the set rests on one.
            provenance={none ? "unavailable" : summary.anyBaselineIsAssumption ? "assumption" : provenance}
            unavailableReason={emptyReason}
          />
          <MetricTile
            label="Reduction"
            value={summary.avgReductionPct != null ? `${summary.avgReductionPct}%` : null}
            detail="The gap between the two figures beside it."
            provenance={none ? "unavailable" : summary.anyBaselineIsAssumption ? "assumption" : provenance}
            unavailableReason={emptyReason}
            footnote={
              summary.anyBaselineIsAssumption && !none
                ? "At least one run here compares against a baseline nobody timed, so this percentage inherits that assumption."
                : undefined
            }
          />
        </div>

        {!none && (
          <>
            <div className="grid gap-5 lg:grid-cols-2">
              <Distribution title="Triage band" data={summary.byBand} colors={BAND_BAR} />
              <Distribution title="Validation verdict" data={summary.byVerdict} />
              <Distribution title="Appetite decision" data={summary.byDecision} />
              <Distribution title="Quote status" data={summary.byQuoteStatus} />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <MetricTile
                label="Average data quality"
                value={summary.avgDataQuality != null ? `${summary.avgDataQuality}/100` : null}
                detail="Across the runs in this set."
                provenance={provenance}
                unavailableReason={emptyReason}
              />
              <MetricTile
                label="Average complexity"
                value={summary.avgComplexity != null ? `${summary.avgComplexity}/100` : null}
                detail="The weighted triage score, not a difficulty rating."
                provenance={provenance}
                unavailableReason={emptyReason}
              />
            </div>
          </>
        )}
      </div>
    </Panel>
  );
}

export default function StqKpiPage() {
  const [data, setData] = useState<KpiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [line, setLine] = useState("property");
  const [observed, setObserved] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveNote, setSaveNote] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/underwriting-workbench/stq/kpi");
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status}).`);
      setData(body);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const saveObserved = useCallback(async () => {
    const entries = Object.entries(observed)
      .map(([step, v]) => ({ step, observed_minutes: Number(v) }))
      .filter((e) => Number.isFinite(e.observed_minutes) && e.observed_minutes >= 0);
    if (entries.length === 0) return;

    setSaving(true);
    setSaveNote(null);
    try {
      const res = await fetch("/api/underwriting-workbench/stq/baseline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ line, observations: entries }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status}).`);
      setSaveNote(`Recorded ${entries.length} observed step time(s). Runs on ${line} now compare against them.`);
      setObserved({});
      await load();
    } catch (err) {
      setSaveNote(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }, [line, load, observed]);

  const baseline = data?.baselines?.[line];

  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Operations", "Cycle time"]}
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="kpi"
      workspace={{ name: "Underwriting", scope: "Commercial Property · Cyber" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight">Cycle time</h1>
          <p className="mt-1 max-w-3xl text-sm text-wb-ink-muted">
            From a submission arriving to a quote-ready recommendation, against what the same work takes by hand.
            Measured and assumed figures are kept apart, and real runs are never averaged with the sample packs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/underwriting/runs/new"
            className="inline-flex items-center gap-2 rounded-lg border border-wb-line bg-wb-surface px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-wb-canvas"
          >
            Run a submission
            <ChevronRight className="size-4" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={() => void load()}
            className="rounded-lg border border-wb-line bg-wb-surface p-2.5 transition-colors hover:bg-wb-canvas"
            aria-label="Refresh"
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

      {/* A screen that renders nothing while it waits reads as a screen that is
          broken, which is the impression a demo cannot afford. */}
      {loading && !data && (
        <p className="mt-6 flex items-center gap-2 text-sm text-wb-ink-muted">
          <AiThinking className="size-4" />
          Reading the run history…
        </p>
      )}

      {data && !data.databaseConfigured && (
        <p className="mt-5 rounded-lg border border-wb-warn bg-wb-warn-surface px-4 py-3 text-sm leading-relaxed text-wb-warn">
          <span className="font-semibold">Nothing is being recorded. </span>
          No database is configured, so runs are not saved and there is nothing to average. The baseline below is the
          configured one and can still be edited. Apply <code className="font-mono">supabase/bundle.sql</code>, then run
          a submission.
        </p>
      )}

      {data && (
        <div className="mt-6 space-y-5">
          <SummaryBlock
            title="Real submissions"
            subtitle="Everything not marked synthetic. This is the only set that describes the business."
            summary={data.real}
            synthetic={false}
            emptyReason="No real submission has been run yet. The sample packs below are demo data and are counted separately."
          />
          <SummaryBlock
            title="Sample-pack runs"
            subtitle={data.note}
            summary={data.synthetic}
            synthetic
            emptyReason="No sample pack has been run yet. Run one from Run a submission."
          />

          <Panel
            title="Manual baseline"
            subtitle="What the same submission takes a team by hand, step by step."
            right={
              <select
                value={line}
                onChange={(e) => setLine(e.target.value)}
                className="rounded-lg border border-wb-line bg-wb-surface px-2.5 py-1.5 text-xs"
              >
                {Object.keys(data.baselines).map((id) => (
                  <option key={id} value={id}>
                    {id}
                  </option>
                ))}
              </select>
            }
          >
            <div className="px-5 py-4">
              <p className="text-xs leading-relaxed text-wb-ink-muted">
                Every figure states whether it was measured or assumed. A baseline nobody timed is a number somebody
                chose, and in a board pack it reads exactly as authoritative as a measured one. Time the work once and
                record it here, and every saving above stops being a hypothesis.
              </p>

              {baseline ? (
                <>
                  {baseline.allAssumed && (
                    <p className="mt-3 flex items-start gap-2 rounded-lg border border-wb-warn bg-wb-warn-surface px-3 py-2.5 text-xs text-wb-warn">
                      <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                      Every step in this baseline is a shipped estimate. Nothing here has been timed.
                    </p>
                  )}

                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="text-left text-wb-ink-muted">
                        <tr className="border-b border-wb-line">
                          <th className="py-2 pr-2 font-medium">Step</th>
                          <th className="py-2 pr-2 text-right font-medium">Minutes</th>
                          <th className="py-2 pr-2 font-medium">Source</th>
                          <th className="py-2 font-medium">Your observed time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {baseline.steps.map((s) => (
                          <tr key={s.step} className="border-b border-wb-line last:border-0">
                            <td className="py-2 pr-2">{s.label}</td>
                            <td className="py-2 pr-2 text-right tabular-nums">{s.manualMinutes}</td>
                            <td className="py-2 pr-2">
                              <StatusPill tone={s.source === "observed" ? "good" : "warn"}>
                                {s.source === "observed" ? "Measured" : "Assumed"}
                              </StatusPill>
                            </td>
                            <td className="py-2">
                              <input
                                type="number"
                                min={0}
                                placeholder="min"
                                value={observed[s.step] ?? ""}
                                onChange={(e) => setObserved((prev) => ({ ...prev, [s.step]: e.target.value }))}
                                className="w-24 rounded-lg border border-wb-line bg-wb-surface px-2 py-1.5 text-xs"
                              />
                            </td>
                          </tr>
                        ))}
                        <tr className="font-semibold">
                          <td className="py-2 pr-2">Total</td>
                          <td className="py-2 pr-2 text-right tabular-nums">{baseline.totalManualMinutes}</td>
                          <td colSpan={2} />
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={saving || Object.keys(observed).length === 0}
                      onClick={() => void saveObserved()}
                      className="inline-flex items-center gap-2 rounded-lg bg-wb-accent px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                    >
                      {saving && <AiThinking className="size-4" />}
                      Record observed times
                    </button>
                    {saveNote && <p className="text-xs text-wb-ink-muted">{saveNote}</p>}
                  </div>
                </>
              ) : (
                <p className="mt-3 text-xs text-wb-ink-muted">
                  No Submission-to-Quote baseline is configured for this line.
                </p>
              )}
            </div>
          </Panel>
        </div>
      )}
    </WorkbenchShell>
  );
}
