"use client";

import { useState } from "react";
import { ChevronDown, Gauge } from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentMetric } from "@/components/underwriting-workbench/panels/agent-card";

// Collapsible, off by default (00_MASTER_BUILD_SYSTEM.md §3).
export function PerfStrip({ metrics, provider }: { metrics: AgentMetric[]; provider: string }) {
  const [open, setOpen] = useState(false);

  const totalMs = metrics.reduce((a, r) => a + r.duration_ms, 0);
  const totalTokens = metrics.reduce((a, r) => a + r.tokens, 0);

  if (metrics.length === 0) return null;

  return (
    <section className="rounded-xl border bg-card">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 p-3 text-sm"
      >
        <span className="inline-flex items-center gap-2 font-semibold">
          <Gauge className="size-4" aria-hidden />
          Pipeline Performance
        </span>
        <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          {(totalMs / 1000).toFixed(1)}s · {totalTokens.toLocaleString()} tokens · {provider}
          <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
        </span>
      </button>
      {open && (
        <div className="overflow-x-auto border-t px-3 pb-3">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="py-1.5 pr-3 font-medium">Agent</th>
                <th className="py-1.5 pr-3 font-medium">Latency</th>
                <th className="py-1.5 pr-3 font-medium">Tokens</th>
                <th className="py-1.5 font-medium">Attempts</th>
              </tr>
            </thead>
            <tbody>
              {metrics.map((r) => (
                <tr key={r.agent} className="border-t">
                  <td className="py-1.5 pr-3 font-mono">{r.agent}</td>
                  <td className="py-1.5 pr-3 tabular-nums">
                    {r.duration_ms > 0 ? `${(r.duration_ms / 1000).toFixed(1)}s` : "—"}
                  </td>
                  <td className="py-1.5 pr-3 tabular-nums">{r.tokens > 0 ? r.tokens.toLocaleString() : "—"}</td>
                  <td className="py-1.5 tabular-nums">{r.attempts}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 font-semibold">
                <td className="py-1.5 pr-3">Total</td>
                <td className="py-1.5 pr-3 tabular-nums">{(totalMs / 1000).toFixed(1)}s</td>
                <td className="py-1.5 pr-3 tabular-nums">{totalTokens.toLocaleString()}</td>
                <td className="py-1.5"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}
