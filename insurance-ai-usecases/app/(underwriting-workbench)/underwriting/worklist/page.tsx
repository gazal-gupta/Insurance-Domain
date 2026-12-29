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
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import { useRequestSignal, isAbortError } from "@/components/underwriting-workbench/use-request-signal";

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

// Role tokens, not Tailwind's palette: "good" and "alert" mean the same thing
// on every screen here, and emerald-300 means it on this one only.
const DECISION_STYLE: Record<string, string> = {
  Accept: "border-wb-good bg-wb-good-surface text-wb-good",
  Refer: "border-wb-warn bg-wb-warn-surface text-wb-warn",
  Decline: "border-wb-alert bg-wb-alert-surface text-wb-alert",
};

const PRIORITY_STYLE: Record<string, string> = {
  Urgent: "border-wb-alert bg-wb-alert-surface text-wb-alert",
  High: "border-wb-warn bg-wb-warn-surface text-wb-warn",
  Normal: "border-wb-line bg-wb-canvas text-wb-ink-muted",
  Low: "border-wb-line bg-wb-canvas text-wb-ink-muted",
};

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border bg-wb-surface p-3">
      <p className="text-[11px] uppercase tracking-wide text-wb-ink-muted">{label}</p>
      <p className="text-xl font-bold">{value}</p>
      {hint && <p className="text-[11px] text-wb-ink-muted">{hint}</p>}
    </div>
  );
}

function Row({ row }: { row: RankedRow }) {
  const [open, setOpen] = useState(false);
  const stale = row.ageDays > STALE_AFTER_DAYS && !row.actioned;

  return (
    <li className={cn("rounded-xl border bg-wb-surface p-3", stale && "border-wb-line bg-wb-canvas text-wb-ink-muted")}>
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
              <span className="rounded-full border border-wb-line bg-wb-canvas px-2 py-0.5 text-[10px] font-semibold text-wb-ink-muted">
                auto-quotable
              </span>
            )}
            {stale && (
              <span className="inline-flex items-center gap-1 rounded-full border border-wb-line bg-wb-canvas px-2 py-0.5 text-[10px] font-semibold text-wb-ink-muted">
                <Clock className="size-3" aria-hidden />
                waiting {row.ageDays}d
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-wb-ink-muted">
            {row.industry ?? "industry not stated"} · {row.product_line} · composite{" "}
            {row.composite_score ?? "—"}/100
            {row.routing_target ? ` · routed to ${row.routing_target}` : ""}
          </p>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-wb-ink-muted hover:text-wb-ink"
          >
            <ChevronRight className={cn("size-3 transition-transform", open && "rotate-90")} aria-hidden />
            Why it ranks here
          </button>
          {open && (
            <ol className="mt-1 space-y-0.5 rounded-md border bg-wb-canvas p-2 text-[11px] text-wb-ink-muted">
              {row.rankReasons.map((r, i) => (
                <li key={i}>
                  <span className="mr-1.5 font-mono text-[10px] text-wb-ink">{i + 1}.</span>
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
          <p className="text-[10px] uppercase tracking-wide text-wb-ink-muted">indicative</p>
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
  const [openTruncated, setOpenTruncated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/underwriting-workbench/lines")
      .then((r) => r.json())
      .then((d) => setLines(d.lines ?? []))
      .catch(() => setLines([]));
  }, []);

  const nextSignal = useRequestSignal();

  const load = useCallback(() => {
    // Supersedes any request still in flight, so switching filters quickly
    // cannot leave an older, slower response on screen.
    const signal = nextSignal();
    setLoading(true);
    const params = new URLSearchParams();
    if (lineId) params.set("line", lineId);
    if (includeActioned) params.set("includeActioned", "true");
    fetch(`/api/underwriting-workbench/worklist?${params}`, { signal })
      .then((r) => r.json())
      .then((d) => {
        setRows(d.worklist ?? []);
        setSummary(d.summary ?? null);
        setOpenTruncated(Boolean(d.openTruncated));
      })
      .catch((e) => {
        if (!isAbortError(e)) setRows([]);
      })
      // A superseded request must not clear the spinner its replacement set.
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });
  }, [lineId, includeActioned, nextSignal]);

  useEffect(load, [load]);

  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Operations", "Worklist"]}
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="worklist"
      workspace={{ name: "Underwriting", scope: "Commercial Property · Cyber" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="mx-auto max-w-5xl">
        <div className="mb-4">
          <h1 className="flex items-center gap-2 text-[26px] font-semibold tracking-tight">
            <ListOrdered className="size-6 text-wb-ink-muted" aria-hidden />
            Worklist
          </h1>
          <p className="text-sm text-wb-ink-muted">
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
                lineId === null ? "bg-foreground text-background" : "hover:bg-wb-canvas"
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
                  lineId === l.id
                  ? "border-wb-accent bg-wb-accent text-wb-accent-ink"
                  : "border-wb-line hover:bg-wb-canvas"
                )}
              >
                {l.shortLabel}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-1.5 text-xs text-wb-ink-muted">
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

        {/* The queue is capped, and says so. The longest-waiting work is what
            is kept, so a truncated queue never hides the items most at risk
            of being forgotten. */}
        {openTruncated && (
          <p className="mb-3 flex items-start gap-1.5 rounded-xl border border-wb-warn bg-wb-warn-surface p-3 text-xs text-wb-warn">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <span>
              More open submissions exist than are ranked here. The longest-waiting are included; the newest
              arrivals are not shown yet. Filter by product line to narrow the queue.
            </span>
          </p>
        )}

        {loading && <p className="text-sm text-wb-ink-muted">Loading…</p>}

        {!loading && rows.length === 0 && (
          <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-4 text-center text-sm text-wb-ink-muted">
            <p>Nothing in the queue{lineId ? " for this line" : ""}.</p>
            <p className="text-xs">
              Run a submission and it will appear here, ranked against everything else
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

            <p className="mt-4 flex items-start gap-1.5 rounded-xl border border-dashed p-3 text-xs text-wb-ink-muted">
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
      </div>
    </WorkbenchShell>
  );
}
