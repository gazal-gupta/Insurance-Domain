import { NextRequest } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { getStqProfile } from "@/lib/underwriting-workbench/stq/profiles/registry";
import { loadObservedBaseline, mergeBaseline } from "@/lib/underwriting-workbench/stq/baseline-store";

export const dynamic = "force-dynamic";

interface RunRow {
  id: number;
  created_at: string;
  product_line: string;
  triage_band: string | null;
  validation_verdict: string | null;
  appetite_decision: string | null;
  quote_status: string | null;
  data_quality_score: number | null;
  complexity_score: number | null;
  total_machine_ms: number | null;
  agent_calls: number | null;
  human_touchpoints: number | null;
  ai_assisted_minutes: number | null;
  baseline_manual_minutes: number | null;
  suggested_premium_expected: number | null;
  accelerated_path: boolean | null;
  submission_to_triage_ms: number | null;
  baseline_is_assumption: boolean;
  reduction_pct: number | null;
  is_synthetic: boolean;
}

function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round((values.reduce((s, v) => s + v, 0) / values.length) * 10) / 10;
}

function tally<T extends string>(rows: RunRow[], key: (r: RunRow) => T | null): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of rows) {
    const k = key(r);
    if (k == null) continue;
    out[k] = (out[k] ?? 0) + 1;
  }
  return out;
}

function summarise(rows: RunRow[]) {
  return {
    runs: rows.length,
    avgAiAssistedMinutes: mean(rows.map((r) => r.ai_assisted_minutes ?? 0)),
    avgBaselineMinutes: mean(rows.map((r) => r.baseline_manual_minutes ?? 0)),
    avgReductionPct: mean(rows.filter((r) => r.reduction_pct != null).map((r) => r.reduction_pct as number)),
    avgMachineSeconds: mean(rows.map((r) => (r.total_machine_ms ?? 0) / 1000)),
    avgAgentCalls: mean(rows.map((r) => r.agent_calls ?? 0)),
    avgHumanTouchpoints: mean(rows.map((r) => r.human_touchpoints ?? 0)),
    avgDataQuality: mean(rows.filter((r) => r.data_quality_score != null).map((r) => r.data_quality_score as number)),
    avgComplexity: mean(rows.filter((r) => r.complexity_score != null).map((r) => r.complexity_score as number)),
    byBand: tally(rows, (r) => r.triage_band),
    byVerdict: tally(rows, (r) => r.validation_verdict),
    byDecision: tally(rows, (r) => r.appetite_decision),
    byQuoteStatus: tally(rows, (r) => r.quote_status),

    // --- Process KPIs (blueprint §32.2) ---------------------------------
    process: {
      avgSubmissionToTriageSeconds: mean(
        rows.filter((r) => r.submission_to_triage_ms != null).map((r) => (r.submission_to_triage_ms as number) / 1000)
      ),
      avgSubmissionToQuoteSeconds: mean(rows.map((r) => (r.total_machine_ms ?? 0) / 1000)),
      avgUnderwriterHandlingMinutes: mean(rows.map((r) => (r.human_touchpoints ?? 0) * 4)),
      avgManualTouchpoints: mean(rows.map((r) => r.human_touchpoints ?? 0)),
      // The straight-through rate: submissions that needed no human
      // preparation, over all of them.
      acceleratedRatePct:
        rows.length > 0
          ? Math.round((rows.filter((r) => r.accelerated_path === true).length / rows.length) * 1000) / 10
          : null,
    },

    // --- Business KPIs (blueprint §32.4) --------------------------------
    // Capture exists; several cannot be computed from a POC at all, and saying
    // so is the honest answer rather than showing a plausible zero.
    business: {
      submissionsHandled: rows.length,
      premiumOpportunity: rows.reduce((n, r) => n + (r.suggested_premium_expected ?? 0), 0),
      avgPremiumPerSubmission: mean(
        rows.filter((r) => r.suggested_premium_expected != null).map((r) => r.suggested_premium_expected as number)
      ),
      // Cost tracks model calls, the only per-submission cost this POC incurs.
      avgModelCallsPerSubmission: mean(rows.map((r) => r.agent_calls ?? 0)),
      notAvailable: {
        quoteToBindConversion:
          "Needs bind outcomes from the policy system. This POC stops at quote, so the figure cannot be produced here without inventing it.",
        slaAttainment:
          "Needs each broker's agreed response deadline. Quote deadlines are captured per submission but no SLA target is configured.",
        quotesPerUnderwriter:
          "Needs underwriter identity on each decision. The decision record captures 'decided_by' as free text; assign real users before reporting this.",
        costPerSubmission:
          "Model calls are counted but not priced. Add a per-1k-token rate per provider to turn this into currency.",
      },
    },
    /** True when at least one run in the set still rests on a shipped baseline. */
    anyBaselineIsAssumption: rows.some((r) => r.baseline_is_assumption),
  };
}

/**
 * Cycle-time KPIs.
 *
 * Synthetic and real runs are summarised separately and never combined. Mixing
 * them would let a demo run against the authored sample pack raise the average
 * saving reported for real broker traffic, which is the one number in this
 * whole build that a CXO would act on.
 */
export async function GET(req: NextRequest) {
  const line = req.nextUrl.searchParams.get("line");

  // Cycle-time reporting is a view over saved runs. Without a database there
  // are none, so the dashboard shows the configured baselines and says plainly
  // that nothing has been recorded, rather than returning a 500.
  //
  // The query is built inside this branch, not before it: constructing it at
  // all touches the Supabase client, which is exactly what an unconfigured
  // environment cannot do.
  const configured = isSupabaseConfigured();

  let rows: RunRow[] = [];
  if (configured) {
    let query = supabaseAdmin
      .from("uw_stq_runs")
      .select(
        "id, created_at, product_line, triage_band, validation_verdict, appetite_decision, quote_status, data_quality_score, complexity_score, total_machine_ms, agent_calls, human_touchpoints, ai_assisted_minutes, baseline_manual_minutes, baseline_is_assumption, reduction_pct, is_synthetic, suggested_premium_expected, accelerated_path, submission_to_triage_ms"
      )
      .order("created_at", { ascending: false })
      .limit(500);
    if (line) query = query.eq("product_line", line);

    const { data, error } = await query;
    if (error) return Response.json({ error: error.message }, { status: 500 });
    rows = (data ?? []) as RunRow[];
  }

  const real = rows.filter((r) => !r.is_synthetic);
  const synthetic = rows.filter((r) => r.is_synthetic);

  // The shipped baseline for each wired line, so the dashboard can show what
  // the "before" figure assumes even before any run exists.
  const baselines: Record<string, unknown> = {};
  for (const id of ["property", "cyber"]) {
    try {
      const config = await getStqProfile(id).loadConfig();
      const steps = mergeBaseline(config, await loadObservedBaseline(id));
      baselines[id] = {
        steps,
        totalManualMinutes: steps.reduce((s, b) => s + b.manualMinutes, 0),
        allAssumed: steps.every((b) => b.source === "assumption"),
      };
    } catch {
      // Line not wired for Submission-to-Quote; nothing to publish.
    }
  }

  return Response.json({
    databaseConfigured: configured,
    real: summarise(real),
    synthetic: summarise(synthetic),
    baselines,
    note: configured
      ? "Synthetic runs come from the shipped sample pack and are reported separately. They demonstrate the pipeline; they are not evidence of a cycle-time saving on real broker traffic."
      : "No database is configured, so no runs are recorded. The baselines below are the configured ones; run a submission with a database connected to populate this dashboard.",
  });
}
