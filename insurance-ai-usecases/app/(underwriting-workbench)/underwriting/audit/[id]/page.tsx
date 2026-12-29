"use client";

import { useEffect, useState, use } from "react";
import { ScrollText, ChevronRight, Cpu, Code2, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";

interface TraceRow {
  id: number;
  agent_name: string;
  input_summary: string | null;
  prompt_sent: string | null;
  model_output: unknown;
  provider: string | null;
  duration_ms: number | null;
  tokens: number | null;
  guardrail_triggered: boolean | null;
  created_at: string;
  run_id: string | null;
}

interface Submission {
  id: number;
  created_at: string;
  product_line: string;
  applicant_name: string | null;
  appetite_decision: string;
  composite_score: number;
  decision_rationale: string;
  triggered_ad_rules: string[] | null;
  triggered_mc_failures: string[] | null;
  stq_eligible: boolean | null;
  stq_failed_criteria: { code: string; description: string; reason: string }[] | null;
  routing_target: string | null;
  routing_priority: string | null;
  routing_reasons: string[] | null;
  suggested_premium_expected: number | null;
  base_rate: number | null;
  total_tokens: number | null;
  processing_time_ms: number | null;
  submission_text: string | null;
}

function Collapsible({ label, children, mono }: { label: string; children: string; mono?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-md border bg-wb-canvas">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-1.5 p-2 text-left text-[11px] font-semibold text-wb-ink-muted hover:text-wb-ink"
      >
        <ChevronRight className={cn("size-3 transition-transform", open && "rotate-90")} aria-hidden />
        {label}
        <span className="ml-auto font-normal">{children.length.toLocaleString()} chars</span>
      </button>
      {open && (
        <pre
          className={cn(
            "max-h-96 overflow-auto border-t p-2.5 text-[11px] leading-relaxed",
            mono ? "font-mono" : "whitespace-pre-wrap"
          )}
        >
          {children}
        </pre>
      )}
    </div>
  );
}

export default function AuditTracePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [trace, setTrace] = useState<TraceRow[]>([]);
  const [deterministic, setDeterministic] = useState<{ agent: string; storedOn: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/underwriting-workbench/submissions/${id}/audit`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) return setError(d.error);
        setSubmission(d.submission);
        setTrace(d.trace ?? []);
        setDeterministic(d.deterministicSteps ?? []);
      })
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Operations", "Audit trail"]}
      subnav={UNDERWRITING_SUBNAV}
      workspace={{ name: "Underwriting", scope: "Commercial Property · Cyber" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="mx-auto max-w-5xl">
        <div className="mb-6">
          <h1 className="flex items-center gap-2 text-[26px] font-semibold tracking-tight">
            <ScrollText className="size-5 text-wb-accent" aria-hidden />
            Audit Trace — submission #{id}
          </h1>
          <p className="text-sm text-wb-ink-muted">
            Every model call made for this decision, in order, with the exact prompt sent and the validated output
            returned. Deterministic steps make no model call and are listed separately with where their output is stored.
          </p>
        </div>

        {loading && <p className="text-sm text-wb-ink-muted">Loading…</p>}
        {error && (
          <p className="rounded-xl border border-wb-alert bg-wb-alert-surface p-3 text-sm text-wb-alert">
            {error}
          </p>
        )}

        {submission && (
          <div className="space-y-4">
            <section className="rounded-xl border bg-wb-surface p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">{submission.applicant_name ?? "Unknown applicant"}</p>
                  <p className="text-xs text-wb-ink-muted">
                    {submission.product_line} · {new Date(submission.created_at).toLocaleString()} ·{" "}
                    {submission.total_tokens?.toLocaleString() ?? "—"} tokens ·{" "}
                    {submission.processing_time_ms ? `${(submission.processing_time_ms / 1000).toFixed(1)}s` : "—"}
                  </p>
                </div>
                <span className="rounded-full border px-3 py-1 text-xs font-semibold">
                  {submission.appetite_decision} · composite {submission.composite_score}/100
                </span>
              </div>
              {trace[0]?.run_id && (
                <p className="mt-2 font-mono text-[10px] text-wb-ink-muted">run_id {trace[0].run_id}</p>
              )}
            </section>

            {trace.length === 0 && (
              <p className="flex items-start gap-2 rounded-xl border border-wb-warn bg-wb-warn-surface p-3 text-xs text-wb-warn">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                No audit rows are linked to this submission. Runs processed before audit correlation was added have
                unlinked rows — they exist in <code>uw_audit_log</code> but cannot be joined to this decision.
              </p>
            )}

            {trace.map((row, i) => (
              <section key={row.id} className="rounded-xl border bg-wb-surface p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-sm font-semibold">
                    <span className="flex size-5 items-center justify-center rounded-full border text-[10px]">
                      {i + 1}
                    </span>
                    <Cpu className="size-3.5 text-wb-info" aria-hidden />
                    <code className="font-mono text-xs">{row.agent_name}</code>
                  </h2>
                  <span className="text-[11px] text-wb-ink-muted">
                    {row.provider} · {row.duration_ms != null ? `${(row.duration_ms / 1000).toFixed(1)}s` : "—"} ·{" "}
                    {row.tokens?.toLocaleString() ?? "—"} tokens
                    {row.guardrail_triggered && (
                      <span className="ml-2 rounded-full bg-wb-alert-surface px-1.5 py-0.5 font-semibold text-wb-alert">
                        guardrail
                      </span>
                    )}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <Collapsible label="Prompt sent (system)">{row.prompt_sent ?? "—"}</Collapsible>
                  <Collapsible label="Input received">{row.input_summary ?? "—"}</Collapsible>
                  <Collapsible label="Output (schema-validated)" mono>
                    {JSON.stringify(row.model_output, null, 2)}
                  </Collapsible>
                </div>
              </section>
            ))}

            <section className="rounded-xl border-2 border-wb-good bg-wb-good-surface p-4">
              <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold">
                <Code2 className="size-4" aria-hidden />
                Deterministic steps — no model call, no audit row
              </h2>
              <p className="mb-2 text-xs text-wb-ink-muted">
                These ran in code. Their output is stored on the submission record itself, and re-running them on the
                same inputs reproduces the same result exactly.
              </p>
              <ul className="space-y-1">
                {deterministic.map((d) => (
                  <li key={d.agent} className="flex flex-wrap items-baseline gap-2 text-xs">
                    <code className="font-mono font-semibold">{d.agent}</code>
                    <span className="text-wb-ink-muted">→ {d.storedOn}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 space-y-2 border-t pt-3">
                <p className="text-xs">
                  <span className="font-semibold">Appetite decision:</span> {submission.appetite_decision} — triggered{" "}
                  {[...(submission.triggered_ad_rules ?? []), ...(submission.triggered_mc_failures ?? [])].join(", ") ||
                    "no rules"}
                </p>
                <p className="text-xs">
                  <span className="font-semibold">Pricing:</span> base {submission.base_rate?.toLocaleString() ?? "—"} →
                  indicative {submission.suggested_premium_expected?.toLocaleString() ?? "—"}
                </p>
                <p className="text-xs">
                  <span className="font-semibold">Auto-quote:</span>{" "}
                  {submission.stq_eligible ? "eligible" : "not eligible"}
                  {submission.stq_failed_criteria?.length
                    ? ` — ${submission.stq_failed_criteria.map((c) => `${c.code}: ${c.reason}`).join(" | ")}`
                    : ""}
                </p>
                <p className="text-xs">
                  <span className="font-semibold">Routing:</span> {submission.routing_target} (
                  {submission.routing_priority}) — {(submission.routing_reasons ?? []).join(" ")}
                </p>
              </div>
            </section>
          </div>
        )}
      </div>
    </WorkbenchShell>
  );
}
