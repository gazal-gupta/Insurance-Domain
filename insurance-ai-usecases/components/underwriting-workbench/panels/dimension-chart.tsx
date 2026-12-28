"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer } from "recharts";
import { RuleExplainedList } from "@/components/underwriting-workbench/panels/rule-citation";

function barColor(score: number): string {
  if (score >= 70) return "#16A34A";
  if (score >= 40) return "#D97706";
  return "#DC2626";
}

function bandLabel(score: number): string {
  if (score >= 70) return "Favourable";
  if (score >= 40) return "Concern";
  return "Severe concern";
}

export function DimensionChart({
  dimensionScores,
  dimensionLabels,
  dimensionWeights,
  guidelines,
}: {
  dimensionScores: Record<string, { score: number; rationale: string; cited_rules: string[] }>;
  dimensionLabels: Record<string, string>;
  dimensionWeights?: Record<string, number>;
  guidelines: Record<string, string>;
}) {
  const data = Object.entries(dimensionScores).map(([key, v]) => ({
    key,
    label: dimensionLabels[key] ?? key,
    score: v.score,
    cited_rules: v.cited_rules,
    rationale: v.rationale,
  }));

  return (
    <div className="space-y-4">
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} className="stroke-border" />
            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
            <YAxis type="category" dataKey="label" width={110} tick={{ fontSize: 11 }} />
            <Tooltip
              formatter={(value) => [`${value}/100`, "Score"]}
              labelStyle={{ fontSize: 12, fontWeight: 600 }}
              contentStyle={{ fontSize: 12 }}
            />
            <Bar dataKey="score" radius={[0, 4, 4, 0]}>
              {data.map((d) => (
                <Cell key={d.key} fill={barColor(d.score)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Each dimension gets its own block: what it scored, why, and the full
          text of every rule that drove it — no bare codes. */}
      <div className="space-y-3">
        {data.map((d) => {
          const weight = dimensionWeights?.[d.key];
          return (
            <section key={d.key} className="rounded-lg border bg-card p-3">
              <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="text-sm font-semibold">{d.label}</h4>
                <span className="text-xs text-muted-foreground">
                  <span className="font-semibold" style={{ color: barColor(d.score) }}>
                    {d.score}/100 · {bandLabel(d.score)}
                  </span>
                  {weight != null && <> · {Math.round(weight * 100)}% of composite</>}
                </span>
              </div>
              <p className="mb-2 text-xs leading-relaxed text-muted-foreground">{d.rationale}</p>
              <RuleExplainedList
                ruleIds={d.cited_rules}
                guidelines={guidelines}
                heading="Why — the rules behind this score"
              />
            </section>
          );
        })}
      </div>
    </div>
  );
}
