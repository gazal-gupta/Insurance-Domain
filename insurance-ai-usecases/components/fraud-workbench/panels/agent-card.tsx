"use client";

import { useState, ReactNode } from "react";
import { motion } from "framer-motion";
import { ChevronDown, FileSearch } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AuditEntry {
  agent_name: string;
  prompt_sent: string;
  model_output: unknown;
  guardrail_triggered: boolean;
  duration_ms: number | null;
  tokens: number | null;
}

// One result card per agent, with a collapsible Explain panel — mirrors
// components/claim-workbench/panels/agent-card.tsx.
export function AgentCard({
  agentKey,
  title,
  badge,
  audit,
  isDeterministic,
  children,
}: {
  agentKey: string;
  title: string;
  badge?: ReactNode;
  audit: Record<string, AuditEntry> | null;
  isDeterministic?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const entry = audit?.[agentKey];

  return (
    <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">
          {title}
          {isDeterministic && (
            <span className="ml-2 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground align-middle">
              deterministic
            </span>
          )}
        </h3>
        {badge}
      </div>
      <div className="space-y-3 text-sm">{children}</div>

      {!isDeterministic && (
        <>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            aria-expanded={open}
          >
            <FileSearch className="size-3.5" aria-hidden />
            Explain
            <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} aria-hidden />
          </button>
          {open && (
            <div className="mt-2 space-y-2">
              {entry ? (
                <>
                  <div>
                    <p className="mb-1 text-xs font-semibold text-muted-foreground">System prompt sent</p>
                    <pre className="max-h-48 overflow-auto rounded-md bg-muted p-2 text-[11px] leading-relaxed whitespace-pre-wrap">
                      {entry.prompt_sent}
                    </pre>
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-semibold text-muted-foreground">Model output (validated)</p>
                    <pre className="max-h-48 overflow-auto rounded-md bg-muted p-2 text-[11px] leading-relaxed">
                      {JSON.stringify(entry.model_output, null, 2)}
                    </pre>
                  </div>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">Audit record not loaded.</p>
              )}
            </div>
          )}
        </>
      )}
    </motion.section>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-2 text-sm">
      <span className="w-36 shrink-0 text-muted-foreground">{label}</span>
      <span className="min-w-0">{children}</span>
    </div>
  );
}
