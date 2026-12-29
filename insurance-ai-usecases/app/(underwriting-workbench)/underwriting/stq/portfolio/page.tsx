"use client";

import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { cn } from "@/lib/utils";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import { IndustryDonut, CompositeTrendLine } from "@/components/underwriting-workbench/panels/portfolio-charts";

interface LineMeta {
  id: string;
  label: string;
  shortLabel: string;
}

interface NameValue {
  name: string;
  value: number;
}

interface PortfolioAggregates {
  total: number;
  productLineMix: NameValue[];
  triageBandMix: NameValue[];
  appetiteMix: NameValue[];
  quoteStatusMix: NameValue[];
  compositeTrend: { date: string; submissionRef: string; compositeScore: number }[];
  premiumTrend: { date: string; submissionRef: string; premium: number }[];
}

interface PortfolioResponse {
  databaseConfigured: boolean;
  real: PortfolioAggregates;
  synthetic: PortfolioAggregates;
  unavailable?: string;
  note?: string;
}

/** Proportional bar for a fixed, well-known set of labels — never a colour
 *  invented for a value we do not recognise. */
function MixBar({ data, tone }: { data: NameValue[]; tone: Record<string, string> }) {
  const total = data.reduce((n, d) => n + d.value, 0) || 1;
  return (
    <div>
      <div className="flex h-6 w-full overflow-hidden rounded-full border border-wb-line">
        {data.map((d) => (
          <div
            key={d.name}
            className={cn(tone[d.name] ?? "bg-wb-unknown")}
            style={{ width: `${(d.value / total) * 100}%` }}
            title={`${d.name}: ${d.value}`}
          />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-3 text-xs text-wb-ink-muted">
        {data.map((d) => (
          <span key={d.name} className="flex items-center gap-1.5">
            <span className={cn("size-2.5 rounded-full", tone[d.name] ?? "bg-wb-unknown")} />
            {d.name}: {d.value}
          </span>
        ))}
      </div>
    </div>
  );
}

const TRIAGE_TONE: Record<string, string> = { GREEN: "bg-wb-good", AMBER: "bg-wb-warn", RED: "bg-wb-alert" };
const APPETITE_TONE: Record<string, string> = { Accept: "bg-wb-good", Refer: "bg-wb-warn", Decline: "bg-wb-alert" };

function PremiumTrend({ data }: { data: { date: string; submissionRef: string; premium: number }[] }) {
  if (data.length === 0) return <p className="text-xs text-wb-ink-muted">No priced runs yet.</p>;
  const chartData = data.map((d, i) => ({ ...d, idx: i + 1 }));
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-wb-line" />
          <XAxis
            dataKey="idx"
            tick={{ fontSize: 11 }}
            label={{ value: "Run #", position: "insideBottom", offset: -2, fontSize: 11 }}
          />
          <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => `£${Math.round(v / 1000)}k`} />
          <Tooltip
            contentStyle={{ fontSize: 12 }}
            formatter={(v) => [`£${Number(v).toLocaleString()}`, "Indicative premium"]}
            labelFormatter={(_v, payload) => payload?.[0]?.payload?.submissionRef ?? ""}
          />
          <Line type="monotone" dataKey="premium" stroke="var(--wb-accent)" strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

const EMPTY: PortfolioAggregates = {
  total: 0,
  productLineMix: [],
  triageBandMix: [],
  appetiteMix: [],
  quoteStatusMix: [],
  compositeTrend: [],
  premiumTrend: [],
};

export default function StqPortfolioPage() {
  const [lines, setLines] = useState<LineMeta[]>([]);
  const [lineId, setLineId] = useState<string>("");
  const [data, setData] = useState<PortfolioResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/underwriting-workbench/lines")
      .then((r) => r.json())
      .then((d) => setLines(d.lines ?? []))
      .catch(() => setLines([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    const qs = lineId ? `?line=${lineId}` : "";
    fetch(`/api/underwriting-workbench/stq/portfolio${qs}`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [lineId]);

  const real = data?.real ?? EMPTY;
  const synthetic = data?.synthetic ?? EMPTY;

  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Underwriting", "Submission to Quote", "Portfolio"]}
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="stq-portfolio"
      workspace={{ name: "Underwriting", scope: "Submission to Quote" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-semibold tracking-tight">Portfolio</h1>
            <p className="text-sm text-wb-ink-muted">
              The Submission-to-Quote book — {real.total} real transaction{real.total === 1 ? "" : "s"}
              {synthetic.total > 0 ? `, ${synthetic.total} synthetic run(s) held separately below` : ""}.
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

        {!loading && data && !data.databaseConfigured && (
          <div className="flex h-64 items-center justify-center rounded-xl border border-dashed text-sm text-wb-ink-muted">
            {data.unavailable}
          </div>
        )}

        {!loading && data && data.databaseConfigured && real.total === 0 && (
          <div className="flex h-64 items-center justify-center rounded-xl border border-dashed text-sm text-wb-ink-muted">
            No real Submission-to-Quote runs yet for this filter — run one in{" "}
            <span className="font-medium text-wb-ink">Run a submission</span> first.
          </div>
        )}

        {!loading && data && data.databaseConfigured && real.total > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            <section className="rounded-xl border bg-wb-surface p-4">
              <h2 className="mb-2 text-sm font-semibold">Triage Band Mix</h2>
              <MixBar data={real.triageBandMix} tone={TRIAGE_TONE} />
            </section>

            <section className="rounded-xl border bg-wb-surface p-4">
              <h2 className="mb-2 text-sm font-semibold">Appetite Decision Mix</h2>
              <MixBar data={real.appetiteMix} tone={APPETITE_TONE} />
            </section>

            <section className="rounded-xl border bg-wb-surface p-4">
              <h2 className="mb-2 text-sm font-semibold">Product Line Mix</h2>
              <IndustryDonut data={real.productLineMix} />
            </section>

            <section className="rounded-xl border bg-wb-surface p-4">
              <h2 className="mb-2 text-sm font-semibold">Quote Status Mix</h2>
              <IndustryDonut data={real.quoteStatusMix} />
            </section>

            <section className="rounded-xl border bg-wb-surface p-4">
              <h2 className="mb-2 text-sm font-semibold">Composite Score Trend</h2>
              <CompositeTrendLine
                data={real.compositeTrend.map((d) => ({
                  date: d.date,
                  applicant_name: d.submissionRef,
                  composite_score: d.compositeScore,
                }))}
              />
            </section>

            <section className="rounded-xl border bg-wb-surface p-4">
              <h2 className="mb-2 text-sm font-semibold">Indicative Premium Trend</h2>
              <PremiumTrend data={real.premiumTrend} />
            </section>
          </div>
        )}

        {!loading && data && data.databaseConfigured && synthetic.total > 0 && (
          <section className="mt-6 rounded-xl border border-dashed border-wb-line bg-wb-unknown-surface p-4">
            <h2 className="mb-1 text-sm font-semibold text-wb-unknown">
              Synthetic runs — held apart, never in the charts above
            </h2>
            <p className="mb-3 text-xs text-wb-ink-muted">
              {synthetic.total} demo-book run{synthetic.total === 1 ? "" : "s"}. A metric drawn from authored data
              reads exactly as authoritative as a real one, so these are counted here and nowhere above.
            </p>
            <div className="flex flex-wrap gap-4 text-xs text-wb-ink-muted">
              <span>Triage: {synthetic.triageBandMix.map((d) => `${d.name} ${d.value}`).join(", ") || "—"}</span>
              <span>Appetite: {synthetic.appetiteMix.map((d) => `${d.name} ${d.value}`).join(", ") || "—"}</span>
            </div>
          </section>
        )}
      </div>
    </WorkbenchShell>
  );
}
