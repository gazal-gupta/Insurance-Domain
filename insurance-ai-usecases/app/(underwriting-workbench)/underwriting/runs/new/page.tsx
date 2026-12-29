"use client";

import { useEffect, useRef, useState } from "react";
import { AiThinking } from "@/components/workbench/ai-thinking";
import Link from "next/link";
import {
  Play,
  Upload,
  Cpu,
  Code2,
  CheckCircle2,
  MinusCircle,
  XCircle,
  AlertTriangle,
  Timer,
  ChevronRight,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import { MetricTile, Panel, StatusPill, type StatusTone } from "@/components/workbench/primitives";
import { DEMO_SCENARIOS } from "@/lib/underwriting-workbench/stq/scenarios";
import { STEP_CATALOGUE } from "@/lib/underwriting-workbench/stq/process-map";
import { PipelineBoard } from "@/components/workbench/pipeline-board";

/**
 * Run a submission, and watch it.
 *
 * The point of watching is not theatre — it is that the turnaround of each
 * agent is the thing being claimed, and a number that only appears after the
 * fact is a number nobody saw being measured. Each step's TAT lands as it
 * finishes, the running total ticks alongside it, and both come from the
 * process recorder that writes the saved process map. There is no second
 * stopwatch here: a duration measured twice drifts the first time one moves.
 *
 * The case id is shown before the first step runs, so a run that then fails is
 * still identifiable rather than anonymous.
 */

interface StepRow {
  seq: number;
  stage: string;
  label: string;
  agent: string | null;
  kind: string;
  status: string;
  durationMs: number;
  elapsedMs: number;
  modelCalls: number;
  tokens: number;
  decisions: { statement: string; basis: string }[];
  note: string | null;
}

interface RunStart {
  runId: string;
  submissionRef: string;
  lineLabel: string;
  documentCount: number;
  startedAt: string;
}

interface RunComplete {
  savedRunId: number | null;
  totalMs: number;
  sumOfStepMs: number;
  parallelSavingMs: number;
  stepsRun: number;
  stepsSkipped: number;
  modelCalls: number;
  state: string;
}

const STATUS_TONE: Record<string, StatusTone> = {
  ok: "good",
  degraded: "warn",
  failed: "alert",
  skipped: "unknown",
};

function StatusGlyph({ status }: { status: string }) {
  const c = "size-4 shrink-0";
  if (status === "ok") return <CheckCircle2 className={cn(c, "text-wb-good")} aria-hidden />;
  if (status === "failed") return <XCircle className={cn(c, "text-wb-alert")} aria-hidden />;
  if (status === "skipped") return <MinusCircle className={cn(c, "text-wb-unknown")} aria-hidden />;
  return <AlertTriangle className={cn(c, "text-wb-warn")} aria-hidden />;
}

function ms(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(2)}s` : `${n}ms`;
}

/** Appends a newly chosen or dropped batch, deduped by name + size so
 *  re-dropping the same file twice does not double it in the pack. */
function mergeFiles(existing: File[], added: File[]): File[] {
  const seen = new Set(existing.map((f) => `${f.name}:${f.size}`));
  const next = [...existing];
  for (const f of added) {
    const key = `${f.name}:${f.size}`;
    if (seen.has(key)) continue;
    seen.add(key);
    next.push(f);
  }
  return next;
}

interface PrecheckResult {
  lineId: string;
  checklistAvailable: boolean;
  documents: { fileName: string; kind: string }[];
  missing: { kind: string; label: string; critical: boolean; why: string }[];
  pause: boolean;
}

interface Gate {
  body: BodyInit;
  headers?: HeadersInit;
  check: PrecheckResult | null;
  checkError: string | null;
}

/**
 * The pause before a run: a critical document is missing, so the underwriter
 * chooses. Emailing the broker ends here and nothing runs; continuing runs
 * every remaining step on what arrived, and the dossier still records the gap.
 */
function MissingDocumentsGate({ gate, onContinue, onClose }: { gate: Gate; onContinue: () => void; onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ ok: boolean; text: string } | null>(null);
  const check = gate.check;
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  async function sendToBroker() {
    if (!check) return;
    setBusy(true);
    try {
      const res = await fetch("/api/underwriting-workbench/intake/checklist-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          line: check.lineId,
          document_kinds: check.documents.map((d) => d.kind),
          documents: check.documents,
          broker_email: email.trim(),
          broker_name: name.trim() || undefined,
        }),
      });
      const j = await res.json();
      if (!res.ok) setSent({ ok: false, text: j.error ?? `Sending failed (${res.status}).` });
      else if (j.sent) setSent({ ok: true, text: `Sent to ${email.trim()}. The run has stopped; start it again when the broker replies.` });
      else setSent({ ok: false, text: `Not sent: ${j.reason ?? "unknown reason"}. The run has not started.` });
    } catch (e) {
      setSent({ ok: false, text: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-wb-scrim p-4" role="dialog" aria-modal="true" aria-labelledby="gate-title">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-wb-surface shadow-xl">
        <div className="border-b border-wb-line px-6 py-4">
          <h2 id="gate-title" className="text-[17px] font-semibold">{check ? "Required documents are missing" : "The document check could not run"}</h2>
          <p className="mt-1 text-[13px] text-wb-ink-muted">
            {check
              ? `${check.documents.length} document(s) arrived. The checklist for this line needs the following before a quote can be given.`
              : `${gate.checkError} Without it, nobody knows whether the pack is complete.`}
          </p>
        </div>
        {check && (
          <ul className="space-y-2 px-6 py-4">
            {check.missing.map((m) => (
              <li key={m.kind} className="text-[13px]">
                <span className={cn("mr-2 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase", m.critical ? "bg-wb-alert-surface text-wb-alert" : "bg-wb-warn-surface text-wb-warn")}>{m.critical ? "Required" : "Helpful"}</span>
                <span className="font-medium">{m.label.charAt(0).toUpperCase() + m.label.slice(1)}</span>
                <span className="block pl-0 text-[12px] text-wb-ink-muted">{m.why}</span>
              </li>
            ))}
          </ul>
        )}
        {check && !sent?.ok && (
          <div className="space-y-2 border-t border-wb-line px-6 py-4">
            <p className="text-[13px] font-semibold">Email the broker for these</p>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Broker's email" className="w-full rounded-lg border border-wb-line px-3 py-2 text-[13px]" />
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Broker contact name (optional, for the greeting)" className="w-full rounded-lg border border-wb-line px-3 py-2 text-[13px]" />
          </div>
        )}
        {sent && <p className={cn("mx-6 mb-3 rounded-lg px-3 py-2 text-[13px]", sent.ok ? "bg-wb-good-surface text-wb-good" : "bg-wb-alert-surface text-wb-alert")}>{sent.text}</p>}
        <div className="flex flex-wrap justify-end gap-2 border-t border-wb-line px-6 py-4">
          {sent?.ok ? (
            <button onClick={onClose} className="rounded-lg bg-wb-accent px-4 py-2 text-sm font-semibold text-wb-accent-ink">Close</button>
          ) : (
            <>
              <button onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-wb-ink-muted hover:text-wb-ink">Cancel</button>
              <button onClick={onContinue} className="rounded-lg border border-wb-line px-4 py-2 text-sm font-semibold hover:bg-wb-canvas">Continue the run anyway</button>
              {check && (
                <button disabled={!emailOk || busy} onClick={() => void sendToBroker()} className="rounded-lg bg-wb-accent px-4 py-2 text-sm font-semibold text-wb-accent-ink disabled:opacity-50">
                  {busy ? "Sending…" : "Email broker and stop"}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function NewRunPage() {
  const [running, setRunning] = useState(false);
  const [start, setStart] = useState<RunStart | null>(null);
  const [steps, setSteps] = useState<StepRow[]>([]);
  const [current, setCurrent] = useState<string | null>(null);
  const [state, setState] = useState<string | null>(null);
  const [done, setDone] = useState<RunComplete | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  // Which line's rules an uploaded pack runs under. Samples carry their own.
  const [uploadLine, setUploadLine] = useState("property");
  const [shippedPacks, setShippedPacks] = useState<Set<string> | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [checking, setChecking] = useState(false);
  const [gate, setGate] = useState<Gate | null>(null);

  useEffect(() => {
    fetch("/api/underwriting-workbench/stq/sample-pack", { cache: "no-store" })
      .then((r) => r.json())
      .then((j: { packs?: { ref: string }[] }) => setShippedPacks(new Set((j.packs ?? []).map((p) => p.ref))))
      .catch(() => setShippedPacks(new Set()));
  }, []);

  function reset() {
    setStart(null);
    setSteps([]);
    setCurrent(null);
    setState(null);
    setDone(null);
    setWarnings([]);
    setError(null);
  }

  /**
   * Checks the pack against the line's document checklist first. A missing
   * critical document pauses here and asks; everything else runs straight on.
   */
  async function run(body: BodyInit, headers?: HeadersInit) {
    reset();
    setGate(null);
    setChecking(true);
    try {
      const res = await fetch("/api/underwriting-workbench/stq/precheck", { method: "POST", headers, body });
      const j = (await res.json()) as PrecheckResult & { error?: string };
      if (!res.ok) {
        // A check that did not run is not a pass: ask rather than carry on silently.
        setGate({ body, headers, check: null, checkError: j.error ?? `The document check failed (${res.status}).` });
        return;
      }
      if (j.pause) {
        setGate({ body, headers, check: j, checkError: null });
        return;
      }
    } catch (e) {
      setGate({ body, headers, check: null, checkError: e instanceof Error ? e.message : String(e) });
      return;
    } finally {
      setChecking(false);
    }
    await runPipeline(body, headers);
  }

  async function runPipeline(body: BodyInit, headers?: HeadersInit) {
    reset();
    setGate(null);
    setRunning(true);
    // Samples are launched from the foot of the page; the run reports at the top.
    window.scrollTo({ top: 0, behavior: "smooth" });
    try {
      const res = await fetch("/api/underwriting-workbench/stq/process", {
        method: "POST",
        headers,
        body,
      });
      if (!res.ok || !res.body) {
        const text = await res.text();
        throw new Error(text.slice(0, 400) || `Request failed (${res.status})`);
      }

      // NDJSON: one JSON object per line. A chunk can split a line anywhere, so
      // the tail is held back until its newline arrives.
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done: finished, value } = await reader.read();
        if (finished) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          let e: Record<string, unknown>;
          try {
            e = JSON.parse(line);
          } catch {
            continue;
          }
          handle(e);
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setRunning(false);
      setCurrent(null);
    }
  }

  function handle(e: Record<string, unknown>) {
    switch (e.type) {
      case "run_start":
        setStart(e as unknown as RunStart);
        break;
      case "stage_start":
        setCurrent(String(e.label ?? e.stage));
        break;
      case "step_recorded":
        setSteps((prev) => [...prev, e as unknown as StepRow]);
        break;
      case "state_change":
        setState(String(e.state));
        break;
      case "run_complete":
        setDone(e as unknown as RunComplete);
        break;
      case "warning":
        setWarnings((prev) => [...prev, String(e.message)]);
        break;
      case "error":
        setError(String(e.message));
        break;
    }
  }

  // The server only pushes elapsedMs when a step finishes, so a long model
  // call — a free-tier rate-limit wait can run past a minute — left the
  // "Elapsed" clock frozen at the last completed step's total, indistinguishable
  // from the page having stalled. Ticked independently here so the clock
  // keeps moving for as long as a step is genuinely in flight.
  const [liveNow, setLiveNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLiveNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [running]);

  const runningTotal = start
    ? liveNow - new Date(start.startedAt).getTime()
    : steps.length > 0
      ? steps[steps.length - 1].elapsedMs
      : 0;
  const modelMs = steps.filter((s) => s.kind !== "deterministic").reduce((n, s) => n + s.durationMs, 0);
  const codeMs = steps.filter((s) => s.kind === "deterministic").reduce((n, s) => n + s.durationMs, 0);
  const slowest = steps.length > 0 ? [...steps].sort((a, b) => b.durationMs - a.durationMs)[0] : null;

  return (
    <WorkbenchShell
      active="underwriting"
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="new-run"
      breadcrumb={["Operations", "Transaction ledger", "New run"]}
      workspace={{ name: "Underwriting", scope: "Commercial Property · Cyber" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight tracking-tight">Run a submission</h1>
          <p className="mt-1 text-sm text-wb-ink-muted">
            Every step&apos;s turnaround lands as it finishes, from the same measurement the saved
            record keeps.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* A submission pack is several files at once, so this merges rather
              than replaces on every drop or dialog — the same PDF/DOCX/XLSX/TXT
              extraction the assessment pipeline's upload already uses
              (lib/underwriting-workbench/utils/extract-text.ts), reused here
              rather than rebuilt: ingestSubmission() already routes every one
              of these through it. A .zip or a .eml is unwrapped server-side
              (intake/normalize.ts) before classification ever sees it, so a
              broker's whole pack — or a forwarded email with the pack
              attached — is one drop. */}
          <input
            ref={fileInput}
            type="file"
            multiple
            accept=".pdf,.docx,.xlsx,.xls,.csv,.txt,.json,.zip,.eml,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,application/zip,message/rfc822"
            className="hidden"
            onChange={(e) => {
              const chosen = Array.from(e.target.files ?? []);
              setFiles((prev) => mergeFiles(prev, chosen));
              e.target.value = "";
            }}
          />
          <button
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const dropped = Array.from(e.dataTransfer.files ?? []);
              if (dropped.length > 0) setFiles((prev) => mergeFiles(prev, dropped));
            }}
            onClick={() => fileInput.current?.click()}
            disabled={running}
            title="Drop a broker pack here — PDF, Word, Excel, a .zip archive or a forwarded .eml — or click to browse"
            className="inline-flex items-center gap-2 rounded-lg border border-dashed border-wb-line bg-wb-surface px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-wb-canvas disabled:opacity-50"
          >
            <Upload className="size-4" aria-hidden />
            {files.length > 0 ? `${files.length} file(s) chosen — drop more, or click to browse` : "Drop documents, a .zip pack or a .eml here, or click to browse"}
          </button>
          <label className="inline-flex items-center gap-2 text-sm text-wb-ink-muted">
            Line
            <select value={uploadLine} onChange={(e) => setUploadLine(e.target.value)} disabled={running} className="rounded-lg border border-wb-line bg-wb-surface px-2.5 py-2 text-sm text-wb-ink">
              <option value="property">Commercial property</option>
              <option value="marine_cargo">Marine cargo</option>
              <option value="cyber">Cyber</option>
            </select>
          </label>
          {files.length > 0 && (
            <button
              onClick={() => setFiles([])}
              disabled={running}
              title="Clear the chosen files"
              className="rounded-lg border border-wb-line bg-wb-surface px-3 py-2.5 text-sm font-semibold text-wb-ink-muted transition-colors hover:bg-wb-canvas disabled:opacity-50"
            >
              Clear
            </button>
          )}
          {files.length > 0 && (
            <button
              onClick={() => {
                const form = new FormData();
                form.set("line", uploadLine);
                for (const f of files) form.append("files", f);
                void run(form);
              }}
              disabled={running}
              className="inline-flex items-center gap-2 rounded-lg bg-wb-accent px-4 py-2.5 text-sm font-semibold text-wb-accent-ink transition-colors hover:bg-wb-accent-hover disabled:opacity-50"
            >
              <Play className="size-4" aria-hidden />
              Run these
            </button>
          )}
        </div>
      </div>

      {/* Before anything runs, the page is a launcher with nothing on it. The
          ten steps are the substance of the demo, so they are shown in advance:
          a viewer who knows what is coming watches the timings rather than
          reading the labels for the first time as they fly past. Each says
          whether it is code or a model, which is the question behind every
          other question in the room. */}
      {!start && !running && steps.length === 0 && (
        <div className="mt-6 rounded-xl border border-wb-line bg-wb-surface p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-sm font-semibold">What runs, in order</h2>
            <p className="text-xs text-wb-ink-muted">
              {STEP_CATALOGUE.filter((s) => s.kind === "deterministic").length} of {STEP_CATALOGUE.length} steps
              are code, and reach the same answer every time.
            </p>
          </div>
          <ol className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
            {STEP_CATALOGUE.map((step, i) => (
              <li
                key={step.step}
                className="flex h-full flex-col rounded-lg border border-wb-line bg-wb-canvas px-3 py-2.5"
              >
                <span className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-wb-ink-muted">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[12px] font-semibold leading-snug">{step.label}</span>
                </span>
                <span className="mt-1 text-[11px] leading-relaxed text-wb-ink-muted">{step.purpose}</span>
                <span className="mt-auto pt-2">
                  <StatusPill tone={step.kind === "deterministic" ? "good" : step.kind === "model" ? "info" : "warn"}>
                    {step.kind === "deterministic" ? "Code" : step.kind === "model" ? "Model" : "Mixed"}
                  </StatusPill>
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {error && (
        <p className="mt-5 rounded-lg border border-wb-alert bg-wb-alert-surface px-4 py-3 text-sm text-wb-alert">
          {error}
        </p>
      )}

      {/* The case id, before anything runs. */}
      {start && (
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-wb-line bg-wb-surface px-5 py-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-wb-ink-muted">
              Case id
            </p>
            <p className="mt-0.5 font-mono text-[15px] font-semibold">{start.submissionRef}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-wb-ink-muted">
              Run id
            </p>
            <p className="mt-0.5 font-mono text-[12px] text-wb-ink-muted">{start.runId}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-wb-ink-muted">
              Line
            </p>
            <p className="mt-0.5 text-[13px] font-semibold">{start.lineLabel}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-wb-ink-muted">
              Documents
            </p>
            <p className="mt-0.5 text-[13px] font-semibold tabular-nums">{start.documentCount}</p>
          </div>
          {state && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-wb-ink-muted">
                State
              </p>
              <p className="mt-0.5 text-[13px] font-semibold">{state}</p>
            </div>
          )}
          <div className="ml-auto text-right">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-wb-ink-muted">
              Elapsed
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[20px] font-semibold tabular-nums">
              <Timer className="size-4 text-wb-ink-muted" aria-hidden />
              {ms(done?.totalMs ?? runningTotal)}
            </p>
          </div>
        </div>
      )}

      {warnings.map((w) => (
        <p
          key={w}
          className="mt-3 rounded-lg border border-wb-warn bg-wb-warn-surface px-4 py-3 text-xs leading-relaxed text-wb-warn"
        >
          {w}
        </p>
      ))}

      {/* --- Turnaround, once there is something to report -------------- */}
      {steps.length > 0 && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricTile
            label="Submission turnaround"
            value={ms(done?.totalMs ?? runningTotal)}
            detail={
              done
                ? `${done.stepsRun} step(s) ran, ${done.stepsSkipped} skipped. Parallelism saved ${ms(done.parallelSavingMs)}.`
                : "Running — wall clock since the pack was received."
            }
            provenance="observed"
          />
          <MetricTile
            label="Time in code"
            value={ms(codeMs)}
            detail="Deterministic steps. Reproducible, and the same every run for the same pack."
            provenance="observed"
          />
          <MetricTile
            label="Time in models"
            value={ms(modelMs)}
            detail={`${steps.reduce((n, s) => n + s.modelCalls, 0)} call(s). This is the variable part of the turnaround.`}
            provenance="observed"
          />
          <MetricTile
            label="Slowest step"
            value={slowest ? ms(slowest.durationMs) : null}
            detail={slowest ? slowest.label : ""}
            provenance="observed"
            unavailableReason="Nothing has finished yet."
          />
        </div>
      )}

      {/* The shape of the run, drawn before the first event lands and filling
          as they arrive. A board that only grows tells you what has happened;
          one drawn up front tells you what is coming, which is what lets a
          room follow a run rather than read it afterwards. */}
      {(steps.length > 0 || running) && (
        <div className="mt-5">
          <PipelineBoard steps={steps.map((s) => ({ stage: s.stage, status: s.status, durationMs: s.durationMs }))} running={running} />
        </div>
      )}

      {/* --- The steps, landing as they finish -------------------------- */}
      {(steps.length > 0 || running) && (
        <Panel
          className="mt-5"
          title="Steps, as they complete"
          subtitle="Turnaround per agent, and the running total beside it"
        >
          <ol className="divide-y divide-wb-line">
            {steps.map((s) => {
              const isModel = s.kind !== "deterministic";
              return (
                <li key={`${s.seq}-${s.stage}`} className="flex items-start gap-3 px-5 py-3">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-wb-unknown-surface text-[11px] font-semibold tabular-nums text-wb-ink-muted">
                    {s.seq}
                  </span>
                  <StatusGlyph status={s.status} />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="text-[14px] font-semibold">{s.label}</span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                          isModel ? "bg-wb-info-surface text-wb-info" : "bg-wb-good-surface text-wb-good"
                        )}
                      >
                        {isModel ? <Cpu className="size-3" aria-hidden /> : <Code2 className="size-3" aria-hidden />}
                        {isModel ? "Model" : "Code"}
                      </span>
                      {s.agent && (
                        <span className="text-[11px] text-wb-ink-muted">{s.agent}</span>
                      )}
                      <StatusPill tone={STATUS_TONE[s.status] ?? "unknown"}>{s.status}</StatusPill>
                    </p>
                    {s.decisions.length > 0 && (
                      <p className="mt-0.5 text-[12px] leading-relaxed">
                        → {s.decisions[0].statement}{" "}
                        <span className="text-wb-ink-muted">({s.decisions[0].basis})</span>
                      </p>
                    )}
                    {s.status === "skipped" && s.note && (
                      <p className="mt-0.5 text-[12px] text-wb-unknown">{s.note}</p>
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[14px] font-semibold tabular-nums">{ms(s.durationMs)}</p>
                    <p className="text-[11px] tabular-nums text-wb-ink-muted">
                      at {ms(s.elapsedMs)}
                    </p>
                  </div>
                </li>
              );
            })}
            {running && current && (
              <li className="flex items-start gap-3 px-5 py-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center">
                  <AiThinking className="size-4 text-wb-ink-muted" />
                </span>
                <div>
                  <span className="text-[14px] text-wb-ink-muted">{current}…</span>
                  {/* A model step can sit here for over a minute on a free
                      tier — the workbench waits out the provider's own
                      stated rate-limit delay rather than failing early, and
                      without a reason on screen that looks identical to the
                      page having stopped responding. */}
                  <p className="mt-0.5 text-[11px] text-wb-ink-muted">
                    A model step can take a minute or more on a free-tier provider — a stated rate-limit delay is
                    waited out rather than failed early. Still running.
                  </p>
                </div>
              </li>
            )}
          </ol>
        </Panel>
      )}

      {/* --- Where the record now lives --------------------------------- */}
      {done && (
        <div className="mt-5 rounded-xl border border-wb-line bg-wb-surface px-5 py-4">
          {done.savedRunId != null ? (
            <>
              <p className="text-[15px] font-semibold">
                Recorded as run {done.savedRunId} — {start?.submissionRef}
              </p>
              <p className="mt-1 text-[13px] text-wb-ink-muted">
                Final state {done.state}. Everything above is now backtrackable: the process map,
                the cycle time, and the audit trail for the {done.modelCalls} model call(s).
              </p>
              <Link
                href={`/underwriting/runs/${done.savedRunId}`}
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-wb-accent px-4 py-2.5 text-sm font-semibold text-wb-accent-ink transition-colors hover:bg-wb-accent-hover"
              >
                Open the record
                <ChevronRight className="size-4" aria-hidden />
              </Link>
            </>
          ) : (
            <>
              <p className="text-[15px] font-semibold text-wb-warn">
                Finished, but not recorded
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-wb-ink-muted">
                The run completed and the turnaround above was measured, but no database is
                configured, so there is nothing to backtrack to tomorrow. The case id{" "}
                <span className="font-mono">{start?.submissionRef}</span> refers to nothing
                stored. Apply <code className="font-mono">supabase/bundle.sql</code> to keep
                transaction records.
              </p>
            </>
          )}
        </div>
      )}
      {/* The blueprint's five scenarios, one click each. What each should show
          is printed beside the button, so a run that shows something else is a
          failure the room can see rather than a surprise the presenter
          explains away.

          Each card also states two things a presenter needs before clicking:
          how hard the submission is, and what the run costs the model. They
          are separate because they are different questions — the ambiguous
          pack is the cheapest to run and one of the harder ones to underwrite
          — and because a free hosted tier is metered by the minute and by the
          day. A demo that dies at step nine is the failure this label exists
          to prevent. The figures are measured by `npm run verify:demo-cost`,
          not estimated. */}
      {/* Samples sit at the end: the page is for running a submission, and the
          run's own progress belongs directly under the upload that started it. */}
      <div className="mt-10 border-t border-wb-line pt-6">
        <h2 className="text-sm font-semibold">Sample submissions</h2>
        <p className="mt-0.5 text-xs text-wb-ink-muted">Invented packs for demonstration. Each run is marked as a sample and kept out of every statistic.</p>
      </div>
      <div className="mt-5 grid auto-rows-fr gap-2 sm:grid-cols-2 xl:grid-cols-5">
        {DEMO_SCENARIOS.map((sc) => {
          const shipped = shippedPacks?.has(sc.packRef) ?? true;
          return (
            <button
              key={sc.key}
              disabled={running || !shipped}
              title={shipped ? sc.expect : `${sc.packRef} is not shipped yet — this scenario cannot run.`}
              onClick={() =>
                void run(
                  JSON.stringify({ sample_pack: sc.packRef, include_late_arrival: sc.includeLateArrival }),
                  { "content-type": "application/json" }
                )
              }
              className={cn(
                "flex h-full flex-col rounded-lg border px-3.5 py-3 text-left transition-colors",
                shipped
                  ? "border-wb-line bg-wb-surface hover:bg-wb-canvas"
                  : "cursor-not-allowed border-dashed border-wb-line bg-wb-canvas opacity-70",
                "disabled:opacity-60"
              )}
            >
              {/* Fixed height on the title row so five cards line up whether
                  their title wraps or not. */}
              <span className="flex min-h-[2.75rem] items-center gap-2">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-wb-rail text-[11px] font-bold text-white">
                  {sc.key}
                </span>
                <span className="text-[13px] font-semibold leading-snug">{sc.title}</span>
              </span>
              <span className="mt-1.5 block text-[11px] leading-relaxed text-wb-ink-muted">
                {shipped ? sc.expect : `Pack ${sc.packRef} not shipped yet.`}
              </span>
              <span className="mt-2 flex flex-wrap items-center gap-1">
                <span
                  className={cn(
                    "rounded border px-1.5 py-0.5 text-[10px] font-semibold",
                    sc.complexity === "Low" && "border-wb-good bg-wb-good-surface text-wb-good",
                    sc.complexity === "Medium" && "border-wb-warn bg-wb-warn-surface text-wb-warn",
                    sc.complexity === "High" && "border-wb-line bg-wb-canvas text-wb-ink-muted"
                  )}
                >
                  {sc.complexity} complexity
                </span>
                {sc.quickDemo && (
                  <span className="inline-flex items-center gap-1 rounded border border-wb-accent bg-wb-accent-surface px-1.5 py-0.5 text-[10px] font-semibold text-wb-ink">
                    <Zap className="size-3" aria-hidden />
                    Quick demo
                  </span>
                )}
              </span>
              <span className="mt-1.5 block font-mono text-[10px] text-wb-ink-muted">
                {sc.packRef}
                {sc.includeLateArrival && " + late arrival"}
                {" · "}
                {sc.provedBy === "model" ? "needs a model" : "no model needed"}
                {" · "}
                {/* Rounded, and said to be approximate: every provider
                    tokenises differently and none of them publish the rule. */}
                {`~${Math.round(sc.cost.approxPromptTokens / 100) / 10}k tokens · ${sc.cost.modelCalls} model calls`}
              </span>
            </button>
          );
        })}
      </div>

      {checking && (
        <div className="fixed inset-x-0 bottom-6 z-40 mx-auto flex w-fit items-center gap-2 rounded-full bg-wb-hub px-4 py-2 text-sm text-wb-hub-ink shadow-lg">
          <AiThinking className="size-5" /> Checking the documents against the checklist…
        </div>
      )}
      {gate && (
        <MissingDocumentsGate
          gate={gate}
          onClose={() => setGate(null)}
          onContinue={() => {
            const g = gate;
            setGate(null);
            void runPipeline(g.body, g.headers);
          }}
        />
      )}
    </WorkbenchShell>
  );
}
