"use client";

import { motion } from "framer-motion";

const gbp = (n: number) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(n);

// Reserve confidence band: min→max range with tick marks at both ends and
// the recommended figure marked on it.
export function ReserveBand({
  min,
  recommended,
  max,
}: {
  min: number;
  recommended: number;
  max: number;
}) {
  const span = Math.max(1, max - min);
  const pos = Math.max(0, Math.min(1, (recommended - min) / span));

  return (
    <div className="w-full">
      <div className="mb-1 flex items-baseline justify-between text-xs text-muted-foreground">
        <span>Reserve confidence band</span>
        <span className="font-semibold text-foreground">
          {gbp(recommended)} recommended
        </span>
      </div>
      <div className="relative h-3 w-full rounded-full bg-muted">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-primary/20"
          initial={{ width: 0 }}
          animate={{ width: "100%" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
        {/* min/max tick marks */}
        <span className="absolute inset-y-0 left-0 w-0.5 rounded-full bg-primary/50" aria-hidden />
        <span className="absolute inset-y-0 right-0 w-0.5 rounded-full bg-primary/50" aria-hidden />
        <motion.div
          className="absolute top-1/2 size-4 -translate-y-1/2 rounded-full border-2 border-background bg-primary shadow"
          initial={{ left: "0%" }}
          animate={{ left: `calc(${pos * 100}% - 8px)` }}
          transition={{ duration: 1, ease: "easeOut" }}
          title={`Recommended ${gbp(recommended)}`}
        />
      </div>
      <div className="mt-1 flex justify-between text-xs tabular-nums text-muted-foreground">
        <span>Min {gbp(min)}</span>
        <span>Max {gbp(max)}</span>
      </div>
    </div>
  );
}
