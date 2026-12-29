"use client";

import { stateLabel } from "@/lib/underwriting-workbench/stq/state";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, RefreshCw, Database, FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import { MetricTile, ProvenanceTag } from "@/components/workbench/primitives";

/**
 * The transaction ledger.
 *
 * One row per run, not per submission: the broker loop produces a second run
 * against the same submission and both are kept, because "what changed when the
 * engineering report arrived" is the question an auditor asks and it cannot be
 * answered from a row that was overwritten.
 *
 * Real and synthetic runs are totalled separately, always. A ledger that adds
 * the demo to the book is how a sample pack ends up in a board paper.
 */

interface Row {
  id: number;
  created_at: string;
  submission_ref: string | null;
  product_line: string;
  state: string | null;
  validation_verdict: string | null;
  data_quality_score: number | null;
  complexity_score: number | null;
  triage_band: string | null;
  appetite_decision: string | null;
  quote_status: string | null;
  total_machine_ms: number | null;
  agent_calls: number | null;
  human_touchpoints: number | null;
  reduction_pct: number | null;
  baseline_is_assumption: boolean | null;
  accelerated_path: boolean | null;
  is_synthetic: boolean;
  supersedes_run_id: number | null;
}

interface Totals {
  runs: number;
  modelCalls: number;
  humanTouchpoints: number;
  avgMachineSeconds: number | null;
  avgReductionPct: number | null;
  anyBaselineIsAssumption: boolean;
  accelerated: number;
}

interface Payload {
  databaseConfigured: boolean;
  rows: Row[];
  real: Totals;
  synthetic: Totals;
  unavailable?: string;
  note?: string;
}


type Scope = "all" | "real" | "synthetic";

function when(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const ATTENTION_LABEL: Record<string, string> = { GREEN: "Low", AMBER: "Medium", RED: "High" };

export default function RunLedgerPage() {
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [scope, setScope] = useState<Scope>("all");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/underwriting-workbench/stq/ledger", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `Request failed (${res.status})`);
      setData(json as Payload);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const rows = (data?.rows ?? []).filter((r) =>
    scope === "all" ? true : scope === "real" ? !r.is_synthetic : r.is_synthetic
  );

  // The headline totals follow the scope, so a figure on screen always matches
  // the set of rows beneath it.
  const totals: Totals | null = !data
    ? null
    : scope === "synthetic"
      ? data.synthetic
      : scope === "real"
        ? data.real
        : {
            runs: data.real.runs + data.synthetic.runs,
            modelCalls: data.real.modelCalls + data.synthetic.modelCalls,
            humanTouchpoints: data.real.humanTouchpoints + data.synthetic.humanTouchpoints,
            // Deliberately null for the combined view. Averaging a demo run and
            // a real one produces a number that describes neither.
            avgMachineSeconds: null,
            avgReductionPct: null,
            anyBaselineIsAssumption:
              data.real.anyBaselineIsAssumption || data.synthetic.anyBaselineIsAssumption,
            accelerated: data.real.accelerated + data.synthetic.accelerated,
          };

  const mixedView = scope === "all" && data != null && data.real.runs > 0 && data.synthetic.runs > 0;

  return (
    <WorkbenchShell
      active="underwriting"
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="runs"
      breadcrumb={["Operations", "Transaction ledger"]}
      counts={data ? { underwriting: data.rows.length } : undefined}
      workspace={{ name: "Underwriting", scope: "Commercial Property · Cyber" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      {/* Same hero, tabs and table as the Decision Centre: two lists of the same book must read as one product. */}
      <section className="flex flex-wrap items-end justify-between gap-4 overflow-hidden rounded-2xl bg-gradient-to-r from-wb-hub to-wb-hub-deep px-8 py-7 text-wb-hub-ink shadow-sm">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-wb-hub-muted">
            <span className="size-1.5 rounded-full bg-wb-hub-highlight" aria-hidden />
            Submission hub &middot; Every run
          </p>
          <h1 className="mt-2 text-[34px] font-semibold leading-tight tracking-tight">Transaction ledger</h1>
          <p className="mt-1 text-sm text-wb-hub-muted">Every submission put through the workbench, with what it decided and what it cost.</p>
        </div>
        <button
          onClick={() => void load()}
          aria-label="Refresh"
          className="rounded-lg border border-wb-hub-muted p-2.5 text-wb-hub-ink transition-colors hover:bg-wb-hub-deep"
        >
          <RefreshCw className={cn("size-4", loading && "animate-spin")} aria-hidden />
        </button>
      </section>

      {error && (
        <p className="mt-5 rounded-lg border border-wb-alert bg-wb-alert-surface px-4 py-3 text-sm text-wb-alert">
          {error}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-x-1 gap-y-2" role="tablist" aria-label="Which runs">
        {(
          [
            ["all", "All runs", (data?.real.runs ?? 0) + (data?.synthetic.runs ?? 0)],
            ["real", "Real", data?.real.runs ?? 0],
            ["synthetic", "Samples", data?.synthetic.runs ?? 0],
          ] as [Scope, string, number][]
        ).map(([key, label, n]) => {
          const active = scope === key;
          return (
            <button
              key={key}
              role="tab"
              aria-selected={active}
              onClick={() => setScope(key)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors",
                active ? "border-wb-hub bg-wb-surface text-wb-ink shadow-sm" : "border-transparent text-wb-ink-muted hover:text-wb-ink"
              )}
            >
              {label}
              <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums", active ? "bg-wb-hub text-wb-hub-ink" : "bg-wb-unknown-surface text-wb-unknown")}>{n}</span>
            </button>
          );
        })}
        <span className="ml-auto text-xs text-wb-ink-muted">Newest first · {rows.length} record{rows.length === 1 ? "" : "s"}</span>
      </div>

      <div className="mt-3 overflow-hidden rounded-xl border border-wb-line bg-wb-surface">
        {rows.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <Database className="mx-auto size-6 text-wb-ink-muted" aria-hidden />
            <p className="mt-3 text-sm text-wb-ink-muted">
              {loading ? "Loading…" : (data?.unavailable ?? "No runs in this view.")}
            </p>
            {/* Configured, migrated and empty is its own state: there is
                somewhere to keep runs and nothing in it yet. Saying so beats a
                blank panel that reads like a failed query. */}
            {data?.databaseConfigured === true && !loading && (
              <p className="mx-auto mt-2 max-w-md text-xs text-wb-ink-muted">
                A database is configured, so runs will be kept from here on. Run a submission from
                Start a run, or fill the ledger with the demo book: <code>npm run seed:demo</code>.
              </p>
            )}
            {data && !data.databaseConfigured && (
              <Link
                href="/underwriting/runs/sample"
                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-wb-line px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-wb-canvas"
              >
                <FlaskConical className="size-4" aria-hidden />
                Open a live sample instead
                <ChevronRight className="size-4" aria-hidden />
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-[13px]">
              <thead>
                <tr className="bg-wb-hub text-left text-[11px] font-semibold uppercase tracking-wider text-wb-hub-muted">
                  <th className="px-5 py-2.5 font-semibold">Submission</th>
                  <th className="px-3 py-2.5 font-semibold">State</th>
                  <th className="px-3 py-2.5 font-semibold">Attention</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Quality</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Machine</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Calls</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Saving</th>
                  <th className="px-3 py-2.5 font-semibold">Recorded</th>
                  <th className="px-3 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-wb-line">
                {rows.map((r) => (
                  <tr key={r.id} className="transition-colors hover:bg-wb-canvas">
                    <td className="px-5 py-3">
                      <Link href={`/underwriting/runs/${r.id}`} className="flex items-center gap-2">
                        <span className="font-semibold text-wb-hub-link hover:underline">
                          {r.submission_ref ?? `RUN-${r.id}`}
                        </span>
                        {r.is_synthetic && <ProvenanceTag kind="synthetic" label="Sample" />}
                      </Link>
                      <p className="mt-0.5 text-[11px] text-wb-ink-muted">
                        {r.product_line}
                        {r.supersedes_run_id != null && ` · re-assessment of run ${r.supersedes_run_id}`}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-[12px] text-wb-ink-muted">
                      {stateLabel(r.state)}
                    </td>
                    <td className="px-3 py-3">
                      {r.triage_band ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span className={cn("size-2 rounded-full", r.triage_band === "GREEN" ? "bg-wb-good" : r.triage_band === "AMBER" ? "bg-wb-warn" : "bg-wb-alert")} aria-hidden />
                          {ATTENTION_LABEL[r.triage_band] ?? r.triage_band}
                        </span>
                      ) : (
                        <span className="text-wb-unknown">Not triaged</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      {r.data_quality_score ?? "—"}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      {r.total_machine_ms != null ? `${(r.total_machine_ms / 1000).toFixed(1)}s` : "—"}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">{r.agent_calls ?? "—"}</td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      {r.reduction_pct != null ? (
                        <span
                          title={
                            r.baseline_is_assumption !== false
                              ? "Measured against a baseline nobody timed."
                              : "Measured against observed manual timings."
                          }
                          className={r.baseline_is_assumption !== false ? "text-wb-warn" : "text-wb-good"}
                        >
                          {r.reduction_pct.toFixed(0)}%
                          {r.baseline_is_assumption !== false && "*"}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-[12px] text-wb-ink-muted">
                      {when(r.created_at)}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <Link
                        href={`/underwriting/runs/${r.id}`}
                        className="text-wb-ink-muted transition-colors hover:text-wb-ink"
                        aria-label={`Open run ${r.id}`}
                      >
                        <ChevronRight className="size-4" aria-hidden />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totals && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricTile
            label="Runs recorded"
            value={String(totals.runs)}
            detail={
              scope === "all"
                ? `${data?.real.runs ?? 0} real · ${data?.synthetic.runs ?? 0} synthetic`
                : `In the ${scope} set`
            }
            provenance={scope === "synthetic" ? "synthetic" : totals.runs > 0 ? "observed" : "unavailable"}
            unavailableReason={data?.unavailable ?? "No runs recorded yet."}
          />
          <MetricTile
            label="Avg machine time"
            value={totals.avgMachineSeconds != null ? `${totals.avgMachineSeconds.toFixed(1)}s` : null}
            detail="Pipeline wall-clock, excluding time waiting on a human."
            provenance={
              totals.avgMachineSeconds == null ? "unavailable" : scope === "synthetic" ? "synthetic" : "observed"
            }
            unavailableReason={
              mixedView
                ? "Real and synthetic runs are not averaged together. Pick one set above."
                : "No runs recorded yet."
            }
          />
          <MetricTile
            label="Avg cycle-time reduction"
            value={totals.avgReductionPct != null ? `${totals.avgReductionPct.toFixed(1)}%` : null}
            detail={
              totals.anyBaselineIsAssumption
                ? "Against a baseline nobody timed, so it inherits that assumption."
                : "Against observed manual timings."
            }
            provenance={
              totals.avgReductionPct == null
                ? "unavailable"
                : totals.anyBaselineIsAssumption
                  ? "assumption"
                  : "observed"
            }
            unavailableReason={
              mixedView
                ? "Real and synthetic runs are not averaged together. Pick one set above."
                : "Needs recorded runs and a baseline."
            }
          />
          <MetricTile
            label="Model calls"
            value={String(totals.modelCalls)}
            detail={`${totals.humanTouchpoints} human touchpoints across ${totals.runs} run(s).`}
            provenance={totals.runs > 0 ? (scope === "synthetic" ? "synthetic" : "observed") : "unavailable"}
            unavailableReason="No runs recorded yet."
          />
        </div>
      )}

      {rows.some((r) => r.baseline_is_assumption !== false && r.reduction_pct != null) && (
        <p className="mt-3 text-xs text-wb-ink-muted">
          * Measured against a shipped baseline nobody has timed here. Replace it with
          stopwatch figures before quoting a saving.
        </p>
      )}
      {data?.note && <p className="mt-2 text-xs text-wb-ink-muted">{data.note}</p>}
    </WorkbenchShell>
  );
}
