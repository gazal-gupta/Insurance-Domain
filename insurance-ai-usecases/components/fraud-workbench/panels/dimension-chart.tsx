"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer } from "recharts";
import { riskScoreColor } from "@/components/fraud-workbench/panels/status";

interface DimensionScore {
  score: number;
  quote: string;
  rationale: string;
}

export function DimensionChart({
  dimensionScores,
  dimensionLabels,
}: {
  dimensionScores: Record<string, DimensionScore>;
  dimensionLabels: Record<string, { label: string; weight: number }>;
}) {
  const data = Object.entries(dimensionScores).map(([key, v]) => ({
    key,
    label: dimensionLabels[key]?.label ?? key,
    weight: dimensionLabels[key]?.weight ?? 0,
    score: v.score,
    quote: v.quote,
    rationale: v.rationale,
  }));

  return (
    <div>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} className="stroke-border" />
            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
            <YAxis type="category" dataKey="label" width={140} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(value) => [`${value}/100`, "Concern"]} labelStyle={{ fontSize: 12, fontWeight: 600 }} contentStyle={{ fontSize: 12 }} />
            <Bar dataKey="score" radius={[0, 4, 4, 0]}>
              {data.map((d) => (
                <Cell key={d.key} fill={riskScoreColor(d.score)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-2 space-y-2">
        {data.map((d) => (
          <li key={d.key} className="text-xs">
            <span className="font-semibold">
              {d.label} ({Math.round(d.weight * 100)}% weight):
            </span>{" "}
            <span className="text-muted-foreground">{d.rationale}</span>
            <p className="mt-0.5 italic text-muted-foreground">&ldquo;{d.quote}&rdquo;</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
