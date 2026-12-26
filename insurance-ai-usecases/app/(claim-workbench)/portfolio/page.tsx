"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown, Loader2, ListFilter, X } from "lucide-react";
import { AppHeader } from "@/components/claim-workbench/panels/app-header";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { BandChip } from "@/components/claim-workbench/panels/status";
import { cn } from "@/lib/utils";

interface ClaimRow {
  id: number;
  created_at: string;
  claim_ref: string;
  status: string;
  claimant_name: string | null;
  claim_type: string | null;
  coverage_status: string | null;
  severity_band: string | null;
  severity_score: number | null;
  reserve_recommended: number | null;
  fraud_risk: string | null;
  stp_eligible: boolean | null;
  handler_team: string | null;
  priority: string | null;
  processing_time_ms: number | null;
  total_tokens: number | null;
}

type SortKey = keyof ClaimRow;

const gbp = (n: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 }).format(n);

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "claim_ref", label: "Ref" },
  { key: "created_at", label: "Received" },
  { key: "claimant_name", label: "Claimant" },
  { key: "claim_type", label: "Type" },
  { key: "status", label: "Status" },
  { key: "severity_band", label: "Severity" },
  { key: "severity_score", label: "Score" },
  { key: "fraud_risk", label: "Fraud" },
  { key: "stp_eligible", label: "STP" },
  { key: "reserve_recommended", label: "Reserve" },
  { key: "handler_team", label: "Team" },
];

function Tile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function PortfolioPage() {
  return (
    <Suspense
      fallback={
        <>
          <AppHeader active="portfolio" />
          <main className="mx-auto max-w-6xl px-4 py-8">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden /> Loading…
            </p>
          </main>
        </>
      }
    >
      <PortfolioContent />
    </Suspense>
  );
}

function PortfolioContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // A "Batch upload CSV" run lands here with ?ids=1,2,3&sort=severity_score&dir=desc
  // so the batch reads as a ready-made handler worklist.
  const batchIds = useMemo(() => {
    const raw = searchParams.get("ids");
    if (!raw) return null;
    const ids = raw
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n > 0);
    return ids.length > 0 ? new Set(ids) : null;
  }, [searchParams]);

  const [claims, setClaims] = useState<ClaimRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [fraudFilter, setFraudFilter] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>(
    (searchParams.get("sort") as SortKey) ?? "created_at"
  );
  const [sortAsc, setSortAsc] = useState(searchParams.get("dir") === "asc");

  useEffect(() => {
    fetch("/api/claim-workbench/claims")
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
        setClaims(j.claims);
      })
      .catch((e) => setError(String(e)));
  }, []);

  const filtered = useMemo(() => {
    if (!claims) return [];
    return claims.filter(
      (c) =>
        (!batchIds || batchIds.has(c.id)) &&
        (statusFilter === "all" || c.status === statusFilter) &&
        (severityFilter === "all" || c.severity_band === severityFilter) &&
        (fraudFilter === "all" || c.fraud_risk === fraudFilter)
    );
  }, [claims, batchIds, statusFilter, severityFilter, fraudFilter]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    arr.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      const cmp =
        typeof av === "number" && typeof bv === "number"
          ? av - bv
          : String(av).localeCompare(String(bv));
      return sortAsc ? cmp : -cmp;
    });
    return arr;
  }, [filtered, sortKey, sortAsc]);

  const kpis = useMemo(() => {
    const rows = filtered;
    const n = rows.length || 1;
    const stpRate = (rows.filter((c) => c.stp_eligible).length / n) * 100;
    const sevScores = rows.filter((c) => c.severity_score != null);
    const avgSeverity =
      sevScores.reduce((a, c) => a + Number(c.severity_score), 0) / (sevScores.length || 1);
    const times = rows.filter((c) => c.processing_time_ms != null);
    const avgTime =
      times.reduce((a, c) => a + Number(c.processing_time_ms), 0) / (times.length || 1);
    const fraudRate =
      (rows.filter((c) => c.fraud_risk === "MEDIUM" || c.fraud_risk === "HIGH").length / n) * 100;
    const openReserve = rows
      .filter((c) => c.status !== "Closed" && c.reserve_recommended != null)
      .reduce((a, c) => a + Number(c.reserve_recommended), 0);
    return { stpRate, avgSeverity, avgTime, fraudRate, openReserve };
  }, [filtered]);

  const perDay = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of filtered) {
      const day = c.created_at.slice(0, 10);
      counts.set(day, (counts.get(day) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([day, count]) => ({ day, count }));
  }, [filtered]);

  const options = (key: "status" | "severity_band" | "fraud_risk") =>
    Array.from(new Set((claims ?? []).map((c) => c[key]).filter(Boolean))) as string[];

  function toggleSort(key: SortKey) {
    if (key === sortKey) setSortAsc((a) => !a);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  }

  return (
    <>
      <AppHeader active="portfolio" />
      <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold">Portfolio Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Every claim processed, with live KPIs computed from real rows.
        </p>
      </div>

      {batchIds && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-[#0A7A8C]/30 bg-[#0A7A8C]/10 px-4 py-2.5 text-sm">
          <span className="flex items-center gap-2 font-medium text-[#0A7A8C] dark:text-[#5fd3e4]">
            <ListFilter className="size-4" aria-hidden />
            Batch worklist — {batchIds.size} claim{batchIds.size === 1 ? "" : "s"} from your last
            upload, sorted by severity
          </span>
          <button
            type="button"
            onClick={() => router.push("/portfolio")}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" aria-hidden />
            Clear
          </button>
        </div>
      )}

      {error && (
        <p className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}
      {!claims && !error && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden /> Loading claims…
        </p>
      )}

      {claims && (
        <>
          {/* KPI tiles */}
          <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
            <Tile label="STP rate" value={`${kpis.stpRate.toFixed(0)}%`} hint={`${filtered.length} claims`} />
            <Tile label="Avg severity" value={kpis.avgSeverity.toFixed(1)} hint="score / 10" />
            <Tile label="Avg processing" value={`${(kpis.avgTime / 1000).toFixed(0)}s`} hint="full pipeline" />
            <Tile label="Fraud flag rate" value={`${kpis.fraudRate.toFixed(0)}%`} hint="MEDIUM or HIGH" />
            <Tile label="Reserve outstanding" value={gbp(kpis.openReserve)} hint="recommended, open claims" />
          </div>

          {/* Claims per day */}
          <section className="mb-6 rounded-xl border bg-card p-4">
            <h2 className="mb-3 text-sm font-semibold">Claims processed per day</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={perDay} margin={{ top: 4, right: 8, bottom: 0, left: -24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 32% 91%)" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8 }}
                    labelFormatter={(d) => `Day: ${d}`}
                    formatter={(v) => [`${v} claims`, "processed"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#0A7A8C"
                    strokeWidth={2}
                    dot={{ r: 3, fill: "#0A7A8C" }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Filters */}
          <div className="mb-3 flex flex-wrap gap-2 text-sm">
            {(
              [
                ["Status", statusFilter, setStatusFilter, options("status")],
                ["Severity", severityFilter, setSeverityFilter, options("severity_band")],
                ["Fraud risk", fraudFilter, setFraudFilter, options("fraud_risk")],
              ] as const
            ).map(([label, value, set, opts]) => (
              <label key={label} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                {label}
                <select
                  value={value}
                  onChange={(e) => set(e.target.value)}
                  className="rounded-md border bg-background px-2 py-1 text-xs text-foreground"
                >
                  <option value="all">All</option>
                  {opts.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          {/* Claims table */}
          <div className="overflow-x-auto rounded-xl border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs text-muted-foreground">
                  {COLUMNS.map((col) => (
                    <th key={col.key} className="whitespace-nowrap px-3 py-2 font-medium">
                      <button
                        type="button"
                        onClick={() => toggleSort(col.key)}
                        className={cn(
                          "inline-flex items-center gap-1 hover:text-foreground",
                          sortKey === col.key && "text-foreground"
                        )}
                      >
                        {col.label}
                        <ArrowUpDown className="size-3" aria-hidden />
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.length === 0 && (
                  <tr>
                    <td colSpan={COLUMNS.length} className="px-3 py-6 text-center text-muted-foreground">
                      No claims match the current filters.
                    </td>
                  </tr>
                )}
                {sorted.map((c) => (
                  <tr key={c.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-xs">
                      <Link href={`/audit/${c.id}`} className="underline-offset-4 hover:underline">
                        {c.claim_ref}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-xs">{c.created_at.slice(0, 10)}</td>
                    <td className="whitespace-nowrap px-3 py-2">{c.claimant_name ?? "—"}</td>
                    <td className="px-3 py-2">{c.claim_type ?? "—"}</td>
                    <td className="px-3 py-2">{c.status}</td>
                    <td className="whitespace-nowrap px-3 py-2">
                      {c.severity_band ? <BandChip band={c.severity_band} /> : "—"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 tabular-nums">
                      {c.severity_score != null ? Number(c.severity_score).toFixed(1) : "—"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2">
                      {c.fraud_risk ? <BandChip band={c.fraud_risk} /> : "—"}
                    </td>
                    <td className="px-3 py-2">{c.stp_eligible == null ? "—" : c.stp_eligible ? "YES" : "NO"}</td>
                    <td className="whitespace-nowrap px-3 py-2 tabular-nums">
                      {c.reserve_recommended != null ? gbp(Number(c.reserve_recommended)) : "—"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2">{c.handler_team ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      </main>
    </>
  );
}
