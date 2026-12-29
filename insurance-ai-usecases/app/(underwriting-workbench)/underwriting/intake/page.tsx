"use client";

import { useEffect, useRef, useState } from "react";
import { AiThinking } from "@/components/workbench/ai-thinking";
import Link from "next/link";
import {
  FileStack,
  Upload,
  AlertTriangle,
  ArrowRight,
  ChevronRight,
  Table2,
  FileText,
  ShieldAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import { IntakeChecklistPanel, ChecklistView } from "@/components/workbench/intake-checklist-panel";

interface LineMeta {
  id: string;
  label: string;
  shortLabel: string;
  accentColor: string;
}

interface ClassifiedDocument {
  fileName: string;
  kind: string;
  confidence: number;
  reasons: string[];
  tabular: boolean;
}

interface IntakeResult {
  intake_id: number | null;
  saveWarning?: string | null;
  documents: ClassifiedDocument[];
  lossRuns: {
    fileName: string;
    summary: Record<string, number | null | unknown>;
    columnMapping: Record<string, string>;
    warnings: string[];
  }[];
  schedules: {
    fileName: string;
    summary: Record<string, number | null | unknown>;
    columnMapping: Record<string, string>;
    warnings: string[];
  }[];
  acordForms: { fileName: string; formVariant: string | null; fields: Record<string, string>; emptyFields: string[]; warnings: string[] }[];
  needsReview: ClassifiedDocument[];
  checklist: ChecklistView;
  narrativeText: string;
  rejected: { fileName: string; reason: string }[];
}

const KIND_LABEL: Record<string, string> = {
  loss_run: "Loss run",
  sov_schedule: "Schedule of values",
  acord_form: "ACORD form",
  survey_report: "Survey report",
  financial_statement: "Financial statement",
  narrative: "Narrative / correspondence",
  unknown: "Unrecognised",
};

const KIND_STYLE: Record<string, string> = {
  loss_run: "border-wb-warn bg-wb-warn-surface text-wb-warn",
  sov_schedule: "border-wb-info bg-wb-info-surface text-wb-info",
  acord_form: "border-wb-info bg-wb-info-surface text-wb-info",
  survey_report: "border-wb-good bg-wb-good-surface text-wb-good",
  financial_statement: "border-wb-line bg-wb-canvas text-wb-ink-muted",
  narrative: "border-wb-line bg-wb-canvas text-wb-ink-muted",
  unknown: "border-wb-alert bg-wb-alert-surface text-wb-alert",
};

const money = (n: unknown) =>
  typeof n === "number" ? n.toLocaleString("en-GB", { maximumFractionDigits: 0 }) : "—";

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border bg-wb-surface p-3">
      <p className="text-[11px] uppercase tracking-wide text-wb-ink-muted">{label}</p>
      <p className="text-xl font-bold tabular-nums">{value}</p>
      {hint && <p className="text-[11px] text-wb-ink-muted">{hint}</p>}
    </div>
  );
}

function DocumentRow({ doc }: { doc: ClassifiedDocument }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="rounded-md border bg-wb-surface p-2.5">
      <div className="flex flex-wrap items-center gap-2">
        {doc.tabular ? (
          <Table2 className="size-3.5 shrink-0 text-wb-ink-muted" aria-hidden />
        ) : (
          <FileText className="size-3.5 shrink-0 text-wb-ink-muted" aria-hidden />
        )}
        <span className="min-w-0 flex-1 truncate text-sm font-medium" title={doc.fileName}>
          {doc.fileName}
        </span>
        <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold", KIND_STYLE[doc.kind])}>
          {KIND_LABEL[doc.kind] ?? doc.kind}
        </span>
        <span className="text-[11px] tabular-nums text-wb-ink-muted">{doc.confidence}%</span>
      </div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-wb-ink-muted hover:text-wb-ink"
      >
        <ChevronRight className={cn("size-3 transition-transform", open && "rotate-90")} aria-hidden />
        Why it was classified this way
      </button>
      {open && (
        <ul className="mt-1 space-y-0.5 rounded-md border bg-wb-canvas p-2 text-[11px] text-wb-ink-muted">
          {doc.reasons.map((r, i) => (
            <li key={i}>· {r}</li>
          ))}
        </ul>
      )}
    </li>
  );
}

export default function IntakePage() {
  const [lines, setLines] = useState<LineMeta[]>([]);
  const [lineId, setLineId] = useState("property");
  const [files, setFiles] = useState<File[]>([]);
  const [result, setResult] = useState<IntakeResult | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/underwriting-workbench/lines")
      .then((r) => r.json())
      .then((d) => setLines(d.lines ?? []))
      .catch(() => setLines([]));
  }, []);

  async function run() {
    if (files.length === 0) return;
    setRunning(true);
    setError(null);
    setResult(null);
    try {
      const form = new FormData();
      form.set("line", lineId);
      for (const f of files) form.append("files", f);
      const res = await fetch("/api/underwriting-workbench/ingest", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
      setResult(json);
    } catch (e) {
      setError(String(e));
    } finally {
      setRunning(false);
    }
  }

  const loss = result?.lossRuns ?? [];
  const sched = result?.schedules ?? [];

  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Operations", "Document intake"]}
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="intake"
      workspace={{ name: "Underwriting", scope: "Commercial Property · Cyber" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="mx-auto max-w-5xl">
        <div className="mb-4">
          <h1 className="flex items-center gap-2 text-[26px] font-semibold tracking-tight">
            <FileStack className="size-5 text-wb-accent" aria-hidden />
            Document intake
          </h1>
          <p className="text-sm text-wb-ink-muted">
            Upload the broker&apos;s attachment bundle. Each file is classified, then routed to the parser that
            understands it — loss runs and schedules of values become structured records with every total computed
            in code, not read by a model. Nothing here makes a model call, so the same bundle always produces the
            same figures.
          </p>
        </div>

        <div className="mb-4 flex flex-wrap gap-1.5">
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

        <section className="rounded-xl border-2 border-dashed p-4">
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".pdf,.docx,.txt,.xlsx,.xlsm,.xls,.csv,.zip,.eml"
            className="hidden"
            onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium">
                {files.length === 0 ? "No files selected" : `${files.length} file(s) selected`}
              </p>
              <p className="text-xs text-wb-ink-muted">
                PDF, DOCX, TXT, XLSX or CSV, or a whole pack as a ZIP or .eml — ACORD forms, loss runs, schedules, surveys, correspondence.
              </p>
              {files.length > 0 && (
                <ul className="mt-1.5 space-y-0.5 text-[11px] text-wb-ink-muted">
                  {files.map((f) => (
                    <li key={f.name} className="truncate">
                      · {f.name} ({(f.size / 1024).toFixed(0)}KB)
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => inputRef.current?.click()} disabled={running}>
                <Upload className="size-4" aria-hidden />
                Choose files
              </Button>
              <Button size="sm" onClick={run} disabled={running || files.length === 0}>
                {running ? <AiThinking className="size-4" /> : <FileStack className="size-4" aria-hidden />}
                {running ? "Parsing…" : "Parse submission"}
              </Button>
            </div>
          </div>
        </section>

        {error && (
          <p className="mt-4 rounded-xl border border-wb-alert bg-wb-alert-surface p-3 text-sm text-wb-alert">
            {error}
          </p>
        )}

        {result && (
          <div className="mt-6 space-y-4">
            {result.saveWarning && (
              <p className="rounded-xl border border-wb-warn bg-wb-warn-surface p-3 text-xs text-wb-warn">{result.saveWarning}</p>
            )}

            {result.rejected.length > 0 && (
              <p className="flex items-start gap-1.5 rounded-xl border border-wb-warn bg-wb-warn-surface p-3 text-xs text-wb-warn">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                <span>
                  {result.rejected.length} file(s) were not processed:{" "}
                  {result.rejected.map((r) => `${r.fileName} (${r.reason})`).join("; ")}
                </span>
              </p>
            )}

            {result.needsReview.length > 0 && (
              <p className="flex items-start gap-1.5 rounded-xl border border-wb-warn bg-wb-warn-surface p-3 text-xs text-wb-warn">
                <ShieldAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                <span>
                  <span className="font-semibold">
                    {result.needsReview.length} document(s) need your confirmation.
                  </span>{" "}
                  The classifier was not confident enough to route them automatically:{" "}
                  {result.needsReview.map((d) => d.fileName).join(", ")}. They have still been read as text, so
                  nothing is lost — but their figures were not parsed as a table.
                </span>
              </p>
            )}

            <IntakeChecklistPanel
              checklist={result.checklist}
              lineId={lineId}
              documentKinds={result.documents.map((d) => d.kind)}
              documents={result.documents.map((d) => ({ fileName: d.fileName, kind: d.kind }))}
            />

            <section>
              <h2 className="mb-2 text-sm font-semibold">Documents received</h2>
              <ul className="space-y-1.5">
                {result.documents.map((d) => (
                  <DocumentRow key={d.fileName} doc={d} />
                ))}
              </ul>
            </section>

            {loss.length > 0 && (
              <section className="rounded-xl border-2 border-wb-warn bg-wb-surface p-4">
                <h2 className="mb-1 text-sm font-semibold">Loss history — parsed from the spreadsheet</h2>
                <p className="mb-3 text-xs text-wb-ink-muted">
                  Every figure below was read from a cell and totalled in code. Totals rows were excluded.
                </p>
                {loss.map((lr) => (
                  <div key={lr.fileName} className="mb-3 last:mb-0">
                    <p className="mb-2 font-mono text-[11px] text-wb-ink-muted">{lr.fileName}</p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <Stat label="Claims" value={String(lr.summary.claimCount ?? "—")} hint={`${lr.summary.openCount ?? 0} open`} />
                      <Stat label="Total incurred" value={money(lr.summary.totalIncurred)} />
                      <Stat label="Largest loss" value={money((lr.summary.largestLoss as { amount?: number } | null)?.amount)} />
                      <Stat label="Claims / year" value={String(lr.summary.frequencyPerYear ?? "—")} />
                    </div>
                    {lr.warnings.length > 0 && (
                      <ul className="mt-2 space-y-0.5 text-[11px] text-wb-warn">
                        {lr.warnings.map((w, i) => (
                          <li key={i}>· {w}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </section>
            )}

            {sched.length > 0 && (
              <section className="rounded-xl border-2 border-wb-info bg-wb-surface p-4">
                <h2 className="mb-1 text-sm font-semibold">Exposure — parsed from the schedule</h2>
                <p className="mb-3 text-xs text-wb-ink-muted">
                  Concentration is the question a schedule exists to answer, so it is computed rather than left to
                  be eyeballed.
                </p>
                {sched.map((s) => (
                  <div key={s.fileName} className="mb-3 last:mb-0">
                    <p className="mb-2 font-mono text-[11px] text-wb-ink-muted">{s.fileName}</p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <Stat label="Locations" value={String(s.summary.locationCount ?? "—")} />
                      <Stat label="Total TIV" value={money(s.summary.totalTiv)} />
                      <Stat label="Largest location" value={money((s.summary.largestLocation as { tiv?: number } | null)?.tiv)} />
                      <Stat
                        label="Top-5 concentration"
                        value={s.summary.topFiveConcentrationPct != null ? `${s.summary.topFiveConcentrationPct}%` : "—"}
                      />
                    </div>
                    {s.warnings.length > 0 && (
                      <ul className="mt-2 space-y-0.5 text-[11px] text-wb-warn">
                        {s.warnings.map((w, i) => (
                          <li key={i}>· {w}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </section>
            )}

            {result.acordForms.length > 0 && (
              <section className="rounded-xl border-2 border-wb-info bg-wb-surface p-4">
                <h2 className="mb-1 text-sm font-semibold">ACORD form fields</h2>
                <p className="mb-3 text-xs text-wb-ink-muted">
                  Read from the form&apos;s own labels, so a field is either found or reported missing — never
                  inferred.
                </p>
                {result.acordForms.map((a) => (
                  <div key={a.fileName}>
                    <p className="mb-2 font-mono text-[11px] text-wb-ink-muted">
                      {a.fileName} · ACORD {a.formVariant ?? "unknown variant"} · {Object.keys(a.fields).length} field(s)
                      read, {a.emptyFields.length} blank
                    </p>
                    <dl className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {Object.entries(a.fields).map(([k, v]) => (
                        <div key={k} className="rounded-md border bg-wb-canvas p-2">
                          <dt className="text-[10px] uppercase tracking-wide text-wb-ink-muted">
                            {k.replace(/_/g, " ")}
                          </dt>
                          <dd className="truncate text-xs font-medium" title={v}>
                            {v}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    {a.warnings.length > 0 && (
                      <ul className="mt-2 space-y-0.5 text-[11px] text-wb-warn">
                        {a.warnings.map((w, i) => (
                          <li key={i}>· {w}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </section>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-wb-accent bg-wb-accent-surface p-3">
              <p className="text-xs text-wb-ink-muted">
                Carry this parsed intake into a submission — the risk scorer will be given the totals as
                established facts rather than asked to read them out of prose.
              </p>
              {result.intake_id == null ? (
                <Button size="sm" disabled>
                  Not saved, so it cannot be carried forward
                </Button>
              ) : result.checklist.available && !result.checklist.criticalComplete ? (
                <Button size="sm" disabled>
                  Waiting on required documents
                </Button>
              ) : (
                <Button asChild size="sm">
                  <Link href={`/underwriting?intake=${result.intake_id}&line=${lineId}`}>
                    Use in submission
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </WorkbenchShell>
  );
}
