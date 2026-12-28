"use client";

import {
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Flame,
  ShieldQuestion,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Status colors are reserved for state and always ship with icon + label —
// identity is never carried by color alone. Values follow the master design
// system: success #16A34A (green-600), warning #D97706 (amber-600),
// danger #DC2626 (red-600); LARGE LOSS steps up to red-700.
const BAND_STYLES: Record<
  string,
  { classes: string; Icon: typeof CheckCircle2 }
> = {
  LOW: { classes: "text-green-700 bg-green-50 border-green-200 dark:text-green-300 dark:bg-green-950 dark:border-green-900", Icon: CheckCircle2 },
  MEDIUM: { classes: "text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950 dark:border-amber-900", Icon: AlertTriangle },
  HIGH: { classes: "text-red-600 bg-red-50 border-red-200 dark:text-red-300 dark:bg-red-950 dark:border-red-900", Icon: AlertOctagon },
  "LARGE LOSS": { classes: "text-red-800 bg-red-100 border-red-300 dark:text-red-200 dark:bg-red-950 dark:border-red-800", Icon: Flame },
};

export function BandChip({ band, prefix }: { band: string; prefix?: string }) {
  const style = BAND_STYLES[band] ?? {
    classes:
      "text-muted-foreground bg-muted border-border",
    Icon: ShieldQuestion,
  };
  const { Icon } = style;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        style.classes
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {prefix ? `${prefix}: ${band}` : band}
    </span>
  );
}

export function severityRingColor(band: string): string {
  switch (band) {
    case "LOW":
      return "stroke-green-600";
    case "MEDIUM":
      return "stroke-amber-600";
    case "HIGH":
      return "stroke-red-600";
    case "LARGE LOSS":
      return "stroke-red-700";
    default:
      return "stroke-muted-foreground";
  }
}
