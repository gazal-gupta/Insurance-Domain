"use client";

import { CheckCircle2, XCircle, ArrowRightCircle, AlertOctagon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StqOutput {
  stq_eligible: boolean;
  failed_criteria: { code: string; description: string; reason: string }[];
  authority_limit: number;
}

export interface RoutingOutput {
  target: string;
  targetLabel: string;
  priority: "Low" | "Normal" | "High" | "Urgent";
  routingReasons: string[];
  briefing: { headline: string; key_points: string[]; recommended_action: string } | null;
}

const PRIORITY_STYLES: Record<string, string> = {
  Low: "text-green-700 bg-green-50 border-green-200 dark:text-green-300 dark:bg-green-950 dark:border-green-900",
  Normal: "text-slate-700 bg-slate-50 border-slate-200 dark:text-slate-300 dark:bg-slate-900 dark:border-slate-700",
  High: "text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950 dark:border-amber-900",
  Urgent: "text-red-700 bg-red-50 border-red-200 dark:text-red-300 dark:bg-red-950 dark:border-red-900",
};

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

/**
 * Every criterion is listed, passed as well as failed — an underwriter needs
 * to see what was checked, not only what went wrong. Failures carry the fact
 * that caused them rather than a score.
 */
export function StqPanel({ stq, allCriteria }: { stq: StqOutput; allCriteria: { code: string; description: string }[] }) {
  const failedByCode = new Map(stq.failed_criteria.map((c) => [c.code, c]));

  return (
    <div className="space-y-3">
      <div
        className={cn(
          "flex items-start gap-2 rounded-md border p-2.5 text-sm",
          stq.stq_eligible
            ? "border-green-200 bg-green-50 text-green-800 dark:border-green-900 dark:bg-green-950 dark:text-green-300"
            : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300"
        )}
      >
        {stq.stq_eligible ? (
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
        ) : (
          <AlertOctagon className="mt-0.5 size-4 shrink-0" aria-hidden />
        )}
        <span>
          {stq.stq_eligible
            ? "Eligible for straight-through quoting — all criteria passed."
            : `Not eligible for straight-through quoting — ${stq.failed_criteria.length} of ${allCriteria.length} criteria failed. An underwriter must review.`}
          <span className="mt-0.5 block text-xs opacity-80">
            Delegated auto-quote authority for this line: {usd(stq.authority_limit)}.
          </span>
        </span>
      </div>

      <ul className="space-y-1.5">
        {allCriteria.map((c) => {
          const failure = failedByCode.get(c.code);
          return (
            <li key={c.code} className="flex items-start gap-2 text-xs">
              {failure ? (
                <XCircle className="mt-0.5 size-3.5 shrink-0 text-red-500" aria-hidden />
              ) : (
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-500" aria-hidden />
              )}
              <span className="min-w-0">
                <span className="font-mono font-semibold">{c.code}</span>{" "}
                <span className={failure ? "" : "text-muted-foreground"}>{c.description}</span>
                {failure && <span className="mt-0.5 block text-red-600 dark:text-red-400">{failure.reason}</span>}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function RoutingPanel({ routing }: { routing: RoutingOutput }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0891B2]/40 bg-[#0891B2]/10 px-2.5 py-0.5 text-xs font-semibold text-[#0e7490] dark:text-cyan-300">
          <ArrowRightCircle className="size-3.5" aria-hidden />
          {routing.targetLabel}
        </span>
        <span
          className={cn(
            "rounded-full border px-2.5 py-0.5 text-xs font-semibold",
            PRIORITY_STYLES[routing.priority] ?? PRIORITY_STYLES.Normal
          )}
        >
          {routing.priority} priority
        </span>
      </div>

      <div>
        <p className="mb-1 text-xs font-semibold text-muted-foreground">Why this desk</p>
        <ul className="space-y-1">
          {routing.routingReasons.map((r, i) => (
            <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
              <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-foreground" />
              {r}
            </li>
          ))}
        </ul>
      </div>

      {routing.briefing ? (
        <div className="rounded-md border bg-muted p-3">
          <p className="text-sm font-medium">{routing.briefing.headline}</p>
          <ul className="mt-2 space-y-1">
            {routing.briefing.key_points.map((p, i) => (
              <li key={i} className="flex items-start gap-1.5 text-xs">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-foreground/40" />
                {p}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs">
            <span className="font-semibold">Recommended action:</span> {routing.briefing.recommended_action}
          </p>
        </div>
      ) : (
        <p className="rounded-md border border-dashed p-2 text-xs text-muted-foreground">
          Briefing could not be drafted — the routing decision above still stands, since it is rule-derived rather than
          model-generated.
        </p>
      )}
    </div>
  );
}
