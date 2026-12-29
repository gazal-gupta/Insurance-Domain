"use client";

import { Check, Cpu, Code2, Minus, TriangleAlert } from "lucide-react";
import { AiThinking } from "@/components/workbench/ai-thinking";
import { cn } from "@/lib/utils";
import { STEP_CATALOGUE } from "@/lib/underwriting-workbench/stq/process-map";

/**
 * The pipeline as a board, filling as the run goes.
 *
 * The stream already carried every step's turnaround and what it decided, and
 * it rendered as a list, which hides the two things a room most wants to see:
 * how much of the work is code rather than a model, and that several of these
 * agents run at the same time. The saving from that parallelism is recorded on
 * every run and was visible nowhere.
 *
 * The board is built from the step catalogue, not from the events, so the
 * shape of the pipeline is on screen **before** the first event lands. A board
 * that grows as results arrive tells you what has happened; one that is drawn
 * up front and fills in tells you what is coming, which is what a viewer needs
 * to follow a run rather than read it afterwards.
 */

export interface BoardStep {
  stage: string;
  status: string;
  durationMs: number;
}

/**
 * Steps grouped into the waves they actually run in.
 *
 * Derived from `parallelWith` in the catalogue rather than hand-listed here, so
 * a step that gains or loses a partner in the pipeline moves on this board
 * without anybody remembering to update it.
 */
function waves(): { steps: typeof STEP_CATALOGUE }[] {
  const placed = new Set<string>();
  const out: { steps: typeof STEP_CATALOGUE }[] = [];
  for (const step of STEP_CATALOGUE) {
    if (placed.has(step.step)) continue;
    const group = [step, ...STEP_CATALOGUE.filter((s) => step.parallelWith.includes(s.step) && !placed.has(s.step))];
    for (const g of group) placed.add(g.step);
    out.push({ steps: group });
  }
  return out;
}

function Glyph({ state }: { state: "waiting" | "running" | "ok" | "degraded" | "skipped" }) {
  if (state === "running") return <AiThinking className="size-3.5 text-wb-info" />;
  if (state === "ok") return <Check className="size-3.5 text-wb-good" aria-hidden />;
  if (state === "degraded") return <TriangleAlert className="size-3.5 text-wb-warn" aria-hidden />;
  if (state === "skipped") return <Minus className="size-3.5 text-wb-unknown" aria-hidden />;
  return <span className="size-3.5 rounded-full border border-wb-line" aria-hidden />;
}

export function PipelineBoard({ steps, running }: { steps: BoardStep[]; running: boolean }) {
  const done = new Map(steps.map((s) => [s.stage, s]));

  // The step being worked on: the first in catalogue order that has not
  // reported, while the run is still going. Nothing is marked running once the
  // run has stopped — a spinner left behind on a finished run is a lie about
  // where the time went.
  const nextUnreported = running ? STEP_CATALOGUE.find((s) => !done.has(s.step))?.step : undefined;

  const groups = waves();
  const codeSteps = STEP_CATALOGUE.filter((s) => s.kind === "deterministic").length;

  return (
    <div className="rounded-xl border border-wb-line bg-wb-surface p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold">The pipeline</h2>
        <p className="text-xs text-wb-ink-muted">
          {done.size} of {STEP_CATALOGUE.length} steps reported · {codeSteps} of {STEP_CATALOGUE.length} are code
        </p>
      </div>

      {/* A grid that wraps rather than a row that scrolls: the last wave of a
          pipeline is the one that decides the outcome, and on a laptop a
          horizontal scroll is exactly where it goes to hide. */}
      {/* Flex rather than a fixed grid: the number of waves is whatever the
          catalogue says, and a column count hard-coded here would strand the
          last wave on its own row the moment a step is added. */}
      <div className="mt-4 flex flex-wrap items-start gap-3">
        {groups.map((group) => (
          <div key={group.steps[0].step} className="flex min-w-[150px] max-w-[260px] flex-1 flex-col">
            <div className="flex flex-col gap-2">
              {group.steps.map((cat) => {
                const event = done.get(cat.step);
                const state: "waiting" | "running" | "ok" | "degraded" | "skipped" = event
                  ? event.status === "skipped"
                    ? "skipped"
                    : event.status === "degraded"
                      ? "degraded"
                      : "ok"
                  : cat.step === nextUnreported
                    ? "running"
                    : "waiting";

                return (
                  <div
                    key={cat.step}
                    className={cn(
                      "flex flex-col rounded-lg border px-3 py-2.5 transition-colors",
                      state === "waiting" && "border-dashed border-wb-line bg-wb-canvas opacity-60",
                      state === "running" && "border-wb-info bg-wb-info-surface",
                      state === "ok" && "border-wb-line bg-wb-surface",
                      state === "degraded" && "border-wb-warn bg-wb-warn-surface",
                      state === "skipped" && "border-wb-line bg-wb-canvas"
                    )}
                  >
                    <div className="flex items-center gap-1.5">
                      <Glyph state={state} />
                      <span className="text-[11px] font-semibold leading-snug">{cat.label}</span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider",
                          cat.kind === "deterministic" ? "text-wb-good" : "text-wb-info"
                        )}
                      >
                        {cat.kind === "deterministic" ? (
                          <Code2 className="size-3" aria-hidden />
                        ) : (
                          <Cpu className="size-3" aria-hidden />
                        )}
                        {cat.kind === "deterministic" ? "Code" : cat.kind === "model" ? "Model" : "Mixed"}
                      </span>
                      <span className="text-[10px] tabular-nums text-wb-ink-muted">
                        {event ? `${Math.round(event.durationMs)}ms` : ""}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            {group.steps.length > 1 && (
              <p className="mt-1.5 text-[10px] uppercase tracking-wider text-wb-ink-muted">
                {group.steps.length} run at the same time
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
