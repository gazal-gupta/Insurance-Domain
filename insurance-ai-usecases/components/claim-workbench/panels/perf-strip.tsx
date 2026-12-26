"use client";

import { useState } from "react";
import { ChevronDown, Gauge } from "lucide-react";
import { cn } from "@/lib/utils";
import { AuditEntry } from "@/components/claim-workbench/panels/agent-card";

const AGENT_ORDER = [
  "agent1_extraction",
  "agent1b_vision",
  "agent2_coverage",
  "agent3_severity",
  "agent4_fraud",
  "agent7_stp",
  "agent5_subrogation",
  "agent6_reserve",
  "agent8_routing",
  "agent9_communication",
];

// Pipeline Performance panel — per-agent latency/tokens/cost pulled
// straight from audit_log (via the claim's audit fetch), with a total row.
// Collapsible and off by default (00_MASTER_BUILD_SYSTEM.md §3).
export function PerfStrip({ audit }: { audit: Record<string, AuditEntry> | null }) {
  const [open, setOpen] = useState(false);

  const rows = AGENT_ORDER.map((agent) => audit?.[agent]).filter(
    (r): r is AuditEntry => !!r
  );
  const totalMs = rows.reduce((a, r) => a + (r.duration_ms ?? 0), 0);
  const totalTokens = rows.reduce((a, r) => a + (r.tokens ?? 0), 0);
  const totalCost = rows.reduce((a, r) => a + (r.cost_usd ?? 0), 0);

  if (rows.length === 0) return null;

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
          {(totalMs / 1000).toFixed(1)}s · {totalTokens.toLocaleString()} tokens · £{totalCost.toFixed(2)}
          <ChevronDown
            className={cn("size-4 transition-transform", open && "rotate-180")}
            aria-hidden
          />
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
                <th className="py-1.5 font-medium">Cost</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.agent_name} className="border-t">
                  <td className="py-1.5 pr-3 font-mono">{r.agent_name}</td>
                  <td className="py-1.5 pr-3 tabular-nums">
                    {r.duration_ms != null ? `${(r.duration_ms / 1000).toFixed(1)}s` : "—"}
                  </td>
                  <td className="py-1.5 pr-3 tabular-nums">
                    {r.tokens != null ? r.tokens.toLocaleString() : "—"}
                  </td>
                  <td className="py-1.5 tabular-nums">£{(r.cost_usd ?? 0).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 font-semibold">
                <td className="py-1.5 pr-3">Total</td>
                <td className="py-1.5 pr-3 tabular-nums">{(totalMs / 1000).toFixed(1)}s</td>
                <td className="py-1.5 pr-3 tabular-nums">{totalTokens.toLocaleString()}</td>
                <td className="py-1.5 tabular-nums">£{totalCost.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}
