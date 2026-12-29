"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import {
  IndustryDonut,
  CompositeTrendLine,
  KeyFactFrequencyBar,
  DecisionMixBar,
} from "@/components/underwriting-workbench/panels/portfolio-charts";

interface LineMeta {
  id: string;
  label: string;
  shortLabel: string;
  accentColor: string;
}

interface PortfolioData {
  total: number;
  industryConcentration: { name: string; value: number }[];
  compositeTrend: { date: string; applicant_name: string | null; composite_score: number }[];
  keyFactFrequency: { name: string; value: number }[];
  decisionMix: { name: string; value: number; pct: number }[];
}

export default function PortfolioPage() {
  const [lines, setLines] = useState<LineMeta[]>([]);
  const [lineId, setLineId] = useState<string>("");
  const [data, setData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/underwriting-workbench/lines")
      .then((r) => r.json())
      .then((d) => setLines(d.lines ?? []))
      .catch(() => setLines([]));
  }, []);

  useEffect(() => {
    // Cancelled when the line changes or the page unmounts, so a slow response
    // for a previous line can never replace the one now selected.
    const controller = new AbortController();
    setLoading(true);
    const qs = lineId ? `?line=${lineId}` : "";
    fetch(`/api/underwriting-workbench/portfolio${qs}`, { signal: controller.signal })
      .then((r) => r.json())
      .then(setData)
      .catch(() => {
        // Aborted or failed: keep whatever is on screen rather than blanking it.
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [lineId]);

  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Underwriting", "Submission to Issuance", "Portfolio"]}
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="portfolio"
      workspace={{ name: "Underwriting", scope: "Submission to Issuance" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-semibold tracking-tight">Portfolio</h1>
            <p className="text-sm text-wb-ink-muted">
              Aggregated across {data?.total ?? 0} processed submission{data?.total === 1 ? "" : "s"}.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setLineId("")}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium",
                lineId === "" ? "bg-foreground text-background" : "hover:bg-wb-canvas"
              )}
            >
              All lines
            </button>
            {lines.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLineId(l.id)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium",
                  lineId === l.id
                  ? "border-wb-accent bg-wb-accent text-wb-accent-ink"
                  : "border-wb-line hover:bg-wb-canvas"
                )}
              >
                {l.shortLabel}
              </button>
            ))}
          </div>
        </div>

        {loading && <p className="text-sm text-wb-ink-muted">Loading…</p>}

        {!loading && data && data.total === 0 && (
          <div className="flex h-64 items-center justify-center rounded-xl border border-dashed text-sm text-wb-ink-muted">
            No submissions processed yet for this filter — run some in the Workbench first.
          </div>
        )}

        {!loading && data && data.total > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            <section className="rounded-xl border bg-wb-surface p-4">
              <h2 className="mb-2 text-sm font-semibold">Industry Concentration</h2>
              <IndustryDonut data={data.industryConcentration} />
            </section>

            <section className="rounded-xl border bg-wb-surface p-4">
              <h2 className="mb-2 text-sm font-semibold">Composite Score Trend</h2>
              <CompositeTrendLine data={data.compositeTrend} />
            </section>

            <section className="rounded-xl border bg-wb-surface p-4">
              <h2 className="mb-2 text-sm font-semibold">Key Fact Exposure (top 15)</h2>
              <KeyFactFrequencyBar data={data.keyFactFrequency} />
            </section>

            <section className="rounded-xl border bg-wb-surface p-4">
              <h2 className="mb-2 text-sm font-semibold">Decision Mix</h2>
              <DecisionMixBar data={data.decisionMix} />
            </section>
          </div>
        )}
      </div>
    </WorkbenchShell>
  );
}
