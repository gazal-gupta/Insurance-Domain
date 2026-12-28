"use client";

import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppHeader } from "@/components/underwriting-workbench/panels/app-header";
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
    <>
      <AppHeader active="appetite" />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-4">
          <h1 className="flex items-center gap-2 text-xl font-bold">
            <BookOpen className="size-5 text-[#0891B2]" aria-hidden />
            Appetite Copilot
          </h1>
          <p className="text-sm text-muted-foreground">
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
                lineId === l.id ? "text-white" : "hover:bg-muted"
              )}
              style={lineId === l.id ? { backgroundColor: l.accentColor, borderColor: l.accentColor } : undefined}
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
          <p className="mb-3 rounded-md border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">
            This line is a config stub — its guidelines are illustrative placeholders, so answers here are not calibrated
            underwriting judgment.
          </p>
        )}

        <AppetiteCopilot lineId={lineId} lineLabel={selectedLine?.label ?? "…"} variant="inline" />
      </main>
    </>
  );
}
