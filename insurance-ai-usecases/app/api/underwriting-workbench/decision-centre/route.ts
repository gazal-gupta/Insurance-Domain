import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { LIVE_SAMPLE_PACK, getSamplePack } from "@/lib/underwriting-workbench/stq/sample-pack";
import { buildSampleContext } from "@/lib/underwriting-workbench/stq/sample-run";
import { runValidation } from "@/lib/underwriting-workbench/stq/validation";
import { runTriage } from "@/lib/underwriting-workbench/stq/triage";
import { isAwaitingDecision } from "@/lib/underwriting-workbench/stq/state";
import { getStqProfile } from "@/lib/underwriting-workbench/stq/profiles/registry";
import { loadObservedBaseline, mergeBaseline } from "@/lib/underwriting-workbench/stq/baseline-store";
import { computeDecisionStats, type DecisionStatRow } from "@/lib/underwriting-workbench/stq/decision-stats";
import type { Provenance } from "@/components/workbench/primitives";

export const dynamic = "force-dynamic";

/**
 * Everything the Decision Centre shows, assembled in one call.
 *
 * The screen this feeds is modelled on a product concept whose own figures are
 * captioned "illustrative workbench metric". None of them are reproduced here.
 * Every number below is either measured from saved runs, measured from the
 * shipped sample pack and labelled synthetic, a configured assumption, or
 * explicitly unavailable with the reason — and the tile component refuses to
 * render without that label.
 *
 * Two things the concept shows that this deliberately does not:
 *
 *  - **A model confidence percentage.** Nothing in this pipeline produces a
 *    calibrated confidence, and a number that looks calibrated but is not is
 *    worse than none — it is the figure a reviewer would lean on. The
 *    equivalent slot carries the data quality score and triage band, both
 *    computed in code from rule outcomes, both reproducible.
 *  - **An unqualified AI acceptance rate.** It is computed now that decisions
 *    are captured, but only from decisions on real runs, only once there are
 *    enough of them to mean anything, and never by treating an unreviewed run
 *    as an agreement.
 */

const SAMPLE_PACK = LIVE_SAMPLE_PACK;

type Tone = "good" | "warn" | "alert" | "info" | "unknown";

interface QueueItem {
  id: string;
  href: string;
  title: string;
  ref: string;
  applicant: string;
  line: string;
  /** Why this row sits where it does. Computed, never a model's opinion. */
  reasons: string[];
  value: string | null;
  valueLabel: string | null;
  status: { tone: Tone; label: string; title: string };
  age: string;
  synthetic: boolean;
}

interface Tile {
  label: string;
  value: string | null;
  detail: string;
  provenance: Provenance;
  unavailableReason?: string;
  footnote?: string;
}

interface RunRow {
  id: number;
  created_at: string;
  submission_ref: string | null;
  product_line: string;
  state: string | null;
  validation_verdict: string | null;
  data_quality_score: number | null;
  complexity_score: number | null;
  triage_band: string | null;
  appetite_decision: string | null;
  quote_status: string | null;
  suggested_premium_expected: number | null;
  total_machine_ms: number | null;
  ai_assisted_minutes: number | null;
  baseline_manual_minutes: number | null;
  baseline_is_assumption: boolean | null;
  reduction_pct: number | null;
  is_synthetic: boolean;
}

function money(n: number | null | undefined, currency = "£"): string | null {
  if (n == null) return null;
  if (n >= 1_000_000) return `${currency}${(n / 1_000_000).toFixed(1)}m`;
  if (n >= 1_000) return `${currency}${Math.round(n / 1_000)}k`;
  return `${currency}${Math.round(n)}`;
}

function age(iso: string): string {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (mins < 60) return `${mins}m`;
  if (mins < 60 * 24) return `${Math.round(mins / 60)}h`;
  return `${Math.round(mins / (60 * 24))}d`;
}

/** Band and verdict decide the tone. Nothing here is a judgement call. */
function statusFor(run: RunRow): { tone: Tone; label: string; title: string } {
  if (run.validation_verdict === "Needs human review") {
    return {
      tone: "alert",
      label: "Needs human review",
      title: "A critical validation rule failed. The pack contradicts itself or is missing something required.",
    };
  }
  if (run.quote_status === "blocked" || run.appetite_decision === "Decline") {
    return { tone: "alert", label: "Blocked", title: "A compliance check blocks the quote, or the risk falls outside appetite." };
  }
  if (run.triage_band === "RED") {
    return { tone: "alert", label: "Referral", title: "Complexity score is above the amber threshold: this needs a senior underwriter." };
  }
  if (run.triage_band === "AMBER") {
    return { tone: "warn", label: "Awaiting approval", title: "Prepared by the pipeline and waiting on an underwriter's confirmation." };
  }
  if (run.triage_band === "GREEN") {
    return { tone: "good", label: "Auto-quotable", title: "Within appetite and authority, with no failing critical rule." };
  }
  return { tone: "unknown", label: "Not assessed", title: "The run did not complete far enough to carry a band." };
}

function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((s, v) => s + v, 0) / values.length;
}

export async function GET() {
  const configured = isSupabaseConfigured();

  let rows: RunRow[] = [];
  if (configured) {
    const { data, error } = await supabaseAdmin
      .from("uw_stq_runs")
      .select(
        "id, created_at, submission_ref, product_line, state, validation_verdict, data_quality_score, complexity_score, triage_band, appetite_decision, quote_status, suggested_premium_expected, total_machine_ms, ai_assisted_minutes, baseline_manual_minutes, baseline_is_assumption, reduction_pct, is_synthetic"
      )
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) return Response.json({ error: error.message }, { status: 500 });
    rows = (data ?? []) as RunRow[];
  }

  const real = rows.filter((r) => !r.is_synthetic);
  const synthetic = rows.filter((r) => r.is_synthetic);

  // What underwriters did about the recommendations. Silence is not agreement,
  // so an unreviewed run never enters this — see decision-stats.ts.
  let decisionStats = computeDecisionStats([], 0);
  if (configured) {
    const { data: decisionRows } = await supabaseAdmin
      .from("uw_stq_decisions")
      .select("stq_run_id, decision, override_flag, ai_recommendation, uw_stq_runs!inner(is_synthetic, triage_band)")
      .limit(2000);

    const decidedRealRuns = new Set<number>();
    const statRows: DecisionStatRow[] = (decisionRows ?? []).map((r) => {
      const run = (Array.isArray(r.uw_stq_runs) ? r.uw_stq_runs[0] : r.uw_stq_runs) as
        | { is_synthetic: boolean; triage_band: string | null }
        | undefined;
      const isSynthetic = run?.is_synthetic ?? false;
      if (!isSynthetic) decidedRealRuns.add(r.stq_run_id as number);
      return {
        decision: r.decision as string,
        override_flag: Boolean(r.override_flag),
        ai_recommendation: (r.ai_recommendation as string) ?? null,
        is_synthetic: isSynthetic,
        triage_band: run?.triage_band ?? null,
      };
    });

    const positioned = real.filter((r) => r.triage_band != null).length;
    decisionStats = computeDecisionStats(statRows, Math.max(0, positioned - decidedRealRuns.size));
  }
  // Statistics come from real runs when there are any. Mixing in runs against
  // the authored sample pack would let a demo move the saving reported for
  // real broker traffic, which is the one figure a CXO would act on.
  const statsSet = real.length > 0 ? real : synthetic;
  const statsProvenance: Provenance =
    real.length > 0 ? "observed" : synthetic.length > 0 ? "synthetic" : "unavailable";

  // --- The lead recommendation ---------------------------------------------
  // With no saved runs there is still something true to show: the shipped pack
  // put through the deterministic layers. No model, no database, and every
  // figure traceable to a document in the pack. It is labelled synthetic.
  let lead: {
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
  } | null = null;

  let sampleQueueItem: QueueItem | null = null;

  try {
    const ctx = await buildSampleContext({ packRef: SAMPLE_PACK, lineId: getSamplePack(SAMPLE_PACK).lineId });
    const validation = runValidation(ctx);
    const triage = runTriage(ctx, validation);

    // The checkpoints are the findings that actually stop the workbench, with
    // the rule's full text — never a bare code, which tells nobody anything.
    const checkpoints = validation.findings
      .filter((f) => f.status === "fail" && (f.severity === "critical" || f.severity === "major"))
      .slice(0, 3)
      .map((f) => `${f.rule_text} — ${f.detail}`);

    lead = {
      ref: SAMPLE_PACK,
      line: ctx.line.label,
      band: triage.band,
      bands: triage.bands,
      complexityScore: triage.complexityScore,
      dataQualityScore: validation.dataQualityScore,
      verdict: validation.verdict,
      autonomy: triage.autonomy,
      drivers: triage.drivers,
      components: triage.components.map((c) => ({
        key: c.key,
        label: c.label,
        weight: Math.round(c.weight * 100),
        score: Math.round(c.score),
        rationale: c.rationale,
      })),
      checkpoints,
      synthetic: true,
    };

    sampleQueueItem = {
      id: `sample-${SAMPLE_PACK}`,
      href: "/underwriting/runs/sample",
      title: "Submission triage review",
      ref: SAMPLE_PACK,
      applicant: ctx.extraction.applicant_name ?? "Sample submission pack",
      line: ctx.line.label,
      reasons: triage.drivers,
      value: null,
      valueLabel: null,
      status: {
        tone: validation.verdict === "Needs human review" ? "alert" : "warn",
        label: validation.verdict,
        title: `${validation.counts.critical} critical, ${validation.counts.major} major findings across ${validation.counts.passed} passing rules.`,
      },
      age: "sample",
      synthetic: true,
    };
  } catch {
    // The pack is regenerable but not guaranteed present. The screen degrades
    // to whatever the database holds rather than failing.
  }

  // --- Queue ---------------------------------------------------------------
  const queue: QueueItem[] = rows.slice(0, 8).map((r) => ({
    id: String(r.id),
    href: `/underwriting/runs/${r.id}`,
    title: r.appetite_decision === "Refer" ? "Referral decision" : "Submission triage review",
    ref: r.submission_ref ?? `RUN-${r.id}`,
    applicant: r.submission_ref ?? "Unnamed submission",
    line: r.product_line,
    reasons: [
      r.triage_band ? `Triage band ${r.triage_band} (complexity ${r.complexity_score ?? "–"})` : null,
      r.validation_verdict ? `Validation: ${r.validation_verdict}` : null,
      r.data_quality_score != null ? `Data quality ${r.data_quality_score}/100` : null,
    ].filter((x): x is string => x != null),
    value: money(r.suggested_premium_expected),
    valueLabel: r.suggested_premium_expected != null ? "indicative" : null,
    status: statusFor(r),
    age: age(r.created_at),
    synthetic: r.is_synthetic,
  }));

  if (queue.length === 0 && sampleQueueItem) queue.push(sampleQueueItem);

  // --- Tiles ---------------------------------------------------------------
  // Read from the workflow state, which is the only place a decision is
  // recorded. This filter used to test for a state called "DECIDED" and a
  // quote status called "issued" — neither of which this workbench has ever
  // produced — so every run counted as an open decision, including the ones
  // that had been approved, declined and issued.
  const openCount = rows.filter((r) => isAwaitingDecision(r.state)).length;
  const awaitingBroker = rows.filter((r) => r.state === "AWAITING_BROKER").length;
  const issued = rows.filter((r) => r.state === "QUOTED").length;

  const avgMachineSeconds = mean(statsSet.map((r) => (r.total_machine_ms ?? 0) / 1000));
  const avgReduction = mean(
    statsSet.filter((r) => r.reduction_pct != null).map((r) => r.reduction_pct as number)
  );
  const anyAssumedBaseline = statsSet.some((r) => r.baseline_is_assumption);

  // The configured baseline, so the "before" figure is visible even with no
  // runs at all — and carries whether anyone measured it.
  let baselineMinutes: number | null = null;
  let baselineAllAssumed = true;
  try {
    const config = await getStqProfile("property").loadConfig();
    const steps = mergeBaseline(config, await loadObservedBaseline("property"));
    baselineMinutes = steps.reduce((s, b) => s + b.manualMinutes, 0);
    baselineAllAssumed = steps.every((b) => b.source === "assumption");
  } catch {
    // Line not wired; the tile reports unavailable.
  }

  const tiles: Tile[] = [
    {
      label: "Open decisions",
      value: configured ? String(openCount) : null,
      detail:
        real.length > 0
          ? `${real.length} real runs recorded, ${synthetic.length} synthetic`
          : `${synthetic.length} synthetic runs recorded, no real ones yet`,
      provenance: configured ? (real.length > 0 ? "observed" : "synthetic") : "unavailable",
      unavailableReason:
        "No database is configured, so runs are not saved. npm run db:bundle, then apply supabase/bundle.sql.",
    },
    {
      label: "Waiting on the broker",
      value: configured ? String(awaitingBroker) : null,
      detail:
        awaitingBroker > 0
          ? "Requests have gone out and no reply has been processed yet."
          : "Nothing is currently out with a broker.",
      provenance: configured ? (real.length > 0 ? "observed" : "synthetic") : "unavailable",
      unavailableReason:
        "No database is configured, so runs are not saved. npm run db:bundle, then apply supabase/bundle.sql.",
    },
    {
      label: "Quotes issued",
      value: configured ? String(issued) : null,
      // Issued, not ready to issue. The second is a position the workbench
      // reached; only the first is an act somebody took.
      detail:
        issued > 0
          ? "Recorded as issued by an underwriter. Delivery is a separate act — this workbench sends nothing."
          : "Nothing has been issued yet. A quote the workbench prepared is not one that was sent.",
      provenance: configured ? (real.length > 0 ? "observed" : "synthetic") : "unavailable",
      unavailableReason:
        "No database is configured, so runs are not saved. npm run db:bundle, then apply supabase/bundle.sql.",
    },
    {
      label: "Machine time to quote",
      value: avgMachineSeconds != null ? `${avgMachineSeconds.toFixed(1)}s` : null,
      detail:
        statsProvenance === "synthetic"
          ? "Across runs on the shipped sample pack. Demonstrates the pipeline; not a claim about broker traffic."
          : "Pipeline wall-clock across saved runs, excluding time waiting on a human.",
      provenance: statsProvenance,
      unavailableReason: "No runs recorded yet. Run a submission to populate this.",
    },
    {
      label: "Manual baseline",
      value: baselineMinutes != null ? `${baselineMinutes}m` : null,
      detail: baselineAllAssumed
        ? "Shipped estimate for the same work done by hand. Nobody has timed it here — replace it with stopwatch figures before quoting a saving."
        : "Includes timings observed in this deployment.",
      provenance: baselineMinutes == null ? "unavailable" : baselineAllAssumed ? "assumption" : "observed",
      unavailableReason: "Property is not wired for Submission-to-Quote in this deployment.",
    },
    {
      label: "Recommendations accepted",
      value: decisionStats.agreementRatePct != null ? `${decisionStats.agreementRatePct}%` : null,
      detail:
        decisionStats.undecided > 0
          ? `${decisionStats.decisions} decision(s) on real runs; ${decisionStats.undecided} still undecided and not counted either way.`
          : `${decisionStats.decisions} decision(s) on real runs, ${decisionStats.overrides} overridden.`,
      provenance: decisionStats.agreementRatePct == null ? "unavailable" : "observed",
      unavailableReason:
        decisionStats.rateUnavailableReason ??
        "No underwriter decisions recorded yet.",
      // Said on the tile rather than left to be asked about. An empty figure in
      // a board demo reads as a gap in the product unless the screen explains
      // that it is empty on purpose.
      footnote:
        decisionStats.agreementRatePct == null
          ? "This stays empty until underwriters have recorded enough real decisions. It is not a missing feature — the workbench will not publish a percentage it cannot stand behind."
          : "Counts only decisions on real submissions. An unreviewed run is never counted as an agreement.",
    },
    {
      label: "Cycle-time reduction",
      value: avgReduction != null ? `${avgReduction.toFixed(1)}%` : null,
      detail: anyAssumedBaseline
        ? "Measured against a baseline nobody timed, so it inherits that assumption."
        : "Measured against observed manual timings.",
      provenance: avgReduction == null ? "unavailable" : anyAssumedBaseline ? "assumption" : statsProvenance,
      unavailableReason:
        "Needs saved runs and a baseline. The arithmetic is there; the measurements are not.",
    },
  ];

  return Response.json({
    databaseConfigured: configured,
    counts: { underwriting: queue.length },
    decisionStats,
    tiles,
    queue,
    lead,
    note: configured
      ? "Real and synthetic runs are counted separately and never averaged together."
      : "No database is configured. The queue and the recommendation below come from the shipped sample pack, put through the deterministic layers with no model — everything shown is reproducible, and none of it is evidence about real broker traffic.",
  });
}
