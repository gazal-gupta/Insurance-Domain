"use client";

import { motion } from "framer-motion";
import { Play, Loader2, RotateCcw, ClipboardCheck, AlertTriangle, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface PreAnalysisSummary {
  applicantName: string | null;
  region: string | null;
  riskType: string | null;
  riskValue: string | null;
  employeeCount: number | null;
  priorLossCount: number;
  unremediatedLossCount: number;
  riskFactorsAbsentCount: number;
  missingInfoCount: number;
  extractionConfidence: number;
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="truncate text-sm font-medium" title={value}>
        {value}
      </p>
    </div>
  );
}

/**
 * Prior submissions from the same applicant, found by a deterministic lookup
 * against our own book. Optional so an older cached pre-analysis still renders.
 */
export interface InternalHistorySummary {
  priorCount: number;
  priorDeclineCount: number;
  notes: string[];
}

/**
 * Review gate between submitting details and running the agents. The
 * underwriter confirms what was understood from the submission — and what the
 * book already knows about the applicant — before authorising the rest of the
 * pipeline, which is both the slow part and the part that writes a record.
 */
export function PreAnalysisCard({
  summary,
  history,
  lineLabel,
  running,
  onRun,
  onDiscard,
}: {
  summary: PreAnalysisSummary;
  history?: InternalHistorySummary | null;
  lineLabel: string;
  running: boolean;
  onRun: () => void;
  onDiscard: () => void;
}) {
  const lowConfidence = summary.extractionConfidence < 70;

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border-2 border-[#0891B2]/40 bg-card p-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <ClipboardCheck className="size-4 text-[#0891B2]" aria-hidden />
          Pre-analysis — review before running agents
        </h2>
        <span className="text-xs text-muted-foreground">
          confidence {summary.extractionConfidence}/100
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Cell label="Applicant" value={summary.applicantName ?? "Not stated"} />
        <Cell label="Region" value={summary.region ?? "Not stated"} />
        <Cell label="Risk type" value={summary.riskType ?? lineLabel} />
        <Cell label="Risk value" value={summary.riskValue ?? "Not stated"} />
        <Cell label="Employees" value={summary.employeeCount != null ? String(summary.employeeCount) : "Not stated"} />
        <Cell
          label="Prior losses"
          value={
            summary.priorLossCount === 0
              ? "None disclosed"
              : `${summary.priorLossCount}${summary.unremediatedLossCount > 0 ? ` (${summary.unremediatedLossCount} unremediated)` : ""}`
          }
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
        <span className="rounded-full border px-2 py-0.5">
          {summary.riskFactorsAbsentCount} risk factor{summary.riskFactorsAbsentCount === 1 ? "" : "s"} absent
        </span>
        <span className="rounded-full border px-2 py-0.5">
          {summary.missingInfoCount} info gap{summary.missingInfoCount === 1 ? "" : "s"}
        </span>
      </div>

      {lowConfidence && (
        <p className="mt-3 flex items-start gap-1.5 rounded-md border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          Extraction confidence is low — check the submission text is complete before running the agents, or the
          scoring will inherit these gaps.
        </p>
      )}

      {/* Internal enrichment. Shown before the underwriter authorises the run,
          because "we declined this applicant twice already" changes whether
          the rest of the pipeline is worth paying for. */}
      {history && history.priorCount > 0 && (
        <div
          className={cn(
            "mt-3 rounded-md border p-2.5 text-xs",
            history.priorDeclineCount > 0
              ? "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300"
              : "border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300"
          )}
        >
          <p className="flex items-center gap-1.5 font-semibold">
            <History className="size-3.5 shrink-0" aria-hidden />
            Known applicant — {history.priorCount} prior submission
            {history.priorCount === 1 ? "" : "s"} in this book
            {history.priorDeclineCount > 0 && `, ${history.priorDeclineCount} declined`}
          </p>
          <ul className="mt-1 space-y-0.5 pl-5">
            {history.notes.map((n, i) => (
              <li key={i} className="list-disc">
                {n}
              </li>
            ))}
          </ul>
          <p className="mt-1.5 text-[11px] opacity-80">
            Found by exact matching on the normalised applicant name — a lookup against our own records, not an
            inference.
          </p>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={onRun} disabled={running} className="flex-1">
          {running ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Play className="size-4" aria-hidden />}
          {running ? "Running agents…" : "Run agents"}
        </Button>
        <Button variant="outline" onClick={onDiscard} disabled={running}>
          <RotateCcw className="size-4" aria-hidden />
          Edit submission
        </Button>
      </div>
    </motion.section>
  );
}
