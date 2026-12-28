"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Loader2, Circle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepState {
  agent: string;
  label: string;
  status: "pending" | "running" | "done" | "error";
  message: string;
}

// Live, descriptive backend progress — each line reflects a real event
// streamed from the API as that agent actually starts/finishes (see
// app/api/underwriting-workbench/process-submission/route.ts), not an
// estimated timer.
export function StepTracker({ steps }: { steps: StepState[] }) {
  const doneCount = steps.filter((s) => s.status === "done").length;
  const allDone = doneCount === steps.length;
  const hasError = steps.some((s) => s.status === "error");

  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="mb-3 text-sm font-semibold">
        {hasError ? "Pipeline stopped" : allDone ? "Pipeline complete" : "Running underwriting pipeline…"}
      </p>
      <ol className="space-y-3">
        {steps.map((step) => (
          <motion.li
            key={step.agent}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-2.5"
          >
            <span className="mt-0.5 shrink-0">
              {step.status === "done" && <CheckCircle2 className="size-4 text-emerald-500" aria-hidden />}
              {step.status === "running" && <Loader2 className="size-4 animate-spin text-primary" aria-hidden />}
              {step.status === "pending" && <Circle className="size-4 text-muted-foreground/40" aria-hidden />}
              {step.status === "error" && <XCircle className="size-4 text-red-500" aria-hidden />}
            </span>
            <span className="min-w-0">
              <span className={cn("block text-sm", step.status === "pending" && "text-muted-foreground/70", step.status === "running" && "font-medium")}>
                {step.label}
              </span>
              {step.status !== "pending" && (
                <span className={cn("block text-xs", step.status === "error" ? "text-red-600 dark:text-red-400" : "text-muted-foreground")}>
                  {step.message}
                </span>
              )}
            </span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
