import Link from "next/link";
import { notFound } from "next/navigation";
import { AppHeader } from "@/components/bordereaux-workbench/panels/app-header";
import { AGENTS, DETERMINISTIC_AGENTS } from "@/lib/bordereaux-workbench/agents/registry";
import { supabaseAdmin } from "@/lib/supabase/server";
import { Cpu } from "lucide-react";

// The audit trail for one processed file.
//
// It lists model calls AND the agents that made none. A trail showing only the
// model calls leaves a reader unable to tell a deterministic step from one that
// was skipped — and six of ten agents here are deterministic by design.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const metadata = { title: "Audit trail — Bordereaux Workbench (UC5)" };

export default async function AuditPage({ params }: { params: { fileId: string } }) {
  const fileId = Number(params.fileId);
  if (!Number.isFinite(fileId)) notFound();

  const { data: file } = await supabaseAdmin
    .from("dab_files")
    .select("id, file_name, coverholder_name, decision, run_id, processing_time_ms, total_tokens, source, created_at")
    .eq("id", fileId)
    .maybeSingle();
  if (!file) notFound();

  const { data: calls } = await supabaseAdmin
    .from("dab_audit_log")
    .select("id, agent_name, input_summary, model_output, provider, model, guardrail_triggered, duration_ms, tokens, created_at")
    .eq("file_id", fileId)
    .order("id");

  const called = new Set((calls ?? []).map((c) => c.agent_name as string));
  const notCalled = AGENTS.filter((a) => a.kind !== "deterministic" && !called.has(a.name));

  return (
    <main className="min-h-screen bg-slate-50">
      <AppHeader active="audit" />
      <div className="mx-auto max-w-4xl px-4 py-8">
        <Link href="/bordereaux" className="text-xs font-medium text-[#7C3AED] hover:underline">
          ← back to the workbench
        </Link>
        <h1 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">Audit trail</h1>
        <p className="mt-1 text-sm text-slate-600">
          {file.file_name} · {file.coverholder_name} · {file.decision}
        </p>
        <p className="mt-1 font-mono text-[11px] text-slate-500">run {file.run_id}</p>
        {file.source === "seed" && (
          <p className="mt-2 inline-block rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-medium text-amber-900">
            This run is marked as seeded — inserted to exercise the code, and excluded from any statistic.
          </p>
        )}

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <Stat label="Model calls" value={String(calls?.length ?? 0)} />
          <Stat label="Tokens" value={String(file.total_tokens ?? 0)} />
          <Stat label="Wall clock" value={`${((file.processing_time_ms ?? 0) / 1000).toFixed(1)}s`} />
        </div>

        <h2 className="mt-8 text-sm font-semibold text-slate-900">Model calls</h2>
        {(calls ?? []).length === 0 ? (
          <p className="mt-2 rounded-xl border bg-white p-4 text-sm text-slate-500">
            No model was called on this file.
          </p>
        ) : (
          <ol className="mt-3 space-y-2">
            {(calls ?? []).map((c) => (
              <li key={c.id} className="rounded-xl border bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-mono text-sm font-semibold text-slate-900">{c.agent_name}</h3>
                  <span className="text-[11px] text-slate-500">
                    {c.provider}
                    {c.model ? ` · ${c.model}` : ""} · {c.duration_ms}ms · {c.tokens} tokens
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-700">{c.input_summary}</p>
                {c.guardrail_triggered && (
                  <p className="mt-1.5 rounded-md bg-red-50 p-2 text-[11px] text-red-900">
                    A guardrail fired on this call. It is recorded rather than omitted — a trail that
                    keeps only its successes is not a trail.
                  </p>
                )}
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs font-medium text-slate-500 hover:text-slate-900">
                    Model output
                  </summary>
                  <pre className="mt-1.5 max-h-64 overflow-auto rounded-md bg-slate-900 p-2.5 text-[11px] leading-relaxed text-slate-100">
                    {JSON.stringify(c.model_output, null, 2)}
                  </pre>
                </details>
              </li>
            ))}
          </ol>
        )}

        <h2 className="mt-8 text-sm font-semibold text-slate-900">Agents that made no model call</h2>
        <p className="mt-1 text-xs text-slate-600">
          Listed because an absence of audit rows must not read as &ldquo;did not run&rdquo;. These agents
          produced their output in code.
        </p>
        <ul className="mt-3 space-y-2">
          {DETERMINISTIC_AGENTS.map((a) => (
            <li key={a.name} className="rounded-xl border bg-white p-4">
              <div className="flex items-center gap-2">
                <Cpu className="size-3.5 text-slate-500" aria-hidden />
                <h3 className="text-sm font-semibold text-slate-900">
                  {a.order}. {a.label}
                </h3>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">{a.whyNotAModel}</p>
              <p className="mt-1 text-[11px] text-slate-500">
                Output in <span className="font-mono">{a.outputStoredIn}</span>
              </p>
            </li>
          ))}
        </ul>

        {notCalled.length > 0 && (
          <>
            <h2 className="mt-8 text-sm font-semibold text-slate-900">Model agents that did not run</h2>
            <ul className="mt-2 space-y-1.5">
              {notCalled.map((a) => (
                <li key={a.name} className="rounded-lg border bg-white px-3 py-2 text-xs text-slate-700">
                  <span className="font-medium">{a.label}</span> — no call on this file
                </li>
              ))}
            </ul>
          </>
        )}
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
