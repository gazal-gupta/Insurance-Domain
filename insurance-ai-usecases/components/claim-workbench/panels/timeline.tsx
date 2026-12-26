"use client";

import { motion } from "framer-motion";
import { Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import { severityRingColor } from "@/components/claim-workbench/panels/status";

interface Milestone {
  label: string;
  detail: string;
  day: number; // projected day offset from FNOL received
  reached: boolean;
}

const DAY_PLAN: Record<string, { assigned: number; review: number; close: number }> = {
  LOW: { assigned: 0, review: 1, close: 5 },
  MEDIUM: { assigned: 0, review: 3, close: 15 },
  HIGH: { assigned: 0, review: 5, close: 30 },
  "LARGE LOSS": { assigned: 0, review: 7, close: 90 },
};

// Panel T — claims timeline. Milestones ahead of "Triaged" are projected
// from the severity band's handling path, each day-marked and colour-coded
// by severity band.
export function ClaimsTimeline({
  severityBand,
  handlerTeam,
  priority,
  reinsurance,
}: {
  severityBand: string | null;
  handlerTeam: string | null;
  priority: string | null;
  reinsurance: boolean;
}) {
  const band = severityBand ?? "LOW";
  const plan = DAY_PLAN[band] ?? DAY_PLAN.LOW;
  const sla =
    priority === "P1"
      ? "same day"
      : priority === "P2"
        ? "within 48 hours"
        : "within 5 working days";
  const closeLabel = band === "LARGE LOSS" ? `${plan.close}+ working days` : `${plan.close} working days`;

  const milestones: Milestone[] = [
    { label: "FNOL received", detail: "Claim registered and reference issued", day: 0, reached: true },
    { label: "Triaged", detail: "9-agent pipeline complete", day: 0, reached: true },
    {
      label: "Assigned",
      detail: handlerTeam ? `${handlerTeam}, first contact ${sla}` : "Pending routing",
      day: plan.assigned,
      reached: false,
    },
    ...(reinsurance
      ? [
          {
            label: "Reinsurance notified",
            detail: "Facultative assessment (rule T-44)",
            day: 1,
            reached: false,
          },
        ]
      : []),
    {
      label: "In review",
      detail: "Evidence gathering and reserve confirmation",
      day: plan.review,
      reached: false,
    },
    { label: "Closed", detail: `Target ${closeLabel}`, day: plan.close, reached: false },
  ];

  const dotColor = severityRingColor(band).replace("stroke-", "bg-");

  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold">Claim timeline</h3>
        <span className="text-xs text-muted-foreground">projected for {band} band</span>
      </div>
      <ol className="relative space-y-4 border-l border-border pl-5">
        {milestones.map((m, i) => (
          <motion.li
            key={m.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="relative"
          >
            <span className="absolute -left-[27px] top-0.5 bg-card">
              {m.reached ? (
                <span className={cn("block size-4 rounded-full", dotColor)} aria-hidden />
              ) : (
                <Circle className="size-4 text-muted-foreground/40" aria-hidden />
              )}
            </span>
            <div className="flex items-center gap-2">
              <p className={cn("text-sm font-medium", !m.reached && "text-muted-foreground")}>
                {m.label}
              </p>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                  m.reached ? cn(dotColor, "text-white") : "bg-muted text-muted-foreground"
                )}
              >
                Day {m.day}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{m.detail}</p>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
