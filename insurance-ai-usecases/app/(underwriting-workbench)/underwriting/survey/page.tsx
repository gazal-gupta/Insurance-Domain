"use client";

import { useEffect, useRef, useState } from "react";
import { AiThinking } from "@/components/workbench/ai-thinking";
import Link from "next/link";
import { motion } from "framer-motion";
import { Upload, FileSearch, ShieldAlert, ScanLine, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import { useRequestSignal, isAbortError } from "@/components/underwriting-workbench/use-request-signal";
import { StepTracker, StepState } from "@/components/underwriting-workbench/panels/step-tracker";
import { SurveyFindings, SurveyFinding } from "@/components/underwriting-workbench/panels/survey-findings";

interface SurveyCategory {
  id: string;
  label: string;
  guidance: string;
}

interface Analysis {
  analysis_id: number;
  provider: string;
  fileName: string;
  documentHash: string;
  pageCount: number;
  chunkCount: number;
  scanned: boolean;
  findings: SurveyFinding[];
  blockedCount: number;
  unsupportedCount?: number;
  weakCount?: number;
  supportCheckSkipped?: boolean;
  categoriesWithNoContent: string[];
  totalTokens: number;
  processingTimeMs: number;
}

export default function SurveyAnalyserPage() {
  const [categories, setCategories] = useState<SurveyCategory[]>([]);
  const [steps, setSteps] = useState<StepState[]>([]);
  const [running, setRunning] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const nextSignal = useRequestSignal();
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/underwriting-workbench/survey-categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories ?? []))
      .catch(() => setCategories([]));
  }, []);

  // Stages are dynamic (a scanned survey adds one per transcribed page), so
  // the tracker list is built as events arrive rather than pre-seeded.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- stream events discriminated on `type`
  function applyEvent(event: any) {
    if (event.type === "stage_start" || event.type === "stage_complete" || event.type === "stage_error") {
      setSteps((prev) => {
        const status =
          event.type === "stage_start" ? "running" : event.type === "stage_complete" ? "done" : "error";
        const existing = prev.find((s) => s.agent === event.stage);
        if (existing) {
          return prev.map((s) =>
            s.agent === event.stage ? { ...s, status, message: event.message, label: event.label ?? s.label } : s
          );
        }
        return [...prev, { agent: event.stage, label: event.label ?? event.stage, status, message: event.message }];
      });
      if (event.type === "stage_error") setError(event.message);
    }
    if (event.type === "complete") {
      setAnalysis(event.data);
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    }
    if (event.type === "error") setError(event.message);
  }

  async function analyse(file: File) {
    const signal = nextSignal();
    setRunning(true);
    setError(null);
    setAnalysis(null);
    setSteps([]);
    setFileName(file.name);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("line", "property");

      const res = await fetch("/api/underwriting-workbench/analyse-survey", { method: "POST", body: form, signal });
      if (!res.ok || !res.body) {
        const msg = await res.text();
        throw new Error(msg || `HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) if (line.trim()) applyEvent(JSON.parse(line));
      }
      if (buffer.trim()) applyEvent(JSON.parse(buffer));
    } catch (e) {
      if (!isAbortError(e)) setError(String(e));
    } finally {
      setRunning(false);
    }
  }

  const deficiencies = analysis?.findings.filter((f) => f.severity === "deficiency").length ?? 0;

  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Operations", "Survey analyser"]}
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="survey"
      workspace={{ name: "Underwriting", scope: "Commercial Property · Cyber" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-6">
          <h1 className="flex items-center gap-2 text-[26px] font-semibold tracking-tight">
            <FileSearch className="size-5 text-wb-accent" aria-hidden />
            Survey analyser
          </h1>
          <p className="text-sm text-wb-ink-muted">
            Commercial Property — reads an unstructured surveyor report and extracts construction, occupancy,
            fire, security, CAT exposure, and deficiencies. Every finding is cited to a page and section, and
            findings that cannot be evidenced from the document are withheld.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[400px,1fr]">
          <div className="space-y-4">
            <section className="rounded-xl border bg-wb-surface p-4">
              <h2 className="mb-2 text-sm font-semibold">Upload survey report</h2>
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f && !running) analyse(f);
                }}
                onClick={() => !running && fileInput.current?.click()}
                className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border border-dashed p-6 text-center text-xs text-wb-ink-muted hover:bg-wb-canvas"
              >
                {running ? (
                  <>
                    <AiThinking className="size-5" />
                    Analysing {fileName}…
                  </>
                ) : (
                  <>
                    <Upload className="size-5" aria-hidden />
                    Drop a survey report PDF here, or click to browse
                    <span className="text-[11px]">Digital or scanned · up to 25MB</span>
                  </>
                )}
                <input
                  ref={fileInput}
                  type="file"
                  accept=".pdf,application/pdf"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) analyse(f);
                    e.target.value = "";
                  }}
                />
              </div>

              {error && (
                <p className="mt-2 rounded-md border border-wb-alert bg-wb-alert-surface p-2 text-xs text-wb-alert">
                  {error}
                </p>
              )}
            </section>

            {steps.length > 0 && <StepTracker steps={steps} />}
          </div>

          <div ref={resultsRef}>
            {!analysis && !running && (
              <div className="flex h-64 items-center justify-center rounded-xl border border-dashed text-center text-sm text-wb-ink-muted">
                Upload a survey report to see the extracted risk summary here.
              </div>
            )}

            {analysis && (
              <div className="space-y-4">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="rounded-xl border bg-wb-surface p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{analysis.fileName}</p>
                      <p className="text-xs text-wb-ink-muted">
                        {analysis.pageCount} page{analysis.pageCount === 1 ? "" : "s"} ·{" "}
                        {analysis.chunkCount} section{analysis.chunkCount === 1 ? "" : "s"} ·{" "}
                        {(analysis.processingTimeMs / 1000).toFixed(1)}s ·{" "}
                        {analysis.totalTokens.toLocaleString()} tokens · {analysis.provider}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {analysis.scanned && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-wb-warn bg-wb-warn-surface px-2.5 py-0.5 text-xs font-semibold text-wb-warn">
                          <ScanLine className="size-3.5" aria-hidden />
                          Scanned — read by vision model
                        </span>
                      )}
                      <span className="rounded-full border border-wb-alert bg-wb-alert-surface px-2.5 py-0.5 text-xs font-semibold text-wb-alert">
                        {deficiencies} deficienc{deficiencies === 1 ? "y" : "ies"}
                      </span>
                      <span className="rounded-full border px-2.5 py-0.5 text-xs font-semibold">
                        {analysis.findings.length} evidenced finding{analysis.findings.length === 1 ? "" : "s"}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 font-mono text-[10px] text-wb-ink-muted">
                    SHA-256 {analysis.documentHash.slice(0, 32)}…
                  </p>

                  {analysis.findings.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-wb-accent bg-wb-accent-surface p-2.5">
                      <p className="text-xs text-wb-ink-muted">
                        Carry these {analysis.findings.length} verified finding
                        {analysis.findings.length === 1 ? "" : "s"} into a submission — the risk scorer will weigh them
                        as first-hand survey evidence.
                      </p>
                      <Button asChild size="sm">
                        <Link href={`/underwriting?survey=${analysis.analysis_id}&line=property`}>
                          Use in submission
                          <ArrowRight className="size-4" aria-hidden />
                        </Link>
                      </Button>
                    </div>
                  )}

                  {analysis.blockedCount > 0 && (
                    <p className="mt-2 flex items-start gap-1.5 rounded-md border border-wb-warn bg-wb-warn-surface p-2 text-xs text-wb-warn">
                      <ShieldAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                      <span>
                        <strong>{analysis.blockedCount}</strong> proposed finding
                        {analysis.blockedCount === 1 ? " was" : "s were"} withheld — the supporting text could not be
                        located in the survey. Unevidenced findings are never shown.
                      </span>
                    </p>
                  )}

                  {/* A different failure from a fabricated quote: the text was
                      real, but it did not say what the finding claimed. */}
                  {(analysis.unsupportedCount ?? 0) > 0 && (
                    <p className="mt-2 flex items-start gap-1.5 rounded-md border border-wb-warn bg-wb-warn-surface p-2 text-xs text-wb-warn">
                      <ShieldAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                      <span>
                        <strong>{analysis.unsupportedCount}</strong> further finding
                        {analysis.unsupportedCount === 1 ? " was" : "s were"} dropped — the quoted text was genuine but
                        did not state the claim made from it. Each was re-checked against its quote alone, with no
                        surrounding context to infer from.
                      </span>
                    </p>
                  )}

                  {(analysis.weakCount ?? 0) > 0 && (
                    <p className="mt-2 flex items-start gap-1.5 rounded-md border border-wb-warn bg-wb-warn-surface p-2 text-xs text-wb-warn">
                      <ShieldAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                      <span>
                        <strong>{analysis.weakCount}</strong> finding
                        {analysis.weakCount === 1 ? " is" : "s are"} shown but flagged: the quote supports part of the
                        claim only. The specific concern is listed on each one.
                      </span>
                    </p>
                  )}

                  {analysis.supportCheckSkipped && (
                    <p className="mt-2 flex items-start gap-1.5 rounded-md border border-wb-alert bg-wb-alert-surface p-2 text-xs text-wb-alert">
                      <ShieldAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                      <span>
                        The independent support check could not run for part of this document, so some findings were
                        kept without being re-checked. Quotes are still verified against the source; the claims made
                        from them are not.
                      </span>
                    </p>
                  )}
                </motion.div>

                <SurveyFindings
                  findings={analysis.findings}
                  categories={categories}
                  categoriesWithNoContent={analysis.categoriesWithNoContent}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </WorkbenchShell>
  );
}
