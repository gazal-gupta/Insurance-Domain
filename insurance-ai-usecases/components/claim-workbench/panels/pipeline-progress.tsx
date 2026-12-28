"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2, Circle, MinusCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PipelineStep {
  key: string;
  label: string;
  skipped?: boolean;
}

export function pipelineSteps(hasPhotos: boolean): PipelineStep[] {
  return [
    { key: "agent1_extraction", label: "1 · FNOL Extraction" },
    { key: "agent1b_vision", label: "1b · Damage Vision", skipped: !hasPhotos },
    { key: "agent2_coverage", label: "2 · Coverage Review" },
    { key: "agent3_severity", label: "3 · Severity Triage" },
    { key: "agent4_fraud", label: "4 · Fraud Signals" },
    { key: "agent7_stp", label: "7 · STP Decision (rules)" },
    { key: "agent5_subrogation", label: "5 · Subrogation" },
    { key: "agent6_reserve", label: "6 · Reserve Adequacy" },
    { key: "agent8_routing", label: "8 · Handler Routing" },
    { key: "agent9_communication", label: "9 · Customer Letter" },
  ];
}

// Step-by-step animation shown while the pipeline request is in flight.
// The API is one call, so progress is advanced on estimated per-agent timing
// and snaps to complete when the response lands.
export function PipelineProgress({
  steps,
  running,
  done,
}: {
  steps: PipelineStep[];
  running: boolean;
  done: boolean;
}) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!running) {
      setElapsed(0);
      return;
    }
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  const active = steps.filter((s) => !s.skipped);
  // ~12s per agent estimate; hold on the last step until the response lands.
  const currentIdx = done
    ? active.length
    : Math.min(Math.floor(elapsed / 12), active.length - 1);

  let activeSeen = 0;
  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="mb-3 text-sm font-semibold">
        {done ? "Pipeline complete" : "Running triage pipeline…"}
      </p>
      <ol className="space-y-1.5">
        {steps.map((step) => {
          if (step.skipped) {
            return (
              <li
                key={step.key}
                className="flex items-center gap-2 text-sm text-muted-foreground/60"
              >
                <MinusCircle className="size-4" aria-hidden />
                <span className="line-through">{step.label}</span>
                <span className="text-xs">(no photos)</span>
              </li>
            );
          }
          const idx = activeSeen++;
          const state =
            idx < currentIdx ? "done" : idx === currentIdx && !done ? "running" : done ? "done" : "pending";
          return (
            <motion.li
              key={step.key}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={cn(
                "flex items-center gap-2 text-sm",
                state === "pending" && "text-muted-foreground/70",
                state === "running" && "font-medium"
              )}
            >
              {state === "done" && (
                <CheckCircle2 className="size-4 text-emerald-500" aria-hidden />
              )}
              {state === "running" && (
                <Loader2 className="size-4 animate-spin text-primary" aria-hidden />
              )}
              {state === "pending" && (
                <Circle className="size-4 text-muted-foreground/40" aria-hidden />
              )}
              {step.label}
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
