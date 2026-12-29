"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, GitCompare, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import { Panel, StatusPill } from "@/components/workbench/primitives";
import { stateLabel } from "@/lib/underwriting-workbench/stq/state";
import type { RunDiff } from "@/lib/underwriting-workbench/stq/run-diff";

/**
 * What changed between two runs of one submission.
 *
 * The ledger keeps both runs when a broker sends the document they left out,
 * and this is the screen that reads them side by side. Two things it will not
 * do: show a value neither run established as a movement to zero, and put a
 * finding that is still failing in the same list as one that was fixed.
 */

function money(n: number | null): string {
  return n == null ? "—" : `£${Math.round(n).toLocaleString("en-GB")}`;
}

function when(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${d.toLocaleString("en-GB", { month: "short" })} ${d.getFullYear()}, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function Moved({
  label,
  delta,
  format = (v: unknown) => String(v),
}: {
  label: string;
  delta: { before: unknown; after: unknown; changed: boolean; notEstablished: string | null };
  format?: (v: unknown) => string;
}) {
  return (
    <div className="border-b border-wb-line py-2.5 last:border-0">
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-wb-ink-muted">{label}</p>
      {delta.notEstablished ? (
        // Not a zero and not "unchanged": there was nothing to compare.
        <p className="mt-1 text-xs text-wb-ink-muted">{delta.notEstablished}</p>
      ) : delta.changed ? (
        <p className="mt-1 flex items-center gap-2 text-[13px] font-semibold">
          <span className="text-wb-ink-muted">{format(delta.before)}</span>
          <ArrowRight className="size-3.5 text-wb-ink-muted" aria-hidden />
          <span>{format(delta.after)}</span>
        </p>
      ) : (
        <p className="mt-1 text-[13px]">
          {format(delta.after)} <span className="text-xs text-wb-ink-muted">· unchanged</span>
        </p>
      )}
    </div>
  );
}

function FindingList({
  title,
  tone,
  findings,
  empty,
}: {
  title: string;
  tone: "good" | "alert" | "warn";
  findings: { rule_id: string; rule_text: string; severity: string; detail: string }[];
  empty: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <StatusPill tone={tone}>{findings.length}</StatusPill>
        <p className="text-[13px] font-semibold">{title}</p>
      </div>
      {findings.length === 0 ? (
        <p className="mt-2 text-xs text-wb-ink-muted">{empty}</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {findings.map((f) => (
            <li key={f.rule_id} className="rounded-lg border border-wb-line px-3 py-2">
              {/* The rule's own words, never its code alone. */}
              <p className="text-xs font-medium leading-relaxed">{f.rule_text}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-wb-ink-muted">{f.detail}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CompareInner() {
  const params = useSearchParams();
  const ref = params.get("ref");
  const a = params.get("a");
  const b = params.get("b");

  const [diff, setDiff] = useState<RunDiff | null>(null);
  const [unavailable, setUnavailable] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const query = ref ? `ref=${encodeURIComponent(ref)}` : `a=${a}&b=${b}`;
      const res = await fetch(`/api/underwriting-workbench/stq/compare?${query}`, { cache: "no-store" });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status}).`);
      setDiff(body.diff ?? null);
      setUnavailable(body.unavailable ?? null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [ref, a, b]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <div>
        <h1 className="flex items-center gap-2 text-[26px] font-semibold tracking-tight">
          <GitCompare className="size-6 text-wb-ink-muted" aria-hidden />
          What changed
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-wb-ink-muted">
          Two runs of one submission, read side by side. Both are kept when a broker replies, because the answer to
          &quot;what changed when the report arrived&quot; cannot come from a row that was overwritten.
        </p>
      </div>

      {loading && !diff && !unavailable && <p className="mt-6 text-sm text-wb-ink-muted">Reading both runs…</p>}

      {error && (
        <p className="mt-5 rounded-lg border border-wb-alert bg-wb-alert-surface px-4 py-3 text-sm text-wb-alert">
          {error}
        </p>
      )}

      {unavailable && (
        <p className="mt-5 rounded-lg border border-wb-warn bg-wb-warn-surface px-4 py-3 text-sm leading-relaxed text-wb-warn">
          {unavailable}
        </p>
      )}

      {diff && (
        <div className="mt-6 space-y-5">
          <Panel
            title={diff.insured ?? diff.submissionRef}
            subtitle={`${diff.submissionRef} · run ${diff.older.id} compared with run ${diff.newer.id}`}
            right={
              diff.hoursBetween != null ? (
                <StatusPill tone="info">{diff.hoursBetween}h apart</StatusPill>
              ) : undefined
            }
          >
            <div className="space-y-4 px-5 py-4">
              <div className="grid gap-3 sm:grid-cols-2">
                {[diff.older, diff.newer].map((side, i) => (
                  <Link
                    key={side.id}
                    href={`/underwriting/runs/${side.id}`}
                    className="rounded-xl border border-wb-line bg-wb-canvas px-4 py-3 transition-colors hover:bg-wb-surface"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-wb-ink-muted">
                      {i === 0 ? "First assessment" : "After the reply"}
                    </p>
                    <p className="mt-1 text-[13px] font-semibold">{when(side.createdAt)}</p>
                    <p className="mt-0.5 text-xs text-wb-ink-muted">{stateLabel(side.state)}</p>
                  </Link>
                ))}
              </div>

              {/* Derived from the fields below, so a comparison that found
                  nothing says nothing. */}
              <ul className="space-y-1.5">
                {diff.headline.map((h) => (
                  <li key={h} className="text-sm leading-relaxed">
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          </Panel>

          {(diff.documentsAdded.length > 0 || diff.documentsRemoved.length > 0) && (
            <Panel title="Documents" subtitle="What the second run had that the first did not.">
              <ul className="space-y-1.5 px-5 py-4">
                {diff.documentsAdded.map((d) => (
                  <li key={d} className="flex items-center gap-2 text-xs">
                    <Plus className="size-3.5 text-wb-good" aria-hidden />
                    <span className="font-mono">{d}</span>
                  </li>
                ))}
                {diff.documentsRemoved.map((d) => (
                  <li key={d} className="flex items-center gap-2 text-xs">
                    <Minus className="size-3.5 text-wb-alert" aria-hidden />
                    <span className="font-mono">{d}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <Panel title="Findings" subtitle="Cleared, still open, and newly raised — three different things.">
            <div className="grid gap-5 px-5 py-4 lg:grid-cols-3">
              <FindingList
                title="Cleared"
                tone="good"
                findings={diff.findingsResolved}
                empty="Nothing the first run raised has been resolved."
              />
              <FindingList
                title="Still open"
                tone="alert"
                findings={diff.findingsPersisting}
                empty="Nothing carried over."
              />
              <FindingList
                title="Newly raised"
                tone="warn"
                findings={diff.findingsNew}
                empty="The second run raised nothing new."
              />
            </div>
          </Panel>

          <div className="grid gap-5 lg:grid-cols-2">
            <Panel title="The position" subtitle="Every figure that could be compared, and every one that could not.">
              <div className="px-5 py-2">
                <Moved label="Validation verdict" delta={diff.verdict} />
                <Moved label="Data quality" delta={diff.dataQuality} format={(v) => `${v}/100`} />
                <Moved label="Triage band" delta={diff.triageBand} />
                <Moved label="Complexity" delta={diff.complexity} format={(v) => `${v}/100`} />
                <Moved label="Autonomy" delta={diff.autonomy} />
                <Moved label="Compliance" delta={diff.compliance} />
                <Moved label="Dossier completeness" delta={diff.completeness} />
              </div>
            </Panel>

            <Panel title="Appetite and price" subtitle="The half a model contributes to, where one was reachable.">
              <div className="px-5 py-2">
                <Moved label="Appetite" delta={diff.appetite} />
                <Moved label="Composite score" delta={diff.composite} format={(v) => `${v}/100`} />
                <Moved
                  label="Indicative premium"
                  delta={diff.premium}
                  format={(v) => money(typeof v === "number" ? v : null)}
                />

                {diff.dimensionMoves.length > 0 && (
                  <div className="py-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-wb-ink-muted">
                      Scores that moved
                    </p>
                    <ul className="mt-2 space-y-1.5">
                      {diff.dimensionMoves.map((m) => (
                        <li key={m.dimension} className="flex items-center justify-between gap-2 text-xs">
                          <span>
                            {m.dimension.replace(/_/g, " ")}
                            {m.anchored && <span className="ml-1.5 text-wb-ink-muted">· computed in code</span>}
                          </span>
                          <span className={cn("font-semibold tabular-nums", m.delta > 0 ? "text-wb-good" : "text-wb-alert")}>
                            {m.before} → {m.after} ({m.delta > 0 ? "+" : ""}
                            {m.delta})
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </Panel>
          </div>
        </div>
      )}
    </>
  );
}

export default function ComparePage() {
  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Operations", "Transaction ledger", "What changed"]}
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="runs"
      workspace={{ name: "Underwriting", scope: "Commercial Property · Cyber" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <Suspense fallback={<p className="text-sm text-wb-ink-muted">Loading…</p>}>
        <CompareInner />
      </Suspense>
    </WorkbenchShell>
  );
}
