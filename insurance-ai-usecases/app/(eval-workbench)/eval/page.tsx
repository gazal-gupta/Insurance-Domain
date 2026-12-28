import Link from "next/link";
import { Activity, AlertTriangle, CheckCircle2, Cpu, MinusCircle } from "lucide-react";
import { supabaseAdmin } from "@/lib/supabase/server";
import { SUITES } from "@/lib/eval-workbench/suites";
import { basisStatement } from "@/lib/eval-workbench/runner";
import { driftAgainst, previousRun, recentRuns } from "@/lib/eval-workbench/store";

// The evaluation dashboard.
//
// It answers one question — did anything change since yesterday, and what — and
// refuses to answer a second one it cannot: whether any of this is accurate.
// Every pass rate here is over authored cases, and the page says so next to the
// number rather than in a footnote.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Evaluation — InsuranceAI workbenches",
  description: "Gold-set pass rates, drift against the previous run, and per-agent cost across UC1–UC5.",
};

const AUDIT_TABLES: { table: string; useCase: string }[] = [
  { table: "audit_log", useCase: "UC1 Claims" },
  { table: "fraud_audit_log", useCase: "UC3 Fraud" },
  { table: "uw_audit_log", useCase: "UC4 Underwriting" },
  { table: "dab_audit_log", useCase: "UC5 Bordereaux" },
];

export default async function EvalPage() {
  // Latest run per suite, plus drift against the run before it.
  const suiteViews = await Promise.all(
    SUITES.map(async (suite) => {
      const runs = await recentRuns(suite.id, 8);
      const latest = runs[0] ?? null;
      let drift: Awaited<ReturnType<typeof driftAgainst>> = [];
      if (latest) {
        const prev = await previousRun(suite.id, latest.id as number);
        if (prev) drift = await driftAgainst(prev, latest.id as number);
      }
      return { suite, runs, latest, drift };
    })
  );

  // Per-agent cost and guardrail rate, read from each workbench's own audit
  // trail. Deterministic agents write no rows, so they are absent here by
  // design — the workbench architecture pages are where they are accounted for.
  const agentStats: {
    useCase: string;
    agent: string;
    calls: number;
    avgMs: number;
    tokens: number;
    guardrails: number;
  }[] = [];

  for (const { table, useCase } of AUDIT_TABLES) {
    const { data } = await supabaseAdmin
      .from(table)
      .select("agent_name, duration_ms, tokens, guardrail_triggered")
      .limit(2000);
    const byAgent = new Map<string, { calls: number; ms: number; tokens: number; guardrails: number }>();
    for (const r of data ?? []) {
      const key = (r.agent_name as string) ?? "(unnamed)";
      const cur = byAgent.get(key) ?? { calls: 0, ms: 0, tokens: 0, guardrails: 0 };
      cur.calls += 1;
      cur.ms += (r.duration_ms as number) ?? 0;
      cur.tokens += (r.tokens as number) ?? 0;
      if (r.guardrail_triggered) cur.guardrails += 1;
      byAgent.set(key, cur);
    }
    for (const [agent, v] of Array.from(byAgent.entries())) {
      agentStats.push({
        useCase,
        agent,
        calls: v.calls,
        avgMs: Math.round(v.ms / v.calls),
        tokens: v.tokens,
        guardrails: v.guardrails,
      });
    }
  }
  agentStats.sort((a, b) => b.calls - a.calls);

  const regressions = suiteViews.flatMap((v) => v.drift.filter((d) => d.direction === "regressed"));
  const evaluated = suiteViews.filter((v) => v.latest).length;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="sticky top-0 z-30 border-b bg-[#0D2B54] text-slate-100 shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#059669]">
            <Activity className="size-4.5 text-white" aria-hidden />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight">Evaluation</p>
            <p className="text-[11px] text-slate-300">ITC Infotech Insurance Practice · UC1–UC5</p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6">
        {regressions.length > 0 ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-red-900">
              <AlertTriangle className="size-4" aria-hidden />
              {regressions.length} case(s) regressed against the previous run
            </p>
            <ul className="mt-2 space-y-1">
              {regressions.map((d) => (
                <li key={d.caseId} className="text-xs text-red-900">
                  <span className="font-mono">{d.caseId}</span> — &ldquo;{d.was.actual}&rdquo; → &ldquo;{d.now.actual}
                  &rdquo;
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
              <CheckCircle2 className="size-4" aria-hidden />
              No regressions against the previous run
            </p>
            <p className="mt-1 text-xs text-emerald-800">
              {evaluated} of {SUITES.length} suites have been run. A suite with no run has not been
              evaluated — it is not passing.
            </p>
          </div>
        )}

        <h2 className="mt-8 text-sm font-semibold text-slate-900">Suites</h2>
        <div className="mt-3 space-y-3">
          {suiteViews.map(({ suite, runs, latest, drift }) => (
            <section key={suite.id} className="rounded-xl border bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900">{suite.label}</h3>
                  <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                      {suite.useCase}
                    </span>
                    <span
                      className={
                        suite.cost === "free"
                          ? "rounded-full bg-emerald-100 px-2 py-0.5 font-medium text-emerald-900"
                          : "rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-900"
                      }
                    >
                      {suite.cost === "free" ? "no model calls" : "costs model calls"}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                      {suite.basis}
                    </span>
                  </p>
                </div>
                {latest ? (
                  <p className="text-right">
                    <span
                      className={
                        latest.cases_passed === latest.cases_total
                          ? "text-lg font-semibold text-emerald-700"
                          : "text-lg font-semibold text-red-700"
                      }
                    >
                      {latest.cases_passed}/{latest.cases_total}
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      {latest.git_sha} · {latest.provider} · {latest.prompt_version ?? "no prompt version"}
                    </span>
                  </p>
                ) : (
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <MinusCircle className="size-3.5" aria-hidden />
                    never run
                  </p>
                )}
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-600">{basisStatement(suite)}</p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                <span className="font-medium text-slate-700">If this suite goes red:</span>{" "}
                {suite.whatFailureMeans}
              </p>

              {runs.length > 1 && (
                <div className="mt-3">
                  <p className="text-[11px] font-medium text-slate-600">Recent runs</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {runs
                      .slice()
                      .reverse()
                      .map((r) => (
                        <span
                          key={r.id as number}
                          title={`${r.cases_passed}/${r.cases_total} · ${r.git_sha ?? "?"} · ${new Date(
                            r.created_at as string
                          ).toLocaleString("en-GB")}`}
                          className={
                            r.cases_passed === r.cases_total
                              ? "h-6 w-6 rounded bg-emerald-500/80"
                              : "h-6 w-6 rounded bg-red-500/80"
                          }
                        />
                      ))}
                  </div>
                </div>
              )}

              {drift.length > 0 && (
                <ul className="mt-3 space-y-1">
                  {drift.map((d) => (
                    <li key={d.caseId} className="text-[11px] text-slate-700">
                      <span
                        className={
                          d.direction === "regressed"
                            ? "font-semibold text-red-700"
                            : d.direction === "fixed"
                              ? "font-semibold text-emerald-700"
                              : "font-semibold text-amber-700"
                        }
                      >
                        {d.direction.replace(/_/g, " ")}
                      </span>{" "}
                      <span className="font-mono">{d.caseId}</span>: &ldquo;{d.was.actual}&rdquo; → &ldquo;
                      {d.now.actual}&rdquo;
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <h2 className="mt-8 text-sm font-semibold text-slate-900">Agent cost and guardrail rate</h2>
        <p className="mt-1 text-xs text-slate-600">
          From each workbench&apos;s own audit trail, across every run ever recorded. Deterministic agents
          write no audit rows and so are absent here by design — each workbench&apos;s architecture page
          accounts for them.
        </p>
        <div className="mt-3 overflow-x-auto rounded-xl border bg-white">
          <table className="w-full min-w-[40rem] text-sm">
            <thead>
              <tr className="border-b text-left text-xs text-slate-500">
                <th className="px-3 py-2 font-medium">Use case</th>
                <th className="px-3 py-2 font-medium">Agent</th>
                <th className="px-3 py-2 text-right font-medium">Calls</th>
                <th className="px-3 py-2 text-right font-medium">Avg latency</th>
                <th className="px-3 py-2 text-right font-medium">Tokens</th>
                <th className="px-3 py-2 text-right font-medium">Guardrail fired</th>
              </tr>
            </thead>
            <tbody>
              {agentStats.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-sm text-slate-500">
                    No model calls recorded yet.
                  </td>
                </tr>
              ) : (
                agentStats.map((a) => (
                  <tr key={`${a.useCase}:${a.agent}`} className="border-b last:border-0">
                    <td className="px-3 py-2 text-xs text-slate-600">{a.useCase}</td>
                    <td className="px-3 py-2 font-mono text-xs text-slate-900">{a.agent}</td>
                    <td className="px-3 py-2 text-right text-xs">{a.calls}</td>
                    <td className="px-3 py-2 text-right text-xs">{(a.avgMs / 1000).toFixed(1)}s</td>
                    <td className="px-3 py-2 text-right text-xs">{a.tokens.toLocaleString("en-GB")}</td>
                    <td className="px-3 py-2 text-right text-xs">
                      {a.guardrails > 0 ? (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 font-medium text-amber-900">
                          {a.guardrails} ({Math.round((a.guardrails / a.calls) * 100)}%)
                        </span>
                      ) : (
                        <span className="text-slate-400">0</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <section className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-amber-900">
            <Cpu className="size-4" aria-hidden />
            What these numbers are not
          </p>
          <ul className="mt-2 space-y-1 text-xs leading-relaxed text-amber-900">
            <li>
              • Every suite is <strong>authored</strong>. A pass rate here measures whether the engines
              still do what they did before. None of it is evidence of accuracy on real files, and no
              figure on this page may be quoted as one.
            </li>
            <li>
              • A suite that has never run shows &ldquo;never run&rdquo;, not a pass. Absence of a result is
              not a result.
            </li>
            <li>
              • Latency and token figures are whatever provider was configured at the time, mixed across
              runs. They are a rough shape, not a benchmark.
            </li>
          </ul>
        </section>

        <p className="mt-6 text-xs text-slate-500">
          Run it yourself: <code className="rounded bg-slate-200 px-1.5 py-0.5">npm run eval</code> for the
          free suites, <code className="rounded bg-slate-200 px-1.5 py-0.5">npm run eval -- --all</code> to
          include the metered ones. Details in{" "}
          <code className="rounded bg-slate-200 px-1.5 py-0.5">docs/EVAL-layer-spec.md</code>.
        </p>

        <div className="mt-6 flex flex-wrap gap-2 text-sm">
          <Link className="text-[#059669] hover:underline" href="/">
            UC1 Claims
          </Link>
          <span className="text-slate-300">·</span>
          <Link className="text-[#059669] hover:underline" href="/fraud">
            UC3 Fraud
          </Link>
          <span className="text-slate-300">·</span>
          <Link className="text-[#059669] hover:underline" href="/underwriting">
            UC4 Underwriting
          </Link>
          <span className="text-slate-300">·</span>
          <Link className="text-[#059669] hover:underline" href="/bordereaux">
            UC5 Bordereaux
          </Link>
        </div>
      </div>
    </main>
  );
}
