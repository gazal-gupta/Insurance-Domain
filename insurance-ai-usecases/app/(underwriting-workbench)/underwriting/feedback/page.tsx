"use client";

import { useCallback, useEffect, useState } from "react";
import { AiThinking } from "@/components/workbench/ai-thinking";
import { RefreshCw, TrendingUp, TrendingDown, Minus, Sparkles, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import { useRequestSignal, isAbortError } from "@/components/underwriting-workbench/use-request-signal";

interface LineMeta {
  id: string;
  label: string;
  shortLabel: string;
  accentColor: string;
}

interface Stats {
  total: number;
  agreedCount: number;
  overrideCount: number;
  overrideRatePct: number;
  directionCounts: { harsher: number; softer: number; lateral: number };
  byAiDecision: Record<string, { total: number; overrides: number; overrideRatePct: number }>;
  overrideCategories: Record<string, number>;
  disputedRules: { rule: string; count: number }[];
  outcomes: Record<string, number>;
  overturnedDeclines: number;
}

interface Readiness {
  ready: boolean;
  realTotal: number;
  realOverrides: number;
  seededTotal: number;
  reason: string | null;
}

interface Calibration {
  headline: string;
  patterns: {
    observation: string;
    evidence: string;
    suggested_change: string;
    confidence: "low" | "medium" | "high";
  }[];
  data_sufficiency: string;
}

const CONFIDENCE_STYLES: Record<string, string> = {
  high: "text-wb-good bg-wb-good-surface border-wb-good",
  medium: "text-wb-warn bg-wb-warn-surface border-wb-warn",
  low: "text-wb-ink-muted bg-wb-canvas border-wb-line",
};

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border bg-wb-surface p-3">
      <p className="text-[11px] uppercase tracking-wide text-wb-ink-muted">{label}</p>
      <p className="text-[26px] font-semibold tracking-tight">{value}</p>
      {hint && <p className="text-[11px] text-wb-ink-muted">{hint}</p>}
    </div>
  );
}

export default function FeedbackPage() {
  const [lines, setLines] = useState<LineMeta[]>([]);
  const [lineId, setLineId] = useState("property");
  const [stats, setStats] = useState<Stats | null>(null);
  const [seedCount, setSeedCount] = useState(0);
  // The readiness object is kept for the API contract; its reason reaches the UI via `message`.
  const [, setReadiness] = useState<Readiness | null>(null);
  const [calibration, setCalibration] = useState<Calibration | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [analysing, setAnalysing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/underwriting-workbench/lines")
      .then((r) => r.json())
      .then((d) => setLines(d.lines ?? []))
      .catch(() => setLines([]));
  }, []);

  const nextSignal = useRequestSignal();

  const loadStats = useCallback(() => {
    const signal = nextSignal();
    setLoading(true);
    fetch(`/api/underwriting-workbench/feedback?line=${lineId}`, { signal })
      .then((r) => r.json())
      .then((d) => {
        setStats(d.stats ?? null);
        setSeedCount(d.seedCount ?? 0);
      })
      .catch((e) => {
        if (!isAbortError(e)) setStats(null);
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });
  }, [lineId, nextSignal]);

  useEffect(() => {
    setCalibration(null);
    setMessage(null);
    setReadiness(null);
    loadStats();
  }, [loadStats]);

  async function analyse() {
    setAnalysing(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/underwriting-workbench/feedback/analyse", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ line: lineId }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
      setStats(json.stats ?? stats);
      setCalibration(json.analysis);
      setReadiness(json.readiness ?? null);
      setMessage(json.message ?? null);
    } catch (e) {
      setError(String(e));
    } finally {
      setAnalysing(false);
    }
  }

  const selectedLine = lines.find((l) => l.id === lineId);
  const d = stats?.directionCounts;

  // Mirrors the server-side gate in assessCalibrationReadiness. The server is
  // the authority; this only avoids offering a button that will be refused.
  const canCalibrate = !!stats && stats.total >= 10 && stats.overrideCount >= 3;

  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Operations", "Feedback loop"]}
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="feedback"
      workspace={{ name: "Underwriting", scope: "Commercial Property · Cyber" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="mx-auto max-w-5xl">
        <div className="mb-4">
          <h1 className="flex items-center gap-2 text-[26px] font-semibold tracking-tight">
            <RefreshCw className="size-5 text-wb-accent" aria-hidden />
            Feedback loop
          </h1>
          <p className="text-sm text-wb-ink-muted">
            Where underwriters agreed with the workbench and where they overrode it. The statistics are computed from
            recorded decisions; the calibration analysis only interprets those figures — it never counts anything itself.
            Only decisions recorded by a real underwriter count: seeded test rows are excluded, because a calibration
            claim drawn from invented decisions reads exactly as confident as one drawn from a real book.
          </p>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {lines.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLineId(l.id)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                  lineId === l.id
                  ? "border-wb-accent bg-wb-accent text-wb-accent-ink"
                  : "border-wb-line hover:bg-wb-canvas"
                )}
              >
                {l.shortLabel}
              </button>
            ))}
          </div>
          <Button
            size="sm"
            onClick={analyse}
            disabled={analysing || !canCalibrate}
            title={
              canCalibrate
                ? undefined
                : "Needs at least 10 real underwriter decisions including 3 overrides"
            }
          >
            {analysing ? <AiThinking className="size-4" /> : <Sparkles className="size-4" aria-hidden />}
            {analysing ? "Analysing…" : "Run calibration analysis"}
          </Button>
        </div>

        {loading && <p className="text-sm text-wb-ink-muted">Loading…</p>}

        {!loading && seedCount > 0 && (
          <p className="mb-3 flex items-start gap-1.5 rounded-xl border border-wb-warn bg-wb-warn-surface p-3 text-xs text-wb-warn">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <span>
              <span className="font-semibold">
                {seedCount} seeded row{seedCount === 1 ? "" : "s"} excluded.
              </span>{" "}
              These were inserted to exercise the statistics and the calibration prompt, not recorded by an underwriter
              reviewing a real recommendation. Nothing below counts them, and calibration will not run on them.
            </span>
          </p>
        )}

        {!loading && stats && stats.total === 0 && (
          <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-4 text-center text-sm text-wb-ink-muted">
            <p>
              No real underwriter decisions recorded for {selectedLine?.label ?? "this line"} yet.
              {seedCount > 0 && " The rows in the table are seeded test data and do not count."}
            </p>
            <p className="text-xs">
              Process a submission, then use &ldquo;Your decision&rdquo; on the results to agree with or override the
              recommendation. Calibration needs 10 decisions including 3 overrides before it will run.
            </p>
          </div>
        )}

        {!loading && stats && stats.total > 0 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Decisions recorded" value={String(stats.total)} />
              <Stat
                label="Override rate"
                value={`${stats.overrideRatePct}%`}
                hint={`${stats.overrideCount} of ${stats.total}`}
              />
              <Stat
                label="Overturned declines"
                value={String(stats.overturnedDeclines)}
                hint="AI declined, underwriter didn't"
              />
              <Stat label="Agreed" value={String(stats.agreedCount)} />
            </div>

            {!canCalibrate && (
              <p className="rounded-xl border border-dashed p-3 text-xs text-wb-ink-muted">
                <span className="font-semibold text-wb-ink">Calibration not yet available.</span> It needs at least
                10 real decisions ({stats.total} so far) including 3 overrides ({stats.overrideCount} so far). The
                figures above are real but the sample is too small to separate a calibration pattern from noise, so no
                analysis is offered rather than one hedged with caveats.
              </p>
            )}

            {d && stats.overrideCount > 0 && (
              <section className="rounded-xl border bg-wb-surface p-4">
                <h2 className="mb-2 text-sm font-semibold">Which way did underwriters move the decision?</h2>
                <div className="flex flex-wrap gap-3 text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <TrendingUp className="size-4 text-wb-alert" aria-hidden />
                    {d.harsher} harsher — AI was too lenient
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <TrendingDown className="size-4 text-wb-warn" aria-hidden />
                    {d.softer} softer — AI was too harsh
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Minus className="size-4 text-wb-ink-muted" aria-hidden />
                    {d.lateral} lateral
                  </span>
                </div>
              </section>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <section className="rounded-xl border bg-wb-surface p-4">
                <h2 className="mb-2 text-sm font-semibold">Override rate by recommendation</h2>
                <ul className="space-y-1.5">
                  {Object.entries(stats.byAiDecision).map(([decision, b]) => (
                    <li key={decision} className="flex items-center justify-between text-xs">
                      <span className="font-medium">{decision}</span>
                      <span className="text-wb-ink-muted">
                        {b.overrides}/{b.total} overridden ({b.overrideRatePct}%)
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-xl border bg-wb-surface p-4">
                <h2 className="mb-2 text-sm font-semibold">Most disputed rules</h2>
                {stats.disputedRules.length === 0 ? (
                  <p className="text-xs text-wb-ink-muted">No specific rules have been flagged as misapplied.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {stats.disputedRules.slice(0, 8).map((r) => (
                      <li key={r.rule} className="flex items-center justify-between text-xs">
                        <span className="font-mono font-semibold">{r.rule}</span>
                        <span className="text-wb-ink-muted">
                          disputed {r.count} time{r.count === 1 ? "" : "s"}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {message && (
              <p className="flex items-start gap-1.5 rounded-xl border border-wb-warn bg-wb-warn-surface p-3 text-xs text-wb-warn">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                {message}
              </p>
            )}

            {error && (
              <p className="rounded-xl border border-wb-alert bg-wb-alert-surface p-3 text-xs text-wb-alert">
                {error}
              </p>
            )}

            {calibration && (
              <section className="rounded-xl border-2 border-wb-accent bg-wb-surface p-4">
                <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold">
                  <Sparkles className="size-4 text-wb-accent" aria-hidden />
                  Calibration analysis
                </h2>
                <p className="mb-3 text-sm">{calibration.headline}</p>

                <div className="space-y-3">
                  {calibration.patterns.map((p, i) => (
                    <div key={i} className="rounded-md border bg-wb-canvas p-3">
                      <div className="mb-1 flex flex-wrap items-start justify-between gap-2">
                        <p className="text-sm font-medium">{p.observation}</p>
                        <span
                          className={cn(
                            "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                            CONFIDENCE_STYLES[p.confidence]
                          )}
                        >
                          {p.confidence} confidence
                        </span>
                      </div>
                      <p className="text-xs text-wb-ink-muted">
                        <span className="font-semibold">Evidence:</span> {p.evidence}
                      </p>
                      <p className="mt-1 text-xs">
                        <span className="font-semibold">Suggested change:</span> {p.suggested_change}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="mt-3 rounded-md border border-dashed p-2 text-xs text-wb-ink-muted">
                  <span className="font-semibold">Data sufficiency:</span> {calibration.data_sufficiency}
                </p>
                <p className="mt-2 text-[11px] text-wb-ink-muted">
                  Suggestions only — no rule, threshold, or weight is changed automatically.
                </p>
              </section>
            )}
          </div>
        )}
      </div>
    </WorkbenchShell>
  );
}
