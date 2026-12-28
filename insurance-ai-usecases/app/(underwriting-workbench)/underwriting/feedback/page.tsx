"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Loader2, TrendingUp, TrendingDown, Minus, Sparkles, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AppHeader } from "@/components/underwriting-workbench/panels/app-header";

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
  high: "text-green-700 bg-green-50 border-green-200 dark:text-green-300 dark:bg-green-950 dark:border-green-900",
  medium: "text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950 dark:border-amber-900",
  low: "text-slate-600 bg-slate-50 border-slate-200 dark:text-slate-300 dark:bg-slate-900 dark:border-slate-700",
};

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border bg-card p-3">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="text-xl font-bold">{value}</p>
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function FeedbackPage() {
  const [lines, setLines] = useState<LineMeta[]>([]);
  const [lineId, setLineId] = useState("property");
  const [stats, setStats] = useState<Stats | null>(null);
  const [seedCount, setSeedCount] = useState(0);
  const [readiness, setReadiness] = useState<Readiness | null>(null);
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

  const loadStats = useCallback(() => {
    setLoading(true);
    fetch(`/api/underwriting-workbench/feedback?line=${lineId}`)
      .then((r) => r.json())
      .then((d) => {
        setStats(d.stats ?? null);
        setSeedCount(d.seedCount ?? 0);
      })
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, [lineId]);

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
    <>
      <AppHeader active="feedback" />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-4">
          <h1 className="flex items-center gap-2 text-xl font-bold">
            <RefreshCw className="size-5 text-[#0891B2]" aria-hidden />
            Underwriting Feedback Loop
          </h1>
          <p className="text-sm text-muted-foreground">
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
                  lineId === l.id ? "text-white" : "hover:bg-muted"
                )}
                style={lineId === l.id ? { backgroundColor: l.accentColor, borderColor: l.accentColor } : undefined}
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
            {analysing ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Sparkles className="size-4" aria-hidden />}
            {analysing ? "Analysing…" : "Run calibration analysis"}
          </Button>
        </div>

        {loading && <p className="text-sm text-muted-foreground">Loading…</p>}

        {!loading && seedCount > 0 && (
          <p className="mb-3 flex items-start gap-1.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">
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
          <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">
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
              <p className="rounded-xl border border-dashed p-3 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Calibration not yet available.</span> It needs at least
                10 real decisions ({stats.total} so far) including 3 overrides ({stats.overrideCount} so far). The
                figures above are real but the sample is too small to separate a calibration pattern from noise, so no
                analysis is offered rather than one hedged with caveats.
              </p>
            )}

            {d && stats.overrideCount > 0 && (
              <section className="rounded-xl border bg-card p-4">
                <h2 className="mb-2 text-sm font-semibold">Which way did underwriters move the decision?</h2>
                <div className="flex flex-wrap gap-3 text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <TrendingUp className="size-4 text-red-500" aria-hidden />
                    {d.harsher} harsher — AI was too lenient
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <TrendingDown className="size-4 text-amber-500" aria-hidden />
                    {d.softer} softer — AI was too harsh
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Minus className="size-4 text-muted-foreground" aria-hidden />
                    {d.lateral} lateral
                  </span>
                </div>
              </section>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <section className="rounded-xl border bg-card p-4">
                <h2 className="mb-2 text-sm font-semibold">Override rate by recommendation</h2>
                <ul className="space-y-1.5">
                  {Object.entries(stats.byAiDecision).map(([decision, b]) => (
                    <li key={decision} className="flex items-center justify-between text-xs">
                      <span className="font-medium">{decision}</span>
                      <span className="text-muted-foreground">
                        {b.overrides}/{b.total} overridden ({b.overrideRatePct}%)
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-xl border bg-card p-4">
                <h2 className="mb-2 text-sm font-semibold">Most disputed rules</h2>
                {stats.disputedRules.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No specific rules have been flagged as misapplied.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {stats.disputedRules.slice(0, 8).map((r) => (
                      <li key={r.rule} className="flex items-center justify-between text-xs">
                        <span className="font-mono font-semibold">{r.rule}</span>
                        <span className="text-muted-foreground">
                          disputed {r.count} time{r.count === 1 ? "" : "s"}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {message && (
              <p className="flex items-start gap-1.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                {message}
              </p>
            )}

            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                {error}
              </p>
            )}

            {calibration && (
              <section className="rounded-xl border-2 border-[#0891B2]/40 bg-card p-4">
                <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold">
                  <Sparkles className="size-4 text-[#0891B2]" aria-hidden />
                  Calibration analysis
                </h2>
                <p className="mb-3 text-sm">{calibration.headline}</p>

                <div className="space-y-3">
                  {calibration.patterns.map((p, i) => (
                    <div key={i} className="rounded-md border bg-muted p-3">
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
                      <p className="text-xs text-muted-foreground">
                        <span className="font-semibold">Evidence:</span> {p.evidence}
                      </p>
                      <p className="mt-1 text-xs">
                        <span className="font-semibold">Suggested change:</span> {p.suggested_change}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="mt-3 rounded-md border border-dashed p-2 text-xs text-muted-foreground">
                  <span className="font-semibold">Data sufficiency:</span> {calibration.data_sufficiency}
                </p>
                <p className="mt-2 text-[11px] text-muted-foreground">
                  Suggestions only — no rule, threshold, or weight is changed automatically.
                </p>
              </section>
            )}
          </div>
        )}
      </main>
    </>
  );
}
