"use client";

import { useEffect, useState } from "react";
import { Loader2, Play, ShieldCheck, ShieldAlert, ShieldQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AppHeader } from "@/components/fraud-workbench/panels/app-header";
import { GuardrailBanner } from "@/components/fraud-workbench/panels/guardrail-banner";

interface DisparateImpactResult {
  test: string;
  method: string;
  pass_threshold: string;
  groups: { group: string | number; n: number; flag_rate: number }[];
  variance: number;
  passed: boolean;
  what_failure_means: string;
  insufficient_data: boolean;
}

interface CalibrationResult {
  test: string;
  method: string;
  pass_threshold: string;
  buckets: { bucket: string; predicted_mid: number; n: number; observed_fraud_rate: number }[];
  r_squared: number | null;
  passed: boolean;
  what_failure_means: string;
  insufficient_data: boolean;
}

interface BiasTestSuite {
  postcode: DisparateImpactResult;
  age: DisparateImpactResult;
  gender: DisparateImpactResult;
  calibration: CalibrationResult;
  all_passed: boolean;
  sample_size: number;
}

interface BacktestRun {
  id: number;
  run_at: string;
  product_line: string | null;
  sample_size: number;
  precision: number;
  recall: number;
  f1: number;
  confusion_matrix: { tp: number; fp: number; fn: number; tn: number };
  confidence_interval: { precision: [number, number]; recall: [number, number] };
  bias_test_results: BiasTestSuite | null;
  synthetic_case_count?: number;
  historical_case_count?: number;
  metrics_basis?: "synthetic" | "historical" | "mixed" | "empty";
}

const LINE_TABS = [
  { id: undefined, label: "All lines" },
  { id: "motor", label: "Motor" },
  { id: "property", label: "Property" },
  { id: "liability", label: "Liability" },
] as const;

const pct = (n: number) => `${Math.round(n * 100)}%`;

export default function BacktestPage() {
  const [activeLine, setActiveLine] = useState<string | undefined>(undefined);
  const [running, setRunning] = useState(false);
  const [latest, setLatest] = useState<BacktestRun | null>(null);
  const [history, setHistory] = useState<BacktestRun[]>([]);
  const [error, setError] = useState<string | null>(null);

  function loadHistory() {
    fetch("/api/fraud-workbench/backtest")
      .then((r) => r.json())
      .then((d) => setHistory(d.runs ?? []))
      .catch(() => {});
  }

  useEffect(loadHistory, []);

  async function run() {
    setRunning(true);
    setError(null);
    try {
      const res = await fetch("/api/fraud-workbench/backtest", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ line: activeLine }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
      setLatest(json.run);
      loadHistory();
    } catch (e) {
      setError(String(e));
    } finally {
      setRunning(false);
    }
  }

  return (
    <>
      <AppHeader active="backtest" />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-4">
          <h1 className="text-xl font-bold">Backtest</h1>
          <p className="text-sm text-muted-foreground">
            Run the pipeline against the gold set and score precision/recall/F1. What these numbers mean depends
            entirely on where the gold cases came from — the basis is stated on every run.
          </p>
        </div>

        {/* A precision figure with a confidence interval beside it reads as a
            validated measurement. Against authored cases it is not one, and the
            distinction has to be on screen rather than in someone's memory. */}
        {latest && latest.metrics_basis !== "historical" && (
          <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
            <p className="font-semibold">
              {latest.metrics_basis === "mixed"
                ? `Mixed basis — ${latest.historical_case_count ?? 0} historical case(s) and ${latest.synthetic_case_count ?? 0} synthetic.`
                : `Measured against ${latest.synthetic_case_count ?? latest.sample_size} synthetic case(s) — not historical claims.`}
            </p>
            <p className="mt-1">
              The ground truth here is what each case was written to be, so these figures measure whether the scorer
              agrees with the authors of the test set. That is a useful regression check and it is not field accuracy.
              The confidence intervals describe sampling error within this set only; they say nothing about how the
              model behaves on real claims.
            </p>
            <p className="mt-1">
              The demographic tags driving the bias suite are invented alongside the narratives, so a pass below is{" "}
              <strong>not</strong> a fairness clearance and cannot stand in for pre-deployment bias testing on live
              population data.
            </p>
          </div>
        )}

        <div className="mb-4">
          <GuardrailBanner />
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          {LINE_TABS.map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={() => setActiveLine(t.id)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm font-medium",
                activeLine === t.id ? "bg-[#0D2B54] text-white border-[#0D2B54]" : "hover:bg-muted"
              )}
            >
              {t.label}
            </button>
          ))}
          <Button size="sm" onClick={run} disabled={running} className="ml-auto">
            {running ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Play className="size-4" aria-hidden />}
            {running ? "Running backtest…" : "Run backtest"}
          </Button>
        </div>

        {error && (
          <p className="mb-4 rounded-md border border-red-200 bg-red-50 p-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">{error}</p>
        )}

        {latest && (
          <section className="mb-6 rounded-xl border bg-card p-4">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-sm font-semibold">Latest run — {latest.product_line ?? "all lines"}</h2>
              <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                Sample size: n = {latest.sample_size} — treat these figures as directional, not production-grade, at this sample size.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Metric label="Precision" value={pct(latest.precision)} ci={latest.confidence_interval.precision} />
              <Metric label="Recall" value={pct(latest.recall)} ci={latest.confidence_interval.recall} />
              <Metric label="F1" value={pct(latest.f1)} />
            </div>

            <div className="mt-4">
              <p className="mb-1 text-xs font-semibold text-muted-foreground">Confusion matrix (predicted risk_band ≥ MEDIUM vs ground truth)</p>
              <table className="w-64 text-xs">
                <thead>
                  <tr>
                    <th></th>
                    <th className="p-1 font-medium">Actual fraud</th>
                    <th className="p-1 font-medium">Actual legit</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-1 font-medium">Predicted fraud</td>
                    <td className="p-1 tabular-nums bg-green-50 dark:bg-green-950">{latest.confusion_matrix.tp} (TP)</td>
                    <td className="p-1 tabular-nums bg-red-50 dark:bg-red-950">{latest.confusion_matrix.fp} (FP)</td>
                  </tr>
                  <tr>
                    <td className="p-1 font-medium">Predicted legit</td>
                    <td className="p-1 tabular-nums bg-red-50 dark:bg-red-950">{latest.confusion_matrix.fn} (FN)</td>
                    <td className="p-1 tabular-nums bg-green-50 dark:bg-green-950">{latest.confusion_matrix.tn} (TN)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        )}

        {latest?.bias_test_results && <BiasTestingSection suite={latest.bias_test_results} />}

        <section className="rounded-xl border bg-card p-4">
          <h2 className="mb-2 text-sm font-semibold">Run history</h2>
          {history.length === 0 ? (
            <p className="text-xs text-muted-foreground">No backtest runs yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="py-1 pr-2 font-medium">Run at</th>
                    <th className="py-1 pr-2 font-medium">Line</th>
                    <th className="py-1 pr-2 font-medium">n</th>
                    <th className="py-1 pr-2 font-medium">Basis</th>
                    <th className="py-1 pr-2 font-medium">Precision</th>
                    <th className="py-1 pr-2 font-medium">Recall</th>
                    <th className="py-1 font-medium">F1</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((r) => (
                    <tr key={r.id} className="border-b last:border-0">
                      <td className="py-1 pr-2">{new Date(r.run_at).toLocaleString()}</td>
                      <td className="py-1 pr-2">{r.product_line ?? "all lines"}</td>
                      <td className="py-1 pr-2 tabular-nums">{r.sample_size}</td>
                      <td className="py-1 pr-2">
                        <span
                          className={
                            r.metrics_basis === "historical"
                              ? "rounded-full border border-emerald-300 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
                              : "rounded-full border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300"
                          }
                        >
                          {r.metrics_basis ?? "synthetic"}
                        </span>
                      </td>
                      <td className="py-1 pr-2 tabular-nums">{pct(r.precision)}</td>
                      <td className="py-1 pr-2 tabular-nums">{pct(r.recall)}</td>
                      <td className="py-1 tabular-nums">{pct(r.f1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </>
  );
}

function Metric({ label, value, ci }: { label: string; value: string; ci?: [number, number] }) {
  return (
    <div className="rounded-lg border bg-background p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-2xl font-bold tabular-nums">{value}</p>
      {ci && (
        <p className="text-[11px] text-muted-foreground">
          95% CI [{pct(ci[0])}, {pct(ci[1])}]
        </p>
      )}
    </div>
  );
}

function PassBadge({ passed, insufficientData }: { passed: boolean; insufficientData: boolean }) {
  if (insufficientData) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-muted-foreground/30 bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
        <ShieldQuestion className="size-3.5" aria-hidden />
        Insufficient data
      </span>
    );
  }
  return passed ? (
    <span className="inline-flex items-center gap-1 rounded-full border border-green-300 bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-300">
      <ShieldCheck className="size-3.5" aria-hidden />
      Pass
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
      <ShieldAlert className="size-3.5" aria-hidden />
      Fail
    </span>
  );
}

// Mandatory Bias Testing Protocol — Pre-Deployment Gate, matching
// UC3_Fraud_Detection.docx Step 10's four tests and pass thresholds
// exactly. A tiny gold set means "insufficient data" is a common, honest
// outcome here, not a bug — shown distinctly from pass/fail so it's never
// misread as clean.
function BiasTestingSection({ suite }: { suite: BiasTestSuite }) {
  const tests: DisparateImpactResult[] = [suite.postcode, suite.age, suite.gender];
  return (
    <section className="mb-6 rounded-xl border bg-card p-4">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Mandatory Bias Testing Protocol — Pre-Deployment Gate</h2>
        {suite.all_passed ? (
          <span className="text-xs font-semibold text-green-700 dark:text-green-400">All four tests passed</span>
        ) : (
          <span className="text-xs font-semibold text-red-700 dark:text-red-400">One or more tests did not pass</span>
        )}
      </div>
      <p className="mb-3 text-xs text-amber-700 dark:text-amber-400">
        Sample size: n = {suite.sample_size} — a PoC-scale approximation over the gold set, not a substitute for
        bias testing on live population data before any real deployment.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b text-left text-muted-foreground">
              <th className="py-1.5 pr-2 font-medium">Bias test</th>
              <th className="py-1.5 pr-2 font-medium">Method</th>
              <th className="py-1.5 pr-2 font-medium">Pass threshold</th>
              <th className="py-1.5 pr-2 font-medium">Result</th>
              <th className="py-1.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {tests.map((t) => (
              <tr key={t.test} className="border-b align-top last:border-0">
                <td className="py-1.5 pr-2 font-medium">{t.test}</td>
                <td className="py-1.5 pr-2 text-muted-foreground">{t.method}</td>
                <td className="py-1.5 pr-2 text-muted-foreground">{t.pass_threshold}</td>
                <td className="py-1.5 pr-2 tabular-nums">
                  {t.insufficient_data ? "—" : `${Math.round(t.variance * 100)}% variance`}
                  <div className="mt-1 flex flex-wrap gap-1">
                    {t.groups.map((g) => (
                      <span key={g.group} className="rounded bg-muted px-1 py-0.5 text-[10px]">
                        {g.group}: {g.n === 0 ? "n/a" : `${Math.round(g.flag_rate * 100)}% (n=${g.n})`}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-1.5">
                  <PassBadge passed={t.passed} insufficientData={t.insufficient_data} />
                  {!t.passed && !t.insufficient_data && (
                    <p className="mt-1 max-w-[180px] text-[10px] text-red-700 dark:text-red-400">{t.what_failure_means}</p>
                  )}
                </td>
              </tr>
            ))}
            <tr className="align-top">
              <td className="py-1.5 pr-2 font-medium">{suite.calibration.test}</td>
              <td className="py-1.5 pr-2 text-muted-foreground">{suite.calibration.method}</td>
              <td className="py-1.5 pr-2 text-muted-foreground">{suite.calibration.pass_threshold}</td>
              <td className="py-1.5 pr-2 tabular-nums">
                {suite.calibration.insufficient_data ? "—" : `R² = ${suite.calibration.r_squared}`}
                <div className="mt-1 flex flex-wrap gap-1">
                  {suite.calibration.buckets.map((b) => (
                    <span key={b.bucket} className="rounded bg-muted px-1 py-0.5 text-[10px]">
                      {b.bucket}: {Math.round(b.observed_fraud_rate * 100)}% (n={b.n})
                    </span>
                  ))}
                </div>
              </td>
              <td className="py-1.5">
                <PassBadge passed={suite.calibration.passed} insufficientData={suite.calibration.insufficient_data} />
                {!suite.calibration.passed && !suite.calibration.insufficient_data && (
                  <p className="mt-1 max-w-[180px] text-[10px] text-red-700 dark:text-red-400">
                    {suite.calibration.what_failure_means}
                  </p>
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
