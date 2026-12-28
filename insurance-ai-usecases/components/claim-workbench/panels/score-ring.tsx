"use client";

import { motion } from "framer-motion";
import { severityRingColor } from "./status";

// Animated severity score ring — a meter, not a chart: one value, its band,
// and the /10 scale it lives on.
export function ScoreRing({
  score,
  band,
  label,
}: {
  score: number; // 0-10
  band: string;
  label: string;
}) {
  const r = 44;
  const c = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, score / 10));

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative size-28">
        <svg viewBox="0 0 112 112" className="size-28 -rotate-90">
          <circle
            cx="56"
            cy="56"
            r={r}
            fill="none"
            strokeWidth="8"
            className="stroke-muted"
          />
          <motion.circle
            cx="56"
            cy="56"
            r={r}
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: c * (1 - frac) }}
            transition={{ duration: 2, ease: "easeOut" }}
            className={severityRingColor(band)}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold tabular-nums">
            {score.toFixed(1)}
          </span>
          <span className="text-[10px] text-muted-foreground">/ 10</span>
        </div>
      </div>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
    </div>
  );
}
