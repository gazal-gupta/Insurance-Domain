"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { key: "agent1_extraction", label: "1 · Claim Extraction" },
  { key: "agent2_dimension_scorer", label: "2 · Fraud Dimension Scorer" },
  { key: "agent3_entity_link", label: "3 · Entity Link (deterministic)" },
  { key: "agent4_scenario_matcher", label: "4 · Scenario Matcher (deterministic)" },
  { key: "agent5_siu_case_file", label: "5 · SIU Case File (if MEDIUM+)" },
];

export function PipelineProgress({ running, done }: { running: boolean; done: boolean }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!running) {
      setElapsed(0);
      return;
    }
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  const currentIdx = done ? STEPS.length : Math.min(Math.floor(elapsed / 10), STEPS.length - 1);

  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="mb-3 text-sm font-semibold">{done ? "Pipeline complete" : "Running fraud pipeline…"}</p>
      <ol className="space-y-1.5">
        {STEPS.map((step, idx) => {
          const state = idx < currentIdx ? "done" : idx === currentIdx && !done ? "running" : done ? "done" : "pending";
          return (
            <motion.li
              key={step.key}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={cn("flex items-center gap-2 text-sm", state === "pending" && "text-muted-foreground/70", state === "running" && "font-medium")}
            >
              {state === "done" && <CheckCircle2 className="size-4 text-emerald-500" aria-hidden />}
              {state === "running" && <Loader2 className="size-4 animate-spin text-primary" aria-hidden />}
              {state === "pending" && <Circle className="size-4 text-muted-foreground/40" aria-hidden />}
              {step.label}
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
