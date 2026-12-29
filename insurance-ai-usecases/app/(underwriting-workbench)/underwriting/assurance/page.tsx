"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import { MetricTile, Panel, StatusPill } from "@/components/workbench/primitives";

/**
 * Assurance: what the models did, and where code overruled them.
 *
 * The screen for the people who did not write the pipeline and have to sign it
 * off. Everything on it was already being recorded and none of it was visible,
 * so the three questions that decide whether a workbench like this is allowed
 * near real business had no answer on any screen.
 *
 * What it will not show, deliberately:
 *
 *  - **No accuracy.** Nothing here is graded against ground truth, so a figure
 *    called accuracy would be inventing a benchmark. Disagreement is reported
 *    as a gap in points, with its direction.
 *  - **No confidence.** The workbench produces no calibrated one, and an
 *    uncalibrated percentage in that slot is the number a reviewer leans on.
 *  - **No combined totals.** Real and sample-pack runs sit in separate blocks.
 */

interface ProviderRow {
  provider: string;
  model: string;
  calls: number;
  avgDurationMs: number | null;
  tokens: number;
}

interface DisagreementRow {
  dimension: string;
  comparisons: number;
  avgGap: number;
  wideGaps: number;
  widest: { gap: number; codeScore: number; modelScore: number; submissionRef: string } | null;
}

interface DegradationRow {
  step: string;
  runs: number;
  reasons: string[];
}

interface AssuranceSet {
  runs: number;
  providers: ProviderRow[];
  unanswered: number;
  disagreements: DisagreementRow[];
  degradations: DegradationRow[];
  fullDossiers: number;
  partialDossiers: number;
  deferredDocuments: number;
  unreadableDocuments: number;
}

interface Payload {
  databaseConfigured: boolean;
  real: AssuranceSet;
  synthetic: AssuranceSet;
  unavailable?: string;
  note?: string;
}

function label(key: string): string {
  return key.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
}

function AssuranceBlock({
  title,
  subtitle,
  set,
  synthetic,
  emptyReason,
}: {
  title: string;
  subtitle: string;
  set: AssuranceSet;
  synthetic: boolean;
  emptyReason: string;
}) {
  const none = set.runs === 0;
  const provenance = none ? "unavailable" : synthetic ? "synthetic" : "observed";
  const totalCalls = set.providers.reduce((s, p) => s + p.calls, 0) + set.unanswered;

  return (
    <Panel
      title={title}
      subtitle={subtitle}
      right={
        <StatusPill tone={none ? "unknown" : synthetic ? "info" : "good"}>
          {none ? "No runs" : `${set.runs} run${set.runs === 1 ? "" : "s"}`}
        </StatusPill>
      }
    >
      <div className="space-y-6 px-5 py-4">
        <div className="grid auto-rows-fr gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricTile
            label="Model calls served"
            value={none ? null : String(totalCalls - set.unanswered)}
            detail={`Of ${totalCalls} attempted. The trail records which provider answered, never which was configured.`}
            provenance={provenance}
            unavailableReason={emptyReason}
          />
          <MetricTile
            label="Calls nothing answered"
            value={none ? null : String(set.unanswered)}
            detail="The whole chain was tried and no model responded. These runs fall back to the deterministic steps."
            provenance={provenance}
            unavailableReason={emptyReason}
          />
          <MetricTile
            label="Complete dossiers"
            value={none ? null : `${set.fullDossiers} of ${set.runs}`}
            detail={`${set.partialDossiers} stopped short and say so on the artefact.`}
            provenance={provenance}
            unavailableReason={emptyReason}
          />
          <MetricTile
            label="Documents not relied on"
            value={none ? null : String(set.deferredDocuments + set.unreadableDocuments)}
            detail={`${set.deferredDocuments} could not be classified, ${set.unreadableDocuments} could not be read at all.`}
            provenance={provenance}
            unavailableReason={emptyReason}
          />
        </div>

        {!none && (
          <>
            {/* Who answered. The null row above is the one that matters most. */}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-wb-ink-muted">
                Which model answered
              </p>
              {set.providers.length === 0 ? (
                <p className="mt-2 text-xs text-wb-ink-muted">
                  No model call was served in this set. Every run here came through the deterministic steps alone.
                </p>
              ) : (
                <table className="mt-2 w-full text-xs">
                  <thead className="text-left text-wb-ink-muted">
                    <tr className="border-b border-wb-line">
                      <th className="py-2 pr-2 font-medium">Provider</th>
                      <th className="py-2 pr-2 font-medium">Model</th>
                      <th className="py-2 pr-2 text-right font-medium">Calls</th>
                      <th className="py-2 pr-2 text-right font-medium">Average</th>
                      <th className="py-2 text-right font-medium">Tokens</th>
                    </tr>
                  </thead>
                  <tbody>
                    {set.providers.map((p) => (
                      <tr key={`${p.provider}-${p.model}`} className="border-b border-wb-line last:border-0">
                        <td className="py-2 pr-2 font-medium">{p.provider}</td>
                        <td className="py-2 pr-2 font-mono text-[11px] text-wb-ink-muted">{p.model}</td>
                        <td className="py-2 pr-2 text-right tabular-nums">{p.calls}</td>
                        <td className="py-2 pr-2 text-right tabular-nums text-wb-ink-muted">
                          {p.avgDurationMs != null ? `${(p.avgDurationMs / 1000).toFixed(1)}s` : "—"}
                        </td>
                        <td className="py-2 text-right tabular-nums text-wb-ink-muted">
                          {p.tokens.toLocaleString("en-GB")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* The governance finding: where the arithmetic replaced the model. */}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-wb-ink-muted">
                Where code overruled the model
              </p>
              <p className="mt-1 text-xs leading-relaxed text-wb-ink-muted">
                Every score a parsed document can answer is computed in code, and the model&apos;s own figure is kept
                beside it. A positive gap means the model scored the risk worse than the documents support; a negative
                gap means it scored it better. Neither is an accuracy: nothing here is graded against an outcome.
              </p>
              {set.disagreements.length === 0 ? (
                <p className="mt-2 text-xs text-wb-ink-muted">
                  No run in this set reached a model-scored appetite position, so there is nothing to compare.
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {set.disagreements.map((d) => (
                    <li key={d.dimension} className="rounded-lg border border-wb-line px-3.5 py-2.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-[13px] font-semibold">{label(d.dimension)}</span>
                        <span
                          className={cn(
                            "text-xs font-semibold tabular-nums",
                            Math.abs(d.avgGap) > 20 ? "text-wb-alert" : "text-wb-ink-muted"
                          )}
                        >
                          {d.avgGap > 0 ? "+" : ""}
                          {d.avgGap} points on average
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-wb-ink-muted">
                        {d.comparisons} comparison{d.comparisons === 1 ? "" : "s"}, {d.wideGaps} of them more than 20
                        points apart.
                        {d.widest && (
                          <>
                            {" "}
                            Widest: code {d.widest.codeScore} against the model&apos;s {d.widest.modelScore} on{" "}
                            <span className="font-mono">{d.widest.submissionRef}</span>.
                          </>
                        )}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* What did not run, and why. */}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-wb-ink-muted">
                Where the pipeline degraded
              </p>
              {set.degradations.length === 0 ? (
                <p className="mt-2 text-xs text-wb-ink-muted">
                  Every step ran on every run in this set.
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {set.degradations.map((g) => (
                    <li key={g.step} className="text-xs">
                      <span className="font-semibold">{label(g.step)}</span>
                      <span className="text-wb-ink-muted">
                        {" "}
                        skipped on {g.runs} run{g.runs === 1 ? "" : "s"} —{" "}
                        {g.reasons.join(" · ")}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </Panel>
  );
}

export default function AssurancePage() {
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/underwriting-workbench/stq/assurance", { cache: "no-store" });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status}).`);
      setData(body as Payload);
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

  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Operations", "Assurance"]}
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="assurance"
      workspace={{ name: "Underwriting", scope: "Commercial Property · Cyber" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-[26px] font-semibold tracking-tight">
            <ShieldCheck className="size-6 text-wb-ink-muted" aria-hidden />
            Assurance
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-wb-ink-muted">
            Which model answered, where the pipeline degraded, and where code overruled the model. Computed from the
            audit trail and the saved runs — nothing here is a confidence score or an accuracy, because this workbench
            produces neither.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="rounded-lg border border-wb-line bg-wb-surface p-2.5 transition-colors hover:bg-wb-canvas"
          aria-label="Refresh"
        >
          <RefreshCw className={cn("size-4", loading && "animate-spin")} aria-hidden />
        </button>
      </div>

      {error && (
        <p className="mt-5 rounded-lg border border-wb-alert bg-wb-alert-surface px-4 py-3 text-sm text-wb-alert">
          {error}
        </p>
      )}

      {loading && !data && (
        <p className="mt-6 text-sm text-wb-ink-muted">Reading the audit trail…</p>
      )}

      {data && !data.databaseConfigured && (
        <p className="mt-5 rounded-lg border border-wb-warn bg-wb-warn-surface px-4 py-3 text-sm leading-relaxed text-wb-warn">
          <span className="font-semibold">Nothing to assure yet. </span>
          {data.unavailable}
        </p>
      )}

      {data && (
        <div className="mt-6 space-y-5">
          <AssuranceBlock
            title="Real submissions"
            subtitle="The only set that says anything about the business."
            set={data.real}
            synthetic={false}
            emptyReason="No real submission has been run yet."
          />
          <AssuranceBlock
            title="Sample-pack runs"
            subtitle="Demo data. Useful for showing the mechanism, evidence of nothing."
            set={data.synthetic}
            synthetic
            emptyReason="No sample pack has been run against this database yet."
          />
        </div>
      )}
    </WorkbenchShell>
  );
}
