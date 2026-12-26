"use client";

import { useState, ReactNode } from "react";
import { motion } from "framer-motion";
import { ChevronDown, FileSearch } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AgentMetric {
  agent: string;
  duration_ms: number;
  tokens: number;
  attempts: number;
}

// One result card per agent. Deterministic (code-only) agents show a note
// instead of a prompt/output pair since there is no LLM call to explain.
export function AgentCard({
  title,
  badge,
  isDeterministic,
  children,
}: {
  title: string;
  badge?: ReactNode;
  isDeterministic?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border bg-card p-4 shadow-sm"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        {badge}
      </div>
      <div className="space-y-3 text-sm">{children}</div>

      {isDeterministic ? (
        <p className="mt-3 text-xs text-muted-foreground">
          Deterministic code, not an LLM call — no invented CVE IDs or prices possible by construction.
        </p>
      ) : (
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
      )}
    </motion.section>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-2 text-sm">
      <span className="w-40 shrink-0 text-muted-foreground">{label}</span>
      <span className="min-w-0">{children}</span>
    </div>
  );
}
