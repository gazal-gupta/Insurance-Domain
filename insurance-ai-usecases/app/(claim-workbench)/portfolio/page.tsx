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

// Aggregates computed in the database over the whole filtered set
// (fnol_portfolio_summary), independent of which page is on screen.
interface PortfolioSummary {
  total: number;
  stp_count: number;
  avg_severity: number | null;
  avg_processing_ms: number | null;
  fraud_flag_count: number;
  open_reserve: number;
  per_day: { day: string; count: number }[];
  options: { status: string[]; severity_band: string[]; fraud_risk: string[] };
}

const PAGE_SIZE = 50;
const EMPTY_PER_DAY: { day: string; count: number }[] = [];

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

  const idsParam = useMemo(() => (batchIds ? Array.from(batchIds).join(",") : ""), [batchIds]);

  const [claims, setClaims] = useState<ClaimRow[] | null>(null);
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilterRaw] = useState("all");
  const [severityFilter, setSeverityFilterRaw] = useState("all");
  const [fraudFilter, setFraudFilterRaw] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>(
    (searchParams.get("sort") as SortKey) ?? "created_at"
  );
  const [sortAsc, setSortAsc] = useState(searchParams.get("dir") === "asc");
  const [page, setPage] = useState(1);

  // Any change to what is being listed goes back to the first page.
  const setStatusFilter = (v: string) => { setStatusFilterRaw(v); setPage(1); };
  const setSeverityFilter = (v: string) => { setSeverityFilterRaw(v); setPage(1); };
  const setFraudFilter = (v: string) => { setFraudFilterRaw(v); setPage(1); };

  // Filtering, sorting, paging and the KPI aggregates all run in the
  // database; the browser only ever holds one page of rows. A superseded
  // request is aborted so a slow response can never overwrite a newer one.
  useEffect(() => {
    const controller = new AbortController();
    const qs = new URLSearchParams({
      sort: sortKey,
      dir: sortAsc ? "asc" : "desc",
      page: String(page),
      pageSize: String(PAGE_SIZE),
    });
    if (statusFilter !== "all") qs.set("status", statusFilter);
    if (severityFilter !== "all") qs.set("severity", severityFilter);
    if (fraudFilter !== "all") qs.set("fraud", fraudFilter);
    if (idsParam) qs.set("ids", idsParam);

    setLoading(true);
    fetch(`/api/claim-workbench/claims?${qs}`, { signal: controller.signal })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
        setClaims(j.claims);
        setSummary(j.summary);
        setTotal(j.total);
        setError(null);
        setLoading(false);
      })
      .catch((e) => {
        if (controller.signal.aborted) return;
        setError(String(e));
        setLoading(false);
      });
    return () => controller.abort();
  }, [statusFilter, severityFilter, fraudFilter, sortKey, sortAsc, page, idsParam]);

  const kpis = useMemo(() => {
    const n = summary?.total || 1;
    return {
      stpRate: ((summary?.stp_count ?? 0) / n) * 100,
      avgSeverity: Number(summary?.avg_severity ?? 0),
      avgTime: Number(summary?.avg_processing_ms ?? 0),
      fraudRate: ((summary?.fraud_flag_count ?? 0) / n) * 100,
      openReserve: Number(summary?.open_reserve ?? 0),
    };
  }, [summary]);

  const perDay = summary?.per_day ?? EMPTY_PER_DAY;
  const filteredCount = summary?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const options = (key: "status" | "severity_band" | "fraud_risk") => summary?.options[key] ?? [];

  function toggleSort(key: SortKey) {
    if (key === sortKey) setSortAsc((a) => !a);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
    setPage(1);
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
            <Tile label="STP rate" value={`${kpis.stpRate.toFixed(0)}%`} hint={`${filteredCount} claims`} />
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
                {claims.length === 0 && (
                  <tr>
                    <td colSpan={COLUMNS.length} className="px-3 py-6 text-center text-muted-foreground">
                      No claims match the current filters.
                    </td>
                  </tr>
                )}
                {claims.map((c) => (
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

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-2">
              {total === 0
                ? "0 claims"
                : `${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, total)} of ${total} claims`}
              {loading && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
            </span>
            {pageCount > 1 && (
              <span className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="rounded-md border px-2 py-1 font-medium text-foreground hover:bg-muted disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="tabular-nums">
                  Page {page} of {pageCount}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                  disabled={page >= pageCount}
                  className="rounded-md border px-2 py-1 font-medium text-foreground hover:bg-muted disabled:opacity-50"
                >
                  Next
                </button>
              </span>
            )}
          </div>
        </>
      )}
      </main>
    </>
  );
}
