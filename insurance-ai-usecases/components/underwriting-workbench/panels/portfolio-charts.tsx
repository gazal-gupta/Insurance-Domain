"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
} from "recharts";

const PALETTE = ["#0891B2", "#B45309", "#7C3AED", "#B91C1C", "#059669", "#DB2777", "#0D2B54", "#D97706"];

export function IndustryDonut({ data }: { data: { name: string; value: number }[] }) {
  if (data.length === 0) return <p className="text-xs text-muted-foreground">No submissions yet.</p>;
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
            {data.map((_, i) => (
              <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ fontSize: 12 }} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CompositeTrendLine({
  data,
}: {
  data: { date: string; applicant_name: string | null; composite_score: number }[];
}) {
  if (data.length === 0) return <p className="text-xs text-muted-foreground">No submissions yet.</p>;
  const chartData = data.map((d, i) => ({ ...d, idx: i + 1 }));
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          <XAxis dataKey="idx" tick={{ fontSize: 11 }} label={{ value: "Submission #", position: "insideBottom", offset: -2, fontSize: 11 }} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
          <Tooltip
            contentStyle={{ fontSize: 12 }}
            labelFormatter={(_v, payload) => payload?.[0]?.payload?.applicant_name ?? ""}
          />
          <Line type="monotone" dataKey="composite_score" stroke="#0891B2" strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function KeyFactFrequencyBar({ data }: { data: { name: string; value: number }[] }) {
  if (data.length === 0) return <p className="text-xs text-muted-foreground">No submissions yet.</p>;
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} className="stroke-border" />
          <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
          <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 10 }} />
          <Tooltip contentStyle={{ fontSize: 12 }} />
          <Bar dataKey="value" fill="#B45309" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DecisionMixBar({ data }: { data: { name: string; value: number; pct: number }[] }) {
  const COLORS: Record<string, string> = { Accept: "#16A34A", Refer: "#D97706", Decline: "#DC2626" };
  const total = data.reduce((a, d) => a + d.value, 0) || 1;
  return (
    <div>
      <div className="flex h-6 w-full overflow-hidden rounded-full border">
        {data.map((d) => (
          <div
            key={d.name}
            style={{ width: `${(d.value / total) * 100}%`, backgroundColor: COLORS[d.name] }}
            title={`${d.name}: ${d.value} (${d.pct}%)`}
          />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-3 text-xs">
        {data.map((d) => (
          <span key={d.name} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ backgroundColor: COLORS[d.name] }} />
            {d.name}: {d.value} ({d.pct}%)
          </span>
        ))}
      </div>
    </div>
  );
}
