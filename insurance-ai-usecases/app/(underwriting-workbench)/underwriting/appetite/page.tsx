"use client";

import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import { AppetiteCopilot } from "@/components/underwriting-workbench/panels/appetite-copilot";

interface LineMeta {
  id: string;
  label: string;
  shortLabel: string;
  accentColor: string;
  isFullyWired: boolean;
}

export default function AppetitePage() {
  const [lines, setLines] = useState<LineMeta[]>([]);
  const [lineId, setLineId] = useState("property");

  useEffect(() => {
    fetch("/api/underwriting-workbench/lines")
      .then((r) => r.json())
      .then((d) => setLines(d.lines ?? []))
      .catch(() => setLines([]));
  }, []);

  const selectedLine = lines.find((l) => l.id === lineId);

  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Operations", "Appetite lookup"]}
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="appetite"
      workspace={{ name: "Underwriting", scope: "Commercial Property · Cyber" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="mx-auto max-w-3xl">
        <div className="mb-4">
          <h1 className="flex items-center gap-2 text-[26px] font-semibold tracking-tight">
            <BookOpen className="size-5 text-wb-accent" aria-hidden />
            Appetite lookup
          </h1>
          <p className="text-sm text-wb-ink-muted">
            Check appetite before committing to a risk — ask in plain language instead of searching the guideline
            documents. Every answer cites the rule it relies on, and anything the guidelines don&apos;t cover is sent to
            the underwriting manager rather than guessed at.
          </p>
        </div>

        <div className="mb-4 flex flex-wrap gap-1.5">
          {lines.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLineId(l.id)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                lineId === l.id
                  ? "border-wb-accent bg-wb-accent text-wb-accent-ink"
                  : "border-wb-line hover:bg-wb-canvas"
              )}
            >
              {l.shortLabel}
              {!l.isFullyWired && (
                <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[10px] font-semibold dark:bg-white/10">
                  stub
                </span>
              )}
            </button>
          ))}
        </div>

        {selectedLine && !selectedLine.isFullyWired && (
          <p className="mb-3 rounded-md border border-wb-warn bg-wb-warn-surface p-2 text-xs text-wb-warn">
            This line is a config stub — its guidelines are illustrative placeholders, so answers here are not calibrated
            underwriting judgment.
          </p>
        )}

        <AppetiteCopilot lineId={lineId} lineLabel={selectedLine?.label ?? "…"} variant="inline" />
      </div>
    </WorkbenchShell>
  );
}
