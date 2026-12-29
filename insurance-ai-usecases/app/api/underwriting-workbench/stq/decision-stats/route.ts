import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  computeDecisionStats,
  type DecisionStatRow,
} from "@/lib/underwriting-workbench/stq/decision-stats";

export const dynamic = "force-dynamic";

/**
 * The agreement rate, and what underwriters disagree with.
 *
 * The second half is the more useful one. A headline rate says whether people
 * trust the workbench; the breakdown by recommendation and band says *where*
 * they do not, which is the input to fixing it. A line where every Refer gets
 * overridden to Approve is a threshold set too low, not an underwriting
 * problem, and nothing else in the workbench would surface that.
 */
export async function GET() {
  if (!isSupabaseConfigured()) {
    return Response.json({
      databaseConfigured: false,
      stats: computeDecisionStats([], 0),
      unavailable:
        "No database is configured, so decisions are not recorded and no agreement rate can be computed.",
    });
  }

  // The run's synthetic flag and band live on the run, not the decision, so the
  // join is what makes "exclude the demo" and "by band" possible at all.
  const { data, error } = await supabaseAdmin
    .from("uw_stq_decisions")
    .select("stq_run_id, decision, override_flag, ai_recommendation, uw_stq_runs!inner(is_synthetic, triage_band)")
    .limit(2000);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  const decidedRealRuns = new Set<number>();
  const rows: DecisionStatRow[] = (data ?? []).map((r) => {
    // PostgREST returns the embedded row as an object for a to-one join, but
    // types it as an array. Normalised here rather than at every use.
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

  // Undecided counts real runs that reached a position and have no decision
  // against them. Two deliberate exclusions: a run that failed before producing
  // a recommendation was never waiting on a human, and a run decided more than
  // once is still one decided run — counting decision rows instead of distinct
  // runs would make the backlog appear to go negative.
  const { count: positionedRealRuns } = await supabaseAdmin
    .from("uw_stq_runs")
    .select("id", { count: "exact", head: true })
    .eq("is_synthetic", false)
    .not("triage_band", "is", null);

  const undecided = Math.max(0, (positionedRealRuns ?? 0) - decidedRealRuns.size);

  return Response.json({
    databaseConfigured: true,
    stats: computeDecisionStats(rows, undecided),
    note: "Decisions on synthetic runs are counted separately and never enter the agreement rate. An undecided run is not an agreement.",
  });
}
