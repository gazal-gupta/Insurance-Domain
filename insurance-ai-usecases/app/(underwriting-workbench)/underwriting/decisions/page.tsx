"use client";

import { useEffect, useMemo, useState } from "react";
import { buildBookKpis } from "@/lib/underwriting-workbench/stq/book-kpis";
import Link from "next/link";
import { ChevronRight, ChevronDown, ChevronUp, RefreshCw, Sparkles, Plus, Search, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import {
  MetricTile,
  RationaleBar,
  StatusPill,
  HumanCheckpoint,
  ProvenanceTag,
  type Provenance,
  type StatusTone,
} from "@/components/workbench/primitives";
import { STAGES, stageOf, BAND_ATTENTION, isOverridden, type BookRow, type StageKey } from "@/lib/underwriting-workbench/stq/book";

/**
 * The Decision Centre.
 *
 * One screen answering "what needs my judgement today", built from work the
 * pipeline has already prepared. Three regions, in the order an underwriter
 * reads them: what the book looks like, what is queued, and why the top item
 * is being recommended the way it is.
 *
 * Every figure arrives from the API already carrying its provenance, and the
 * tile refuses to render a number without one. That is the difference between
 * this and the concept it is modelled on, whose metrics are captioned
 * "illustrative" — a caption nobody reads at a distance of two metres in a
 * boardroom.
 */

interface Tile {
  label: string;
  value: string | null;
  detail: string;
  provenance: Provenance;
  unavailableReason?: string;
  footnote?: string;
}

interface QueueItem {
  id: string;
  href: string;
  title: string;
  ref: string;
  applicant: string;
  line: string;
  reasons: string[];
  value: string | null;
  valueLabel: string | null;
  status: { tone: StatusTone; label: string; title: string };
  age: string;
  synthetic: boolean;
}

interface Lead {
  ref: string;
  line: string;
  band: string;
  bands: { green: number; amber: number };
  complexityScore: number;
  dataQualityScore: number;
  verdict: string;
  autonomy: string;
  drivers: string[];
  components: { key: string; label: string; weight: number; score: number; rationale: string }[];
  checkpoints: string[];
  synthetic: boolean;
}

interface Payload {
  databaseConfigured: boolean;
  tiles: Tile[];
  queue: QueueItem[];
  lead: Lead | null;
  note: string;
}

const BAND_TONE: Record<string, StatusTone> = {
  GREEN: "good",
  AMBER: "warn",
  RED: "alert",
};

function greeting(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/**
 * Built from parts rather than from `toLocaleDateString`.
 *
 * The greeting and the date describe *the reader's* afternoon, so they are
 * rendered after mount: a server in one timezone and a browser in another
 * disagree about both, and the locale libraries disagree about the comma. That
 * mismatch made React re-render the header on every load, which is a flicker on
 * the first screen anybody sees.
 */
function stampFor(d: Date): string {
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`.toUpperCase();
}

interface BookPayload {
  databaseConfigured: boolean;
  rows: BookRow[];
  /** The property line's turnaround target, from Admin Studio. */
  tatTargetDays?: number;
  unavailable: string | null;
}

type SortKey = "ref" | "receivedAt" | "sumInsured" | "deadline";

const USER_NAME = "Gazal Gupta";
const DAY_MS = 24 * 60 * 60 * 1000;

function dateTime(iso: string): string {
  const d = new Date(iso);
  return `${d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}, ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
}

function sumInsured(n: number | null): string {
  if (n == null) return "—";
  if (n >= 1_000_000_000) return `£${(n / 1_000_000_000).toFixed(1)}bn`;
  if (n >= 1_000_000) return `£${(n / 1_000_000).toFixed(1)}m`;
  return `£${Math.round(n).toLocaleString("en-GB")}`;
}

/** Days from now to a date the broker wrote in prose; null when it will not parse. */
function daysUntil(text: string | null, now: number): number | null {
  if (!text) return null;
  const t = Date.parse(text);
  return Number.isNaN(t) ? null : Math.ceil((t - now) / DAY_MS);
}

const DOT: Record<string, string> = {
  info: "bg-wb-info",
  warn: "bg-wb-warn",
  good: "bg-wb-good",
  alert: "bg-wb-alert",
  unknown: "bg-wb-unknown",
};

export default function DecisionCentrePage() {
  const [data, setData] = useState<Payload | null>(null);
  const [book, setBook] = useState<BookPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [stage, setStage] = useState<StageKey | "all">("all");
  const [search, setSearch] = useState("");
  const [showSamples, setShowSamples] = useState(true);
  const [overriddenOnly, setOverriddenOnly] = useState(false);
  const [band, setBand] = useState<"all" | "GREEN" | "AMBER" | "RED">("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "receivedAt", dir: "desc" });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [dc, bk] = await Promise.all([
        fetch("/api/underwriting-workbench/decision-centre", { cache: "no-store" }),
        fetch("/api/underwriting-workbench/stq/book", { cache: "no-store" }),
      ]);
      const dcJson = await dc.json();
      if (!dc.ok) throw new Error(dcJson.error ?? `Request failed (${dc.status})`);
      setData(dcJson as Payload);
      const bkJson = await bk.json();
      if (!bk.ok) throw new Error(bkJson.error ?? `Request failed (${bk.status})`);
      setBook(bkJson as BookPayload);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  // Set on the client only: see stampFor above.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const nowMs = now?.getTime() ?? 0;

  const kpis = useMemo(() => buildBookKpis(book?.rows ?? [], nowMs || Date.now(), book?.tatTargetDays), [book, nowMs]);
  const allRows = (book?.rows ?? []).filter((r) => (showSamples || !r.synthetic) && (!overriddenOnly || isOverridden(r)));
  const overriddenCount = (book?.rows ?? []).filter((r) => (showSamples || !r.synthetic) && isOverridden(r)).length;

  // Counts follow the filters other than the stage itself, so a tab says how
  // many it would show if clicked rather than how many exist in total.
  const bySearchAndBand = allRows.filter((r) => {
    if (band !== "all" && r.band !== band) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [r.ref, r.insured, r.broker, r.line].some((v) => v?.toLowerCase().includes(q));
  });
  const counts: Record<string, number> = { all: bySearchAndBand.length };
  for (const st of STAGES) counts[st.key] = bySearchAndBand.filter((r) => r.stage === st.key).length;

  const rows = bySearchAndBand
    .filter((r) => stage === "all" || r.stage === stage)
    .sort((a, b) => {
      const dir = sort.dir === "asc" ? 1 : -1;
      const val = (r: BookRow): string | number | null =>
        sort.key === "ref" ? r.ref : sort.key === "sumInsured" ? r.sumInsured : sort.key === "deadline" ? (Date.parse(r.deadline ?? "") || null) : Date.parse(r.receivedAt);
      const av = val(a);
      const bv = val(b);
      // A missing value sorts last whichever way the column runs: an unknown
      // deadline is not the nearest one, and not the furthest either.
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      return av < bv ? -dir : av > bv ? dir : 0;
    });

  const stamp = now ? stampFor(now) : "";
  const firstName = USER_NAME.split(" ")[0];
  const sampleCount = (book?.rows ?? []).filter((r) => r.synthetic).length;

  function toggleSort(key: SortKey) {
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: key === "ref" ? "asc" : "desc" }));
  }

  function SortHead({ k, children, className }: { k: SortKey; children: React.ReactNode; className?: string }) {
    const active = sort.key === k;
    return (
      <th className={cn("px-2.5 py-3 text-left", className, className?.includes("pl-4") && "")} aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}>
        <button type="button" onClick={() => toggleSort(k)} className="inline-flex items-center gap-1 whitespace-nowrap uppercase tracking-wider hover:text-wb-hub-ink">
          {children}
          {active ? sort.dir === "asc" ? <ChevronUp className="size-3" aria-hidden /> : <ChevronDown className="size-3" aria-hidden /> : <ChevronDown className="size-3 opacity-30" aria-hidden />}
        </button>
      </th>
    );
  }

  return (
    <WorkbenchShell
      active="underwriting"
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="decisions"
      breadcrumb={["Operations", "Decision centre"]}
      counts={book ? { underwriting: counts.ready_for_review } : undefined}
      workspace={{ name: "Underwriting", scope: "Commercial Property · Cyber" }}
      user={{ name: USER_NAME, role: "Underwriter · signed in locally" }}
    >
      {/* --- Hero ------------------------------------------------------- */}
      <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-wb-hub to-wb-hub-deep px-8 py-7 text-wb-hub-ink shadow-sm">
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-wb-hub-muted">
          <span className="size-1.5 rounded-full bg-wb-hub-highlight" aria-hidden />
          Submission hub &middot; Decision centre
          {stamp && <span className="ml-2 font-medium normal-case tracking-normal opacity-80">{stamp}</span>}
        </p>
        <h1 className="mt-2 text-[34px] font-semibold leading-tight tracking-tight">
          {now ? greeting(now.getHours()) : "Welcome back"},{" "}
          <span className="text-wb-hub-highlight">{firstName}</span>
        </h1>
        <p className="mt-1 text-sm text-wb-hub-muted">From submission to decision: here&apos;s what needs your judgement today.</p>
      </section>

      {error && (
        <p className="mt-5 rounded-lg border border-wb-alert bg-wb-alert-surface px-4 py-3 text-sm text-wb-alert">{error}</p>
      )}

      {/* --- Submissions ------------------------------------------------- */}
      <section className="mt-5" aria-label="Submissions">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-wb-ink-muted" aria-hidden />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by case ID, insured or broker"
              aria-label="Search submissions"
              className="w-full rounded-lg border border-wb-line bg-wb-surface py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-1 focus:ring-wb-hub-link"
            />
          </label>
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-colors",
              filtersOpen || band !== "all" || !showSamples || overriddenOnly ? "border-wb-hub-link text-wb-hub-link" : "border-wb-line text-wb-ink-muted hover:text-wb-ink"
            )}
          >
            <SlidersHorizontal className="size-4" aria-hidden />
            Filters
          </button>
          <button
            onClick={() => void load()}
            className="inline-flex items-center gap-2 rounded-lg border border-wb-line bg-wb-surface px-3.5 py-2.5 text-sm font-medium text-wb-ink-muted transition-colors hover:text-wb-ink"
          >
            <RefreshCw className={cn("size-4", loading && "animate-spin")} aria-hidden />
            Refresh
          </button>
          <Link
            href="/underwriting/runs/new"
            className="inline-flex items-center gap-2 rounded-lg bg-wb-hub-link px-4 py-2.5 text-sm font-semibold text-wb-hub-ink transition-opacity hover:opacity-90"
          >
            <Plus className="size-4" aria-hidden />
            New submission
          </Link>
        </div>

        {filtersOpen && (
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border border-wb-line bg-wb-surface px-4 py-3 text-[13px]">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-wb-ink-muted">Attention needed</span>
              {(["all", "GREEN", "AMBER", "RED"] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBand(b)}
                  className={cn(
                    "rounded-full border px-3 py-1 font-medium transition-colors",
                    band === b ? "border-wb-hub-link bg-wb-hub-link text-wb-hub-ink" : "border-wb-line text-wb-ink-muted hover:text-wb-ink"
                  )}
                >
                  {b === "all" ? "Any" : BAND_ATTENTION[b]}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={showSamples} onChange={(e) => setShowSamples(e.target.checked)} className="size-4 accent-wb-hub-link" />
              <span>
                Include sample runs <span className="text-wb-ink-muted">({sampleCount})</span>
              </span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={overriddenOnly} onChange={(e) => setOverriddenOnly(e.target.checked)} className="size-4 accent-wb-hub-link" />
              <span>
                Overridden only <span className="text-wb-ink-muted">({overriddenCount})</span>
              </span>
            </label>
          </div>
        )}

        {/* Stage tabs: the stage names are the ones underwriters use, and each
            says how many it would show. */}
        <div className="mt-4 flex flex-wrap items-center gap-x-1 gap-y-2" role="tablist" aria-label="Stage">
          {([{ key: "all", label: "All cases", meaning: "Every submission in the book." }, ...STAGES] as { key: StageKey | "all"; label: string; meaning: string }[]).map((t) => {
            const active = stage === t.key;
            return (
              <button
                key={t.key}
                role="tab"
                aria-selected={active}
                title={t.meaning}
                onClick={() => setStage(t.key)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors",
                  active ? "border-wb-hub bg-wb-surface text-wb-ink shadow-sm" : "border-transparent text-wb-ink-muted hover:text-wb-ink"
                )}
              >
                {t.label}
                <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums", active ? "bg-wb-hub text-wb-hub-ink" : "bg-wb-unknown-surface text-wb-unknown")}>
                  {counts[t.key] ?? 0}
                </span>
              </button>
            );
          })}
          <span className="ml-auto text-xs text-wb-ink-muted">{rows.length} record{rows.length === 1 ? "" : "s"}</span>
        </div>

        <div className="mt-3 overflow-x-auto rounded-xl border border-wb-line bg-wb-surface">
          <table className="w-full min-w-[960px] border-collapse text-[13px]">
            <thead>
              <tr className="bg-wb-hub text-[11px] font-semibold text-wb-hub-muted">
                <SortHead k="ref" className="pl-4">Case ID</SortHead>
                <SortHead k="receivedAt">Received</SortHead>
                <th className="whitespace-nowrap px-2.5 py-3 text-left uppercase tracking-wider">Insured</th>
                <th className="whitespace-nowrap px-2.5 py-3 text-left uppercase tracking-wider">Broker</th>
                <SortHead k="sumInsured" className="text-right">Sum insured</SortHead>
                <th className="whitespace-nowrap px-2.5 py-3 text-left uppercase tracking-wider">Inception</th>
                <th className="whitespace-nowrap px-2.5 py-3 text-left uppercase tracking-wider">Attention</th>
                <th className="whitespace-nowrap px-2.5 py-3 pr-4 text-left uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-wb-line">
              {rows.map((r) => {
                const st = stageOf(r.state);
                const isNew = nowMs > 0 && nowMs - Date.parse(r.receivedAt) < DAY_MS;
                const due = daysUntil(r.deadline, nowMs);
                const open = st?.key === "in_progress" || st?.key === "awaiting_broker" || st?.key === "ready_for_review";
                return (
                  <tr key={r.id} className="transition-colors hover:bg-wb-canvas">
                    <td className="whitespace-nowrap py-3 pl-4 pr-2.5">
                      <Link href={`/underwriting/runs/${r.id}`} className="font-semibold text-wb-hub-link hover:underline">
                        {r.ref ?? `Run ${r.id}`}
                      </Link>
                      <span className="mt-1 flex gap-1">
                        {isNew && <span className="rounded bg-wb-hub-link px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-wb-hub-ink">New</span>}
                        {r.isRerun && <span className="rounded bg-wb-info-surface px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-wb-info">Re-run</span>}
                        {r.synthetic && <ProvenanceTag kind="synthetic" label="Sample" />}
                        {/* The quote-by column is hidden; an open case that is late or due this week still says so. */}
                        {open && due != null && due < 0 && (
                          <span className="rounded bg-wb-alert-surface px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-wb-alert" title={`Quote was due ${r.deadline}`}>Quote overdue</span>
                        )}
                        {open && due != null && due >= 0 && due <= 7 && (
                          <span className="rounded bg-wb-warn-surface px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-wb-warn" title={`Quote due ${r.deadline}`}>{due === 0 ? "Quote due today" : `Quote due in ${due}d`}</span>
                        )}
                        {r.overriddenFields.length > 0 && (
                          <span
                            className="rounded bg-wb-warn-surface px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-wb-warn"
                            title={`Values changed by an underwriter: ${r.overriddenFields.map((o) => `${o.label} (${o.by})`).join(", ")}`}
                          >
                            {r.overriddenFields.length} value{r.overriddenFields.length === 1 ? "" : "s"} overridden
                          </span>
                        )}
                        {r.decisionOverridden && (
                          <span className="rounded bg-wb-warn-surface px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-wb-warn" title="The underwriter decided differently from the workbench's recommendation">
                            Decision overridden
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-2.5 py-3 text-wb-ink-muted" title={new Date(r.receivedAt).toLocaleString("en-GB")}>{dateTime(r.receivedAt)}</td>
                    <td className="max-w-[145px] truncate px-2.5 py-3 font-medium" title={r.insured ?? undefined}>{r.insured ?? "—"}</td>
                    <td className="max-w-[105px] truncate px-2.5 py-3 text-wb-ink-muted" title={r.broker ?? undefined}>{r.broker ?? "—"}</td>
                    <td className="px-2.5 py-3 text-right tabular-nums">{sumInsured(r.sumInsured)}</td>
                    <td className="whitespace-nowrap px-2.5 py-3 text-wb-ink-muted">{r.inception ?? "—"}</td>
                    <td className="px-2.5 py-3">
                      {r.band ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span className={cn("size-2 rounded-full", r.band === "GREEN" ? "bg-wb-good" : r.band === "AMBER" ? "bg-wb-warn" : "bg-wb-alert")} aria-hidden />
                          {BAND_ATTENTION[r.band]}
                        </span>
                      ) : (
                        <span className="text-wb-unknown" title="Not triaged: the run did not reach that step.">Not triaged</span>
                      )}
                    </td>
                    <td className="py-3 pl-2.5 pr-4">
                      {st ? (
                        <span title={`${r.stateLabel}. ${st.meaning}`} className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-wb-canvas px-2.5 py-1 text-[12px] font-semibold">
                          <span className={cn("size-1.5 rounded-full", DOT[st.tone])} aria-hidden />
                          {st.label}
                        </span>
                      ) : (
                        <StatusPill tone="unknown" title="This run's state is not one the workbench recognises.">{r.stateLabel}</StatusPill>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 && (
            <p className="px-5 py-12 text-center text-sm text-wb-ink-muted">
              {loading
                ? "Loading…"
                : book?.unavailable
                  ? book.unavailable
                  : allRows.length === 0
                    ? "No submissions yet. Start one with New submission."
                    : "Nothing matches these filters."}
            </p>
          )}
        </div>
      </section>

      {/* --- The book at a glance: after the list, not before it. The list is
          what this screen is for; the tiles are the context for it. */}
      <h2 className="mt-8 text-[11px] font-semibold uppercase tracking-[0.14em] text-wb-ink-muted">The book at a glance</h2>
      <div className="mt-3 grid auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {(data?.tiles ?? []).map((tile) => (
          <MetricTile key={tile.label} {...tile} compact />
        ))}
        {!data &&
          [0, 1, 2, 3].map((i) => (
            <div key={i} className="h-[92px] animate-pulse rounded-xl border border-wb-line bg-wb-surface" />
          ))}
      </div>
      {kpis.groups.map((g) => (
        <div key={g.title} className="mt-4">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-wb-ink-muted">{g.title}</h3>
          <div className="mt-2 grid auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {g.tiles.map((t) => (
              <MetricTile key={t.label} {...t} compact />
            ))}
          </div>
        </div>
      ))}
      {kpis.basis === "synthetic" && (
        <p className="mt-2 text-xs text-wb-ink-muted">No real submissions yet, so these business figures are counted over the sample submissions and marked as such.</p>
      )}
      {data && <p className="mt-3 text-xs leading-relaxed text-wb-ink-muted">{data.note}</p>}

      {/* --- Why the top item is ranked where it is ------------------------ */}
      <div className="mt-6 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {data?.lead ? (
          <section className="overflow-hidden rounded-xl border border-wb-line bg-wb-surface">
            <header className="flex items-start gap-3 bg-wb-good-surface px-5 py-4">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-wb-surface">
                <Sparkles className="size-4 text-wb-good" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold leading-tight">Why the top item is ranked here</p>
                <p className="mt-0.5 text-xs text-wb-ink-muted">
                  {data.lead.ref} · {data.lead.line}
                </p>
              </div>
              <StatusPill tone={BAND_TONE[data.lead.band] ?? "unknown"}>{BAND_ATTENTION[data.lead.band as "GREEN" | "AMBER" | "RED"] ?? data.lead.band} attention</StatusPill>
            </header>
            <div className="px-5 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-wb-ink-muted">Prepared position</p>
              <p className="mt-1.5 text-[19px] font-semibold leading-snug">{data.lead.verdict}</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-wb-ink-muted">
                Complexity {data.lead.complexityScore} against thresholds {data.lead.bands.green}/{data.lead.bands.amber}, data quality{" "}
                {data.lead.dataQualityScore}/100. Autonomy: {data.lead.autonomy}.
              </p>
              <p className="mt-3 rounded-lg bg-wb-unknown-surface px-3 py-2 text-[11px] leading-relaxed text-wb-unknown">
                No model confidence is shown. These scores are computed in code from rule outcomes and are reproducible; a confidence
                percentage here would not be calibrated against anything.
              </p>
              <div className="mt-4 border-t border-wb-line pt-2">
                <p className="pb-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-wb-ink-muted">What drives the band</p>
                {data.lead.components.map((c) => (
                  <RationaleBar key={c.key} label={c.label} weightPct={c.weight} scorePct={c.score} rationale={c.rationale} />
                ))}
              </div>
              {data.lead.checkpoints.length > 0 && (
                <div className="mt-4 space-y-2">
                  {data.lead.checkpoints.map((c) => (
                    <HumanCheckpoint key={c}>{c}</HumanCheckpoint>
                  ))}
                </div>
              )}
              <Link
                href="/underwriting/runs/sample"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-wb-line px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-wb-canvas"
              >
                Open the full dossier
                <ChevronRight className="size-4" aria-hidden />
              </Link>
            </div>
          </section>
        ) : (
          <div className="rounded-xl border border-wb-line bg-wb-surface px-5 py-8 text-center text-sm text-wb-ink-muted">
            {loading ? "Loading…" : "No prepared recommendation to explain yet."}
          </div>
        )}

        {data && !data.databaseConfigured && (
          <div className="rounded-xl border border-wb-warn bg-wb-warn-surface px-5 py-4">
            <p className="text-[13px] font-semibold text-wb-warn">Runs are not being saved</p>
            <p className="mt-1 text-xs leading-relaxed text-wb-warn">
              No database is configured, so the list above cannot carry real work and the cycle-time figures have nothing to average. Run{" "}
              <code className="font-mono">npm run db:bundle</code> and apply <code className="font-mono">supabase/bundle.sql</code>, then{" "}
              <code className="font-mono">npm run check</code>.
            </p>
          </div>
        )}
      </div>
    </WorkbenchShell>
  );
}
