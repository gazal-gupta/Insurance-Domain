"use client";

import { Cpu, Code2, CheckCircle2, MinusCircle, AlertTriangle, XCircle, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Panel } from "@/components/workbench/primitives";
import type { RunNarrative } from "@/lib/underwriting-workbench/stq/run-narrative";

/**
 * The thirty-second read: what the agents did, and what to do about it.
 *
 * Every other view of a run assumes the reader already knows the system. This
 * one assumes they have just walked in. It leads with the position, says what
 * each agent concluded in one line, then ends on the only thing that is
 * actually being asked of the reader — the next action.
 *
 * The limits sit **below the next action, not hidden behind it**. A summary
 * that is easier to read than the caveats is a summary that will be read
 * without them.
 */

function StatusGlyph({ status }: { status: string }) {
  const c = "size-3.5 shrink-0";
  if (status === "ok") return <CheckCircle2 className={cn(c, "text-wb-good")} aria-hidden />;
  if (status === "failed") return <XCircle className={cn(c, "text-wb-alert")} aria-hidden />;
  if (status === "skipped") return <MinusCircle className={cn(c, "text-wb-unknown")} aria-hidden />;
  return <AlertTriangle className={cn(c, "text-wb-warn")} aria-hidden />;
}

export function AgentOverview({
  narrative,
  showLimits = true,
}: {
  narrative: RunNarrative;
  /**
   * False where the page already carries the limits above the fold — the run
   * record shows the steps that did not run and the "what is not real here"
   * panel before the tabs, so repeating them here would be the third copy on
   * one screen. Three copies of a caveat is how a caveat stops being read.
   */
  showLimits?: boolean;
}) {
  const t = narrative.tally;

  return (
    <Panel
      title="In plain English"
      subtitle="What the agents did on this submission, and where it leaves you"
    >
      <div className="px-5 py-4">
        <p className="text-[17px] font-semibold leading-snug">{narrative.headline}</p>

        <p className="mt-2 text-[13px] leading-relaxed text-wb-ink-muted">
          {t.agentsRun} step{t.agentsRun === 1 ? "" : "s"} ran across {t.documentsRead} document
          {t.documentsRead === 1 ? "" : "s"} — <strong className="font-semibold text-wb-good">{t.decidedInCode} decided in code</strong>,{" "}
          {t.decidedByModel} by a model
          {t.agentsSkipped > 0 && `, ${t.agentsSkipped} skipped`}. {t.findingsRaised} finding
          {t.findingsRaised === 1 ? "" : "s"} raised against the pack.
        </p>

        {/* --- What each agent concluded ------------------------------- */}
        <ol className="mt-4 space-y-2.5 border-t border-wb-line pt-4">
          {narrative.agents.map((a) => (
            <li key={a.seq} className="flex items-start gap-2.5">
              <span className="mt-0.5 w-4 shrink-0 text-right text-[11px] font-semibold tabular-nums text-wb-ink-muted">
                {a.seq}
              </span>
              <StatusGlyph status={a.status} />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-[13px] font-semibold">{a.actor}</span>
                  <span
                    title={
                      a.kind === "deterministic"
                        ? "Decided in code, so it is reproducible and could not have been made up."
                        : "A model ran here — its output is drafted for a human or scored with reasons."
                    }
                    className={cn(
                      "inline-flex items-center gap-1 rounded px-1 py-0.5 text-[9px] font-semibold uppercase tracking-wider",
                      a.kind === "deterministic"
                        ? "bg-wb-good-surface text-wb-good"
                        : "bg-wb-info-surface text-wb-info"
                    )}
                  >
                    {a.kind === "deterministic" ? (
                      <Code2 className="size-2.5" aria-hidden />
                    ) : (
                      <Cpu className="size-2.5" aria-hidden />
                    )}
                    {a.kind === "deterministic" ? "Code" : "Model"}
                  </span>
                  <span className="ml-auto shrink-0 text-[11px] tabular-nums text-wb-ink-muted">
                    {a.durationMs}ms
                  </span>
                </p>
                <p
                  className={cn(
                    "mt-0.5 text-[13px] leading-relaxed",
                    a.found ? "text-wb-ink" : "text-wb-unknown"
                  )}
                >
                  {a.found ?? a.basis ?? "Did not run."}
                </p>
                {a.found && a.basis && (
                  <p
                    title={a.basis}
                    className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-wb-ink-muted"
                  >
                    {a.basis}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>

        {/* --- What is stopping it ------------------------------------- */}
        {narrative.blockers.length > 0 && (
          <div className="mt-4 rounded-lg border border-wb-alert bg-wb-alert-surface px-4 py-3">
            <p className="text-[13px] font-semibold text-wb-alert">
              {narrative.blockers.length} thing{narrative.blockers.length === 1 ? "" : "s"} stopping
              a quote
            </p>
            <ul className="mt-1.5 space-y-1.5">
              {narrative.blockers.map((b) => (
                <li key={b} className="flex gap-2 text-xs leading-relaxed text-wb-alert">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-wb-alert" aria-hidden />
                  {b}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* --- What to do now ------------------------------------------ */}
        <div className="mt-4 flex gap-2.5 rounded-lg border border-wb-accent bg-wb-accent-surface px-4 py-3">
          <ArrowRight className="mt-0.5 size-4 shrink-0 text-wb-accent" aria-hidden />
          <p className="text-[13px] leading-relaxed">
            <span className="font-semibold">Next: </span>
            {narrative.nextAction}
          </p>
        </div>

        {/* Below the next action, deliberately. A summary that is easier to
            read than its caveats is one that gets read without them. */}
        {showLimits && narrative.limits.length > 0 && (
          <div className="mt-4 border-t border-wb-line pt-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-wb-ink-muted">
              What this does not establish
            </p>
            <ul className="mt-1.5 space-y-1">
              {narrative.limits.map((l) => (
                <li key={l} className="flex gap-2 text-[12px] leading-relaxed text-wb-ink-muted">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-wb-unknown" aria-hidden />
                  {l}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Panel>
  );
}
