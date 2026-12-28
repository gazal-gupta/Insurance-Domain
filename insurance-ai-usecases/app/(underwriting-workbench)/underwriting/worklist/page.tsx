"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ListOrdered,
  ChevronRight,
  AlertTriangle,
  Clock,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/underwriting-workbench/panels/app-header";

interface LineMeta {
  id: string;
  label: string;
  shortLabel: string;
  accentColor: string;
}

interface RankedRow {
  id: number;
  rank: number;
  created_at: string;
  product_line: string;
  applicant_name: string | null;
  industry: string | null;
  appetite_decision: string;
  composite_score: number | null;
  suggested_premium_expected: number | null;
  routing_priority: string | null;
  routing_target: string | null;
  stq_eligible: boolean | null;
  actioned: boolean;
  rankReasons: string[];
  ageDays: number;
}

interface Summary {
  open: number;
  actioned: number;
  referrals: number;
  autoQuotable: number;
  stale: number;
  openPremium: number;
}

const STALE_AFTER_DAYS = 5;

const DECISION_STYLE: Record<string, string> = {
  Accept: "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  Refer: "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  Decline: "border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
};

const PRIORITY_STYLE: Record<string, string> = {
  Urgent: "border-red-400 bg-red-100 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-300",
  High: "border-amber-400 bg-amber-100 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300",
  Normal: "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
  Low: "border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400",
};

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border bg-card p-3">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="text-xl font-bold">{value}</p>
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

function Row({ row }: { row: RankedRow }) {
  const [open, setOpen] = useState(false);
  const stale = row.ageDays > STALE_AFTER_DAYS && !row.actioned;

  return (
    <li className={cn("rounded-xl border bg-card p-3", stale && "border-amber-300 dark:border-amber-900")}>
      <div className="flex flex-wrap items-start gap-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums">
          {row.rank}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold">{row.applicant_name ?? "Unnamed applicant"}</p>
            <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold", DECISION_STYLE[row.appetite_decision])}>
              {row.appetite_decision}
            </span>
            {row.routing_priority && row.routing_priority !== "Normal" && (
              <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold", PRIORITY_STYLE[row.routing_priority])}>
                {row.routing_priority}
              </span>
            )}
            {row.stq_eligible && (
              <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                auto-quotable
              </span>
            )}
            {stale && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400 bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300">
                <Clock className="size-3" aria-hidden />
                waiting {row.ageDays}d
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {row.industry ?? "industry not stated"} · {row.product_line} · composite{" "}
            {row.composite_score ?? "—"}/100
            {row.routing_target ? ` · routed to ${row.routing_target}` : ""}
          </p>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
          >
            <ChevronRight className={cn("size-3 transition-transform", open && "rotate-90")} aria-hidden />
            Why it ranks here
          </button>
          {open && (
            <ol className="mt-1 space-y-0.5 rounded-md border bg-muted p-2 text-[11px] text-muted-foreground">
              {row.rankReasons.map((r, i) => (
                <li key={i}>
                  <span className="mr-1.5 font-mono text-[10px] text-foreground">{i + 1}.</span>
                  {r}
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="shrink-0 text-right">
          <p className="text-sm font-semibold tabular-nums">
            {row.suggested_premium_expected != null
              ? row.suggested_premium_expected.toLocaleString("en-GB", { maximumFractionDigits: 0 })
              : "—"}
          </p>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">indicative</p>
          <Button asChild size="sm" variant="outline" className="mt-1.5">
            <Link href={`/underwriting/audit/${row.id}`}>
              Open
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </Button>
        </div>
      </div>
    </li>
  );
}

export default function WorklistPage() {
  const [lines, setLines] = useState<LineMeta[]>([]);
  const [lineId, setLineId] = useState<string | null>(null);
  const [rows, setRows] = useState<RankedRow[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [includeActioned, setIncludeActioned] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/underwriting-workbench/lines")
      .then((r) => r.json())
      .then((d) => setLines(d.lines ?? []))
      .catch(() => setLines([]));
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (lineId) params.set("line", lineId);
    if (includeActioned) params.set("includeActioned", "true");
    fetch(`/api/underwriting-workbench/worklist?${params}`)
      .then((r) => r.json())
      .then((d) => {
        setRows(d.worklist ?? []);
        setSummary(d.summary ?? null);
      })
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [lineId, includeActioned]);

  useEffect(load, [load]);

  return (
    <>
      <AppHeader active="worklist" />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-4">
          <h1 className="flex items-center gap-2 text-xl font-bold">
            <ListOrdered className="size-5 text-[#0891B2]" aria-hidden />
            Worklist
          </h1>
          <p className="text-sm text-muted-foreground">
            Processed submissions ranked by what needs an underwriter next, rather than by arrival date. The
            ordering is computed in code from the pipeline&apos;s own outputs — routing priority, appetite
            decision, auto-quote eligibility, indicative premium and age — so every position has a stated reason.
          </p>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setLineId(null)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                lineId === null ? "bg-foreground text-background" : "hover:bg-muted"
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
                  "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                  lineId === l.id ? "text-white" : "hover:bg-muted"
                )}
                style={lineId === l.id ? { backgroundColor: l.accentColor, borderColor: l.accentColor } : undefined}
              >
                {l.shortLabel}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={includeActioned}
              onChange={(e) => setIncludeActioned(e.target.checked)}
              className="size-3.5"
            />
            Show submissions already decided
          </label>
        </div>

        {summary && (
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            <Stat label="Open" value={String(summary.open)} />
            <Stat label="Referrals" value={String(summary.referrals)} hint="need judgement" />
            <Stat label="Auto-quotable" value={String(summary.autoQuotable)} hint="no manual step" />
            <Stat label="Waiting >5d" value={String(summary.stale)} hint="escalated" />
            <Stat
              label="Open premium"
              value={summary.openPremium.toLocaleString("en-GB", { maximumFractionDigits: 0 })}
              hint="indicative, open only"
            />
          </div>
        )}

        {loading && <p className="text-sm text-muted-foreground">Loading…</p>}

        {!loading && rows.length === 0 && (
          <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">
            <p>Nothing in the queue{lineId ? " for this line" : ""}.</p>
            <p className="text-xs">
              Process a submission from the Workbench and it will appear here, ranked against everything else
              waiting.
            </p>
          </div>
        )}

        {!loading && rows.length > 0 && (
          <>
            <ul className="space-y-2">
              {rows.map((r) => (
                <Row key={r.id} row={r} />
              ))}
            </ul>

            <p className="mt-4 flex items-start gap-1.5 rounded-xl border border-dashed p-3 text-xs text-muted-foreground">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <span>
                Ranking precedence, applied in this order: whether anything is required at all (decided work and
                declines sink), then routing priority, then anything waiting more than {STALE_AFTER_DAYS} days
                within that priority band, then the action required (referral before manual quote before
                auto-quotable), then indicative premium, then oldest first. Declines sink because routing sends
                every one to the chief underwriting officer at High priority — without that rule they would
                permanently occupy the top of the queue; an appeal arrives through referral routing instead. A
                submission counts as decided only once an underwriter records a real decision — seeded test rows
                never mark work as handled.
              </span>
            </p>
          </>
        )}
      </main>
    </>
  );
}
