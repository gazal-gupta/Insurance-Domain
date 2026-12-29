import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { bookRowFromRun, stageCounts } from "@/lib/underwriting-workbench/stq/book";
import { stateLabel } from "@/lib/underwriting-workbench/stq/state";
import { propertyStqProfile } from "@/lib/underwriting-workbench/stq/profiles/registry";
import { TAT_TARGET_DAYS } from "@/lib/underwriting-workbench/stq/book-kpis";

/** The desk's turnaround target, from the property line's settings. A failed read falls back to the shipped figure. */
async function tatTargetDays(): Promise<number> {
  try {
    return (await propertyStqProfile.loadConfig()).service?.tatTargetDays ?? TAT_TARGET_DAYS;
  } catch {
    return TAT_TARGET_DAYS;
  }
}

export const dynamic = "force-dynamic";

/**
 * Every run, slimmed to what a list needs.
 *
 * Reads one small slice of the dossier (the executive summary) rather than the
 * whole document per row, so a long book does not mean megabytes of JSON for a
 * table. Real and synthetic runs are both returned and each row says which it
 * is: the screen decides whether to show samples, and never totals them away.
 */
export async function GET() {
  if (!isSupabaseConfigured()) {
    return Response.json({
      databaseConfigured: false,
      rows: [],
      counts: stageCounts([]),
      tatTargetDays: await tatTargetDays(),
      unavailable:
        "No database is configured, so runs are not saved and there is no book to list. Run npm run db:bundle, apply supabase/bundle.sql, then run a submission.",
    });
  }

  const { data, error } = await supabaseAdmin
    .from("uw_stq_runs")
    .select(
      "id, created_at, submission_ref, product_line, state, triage_band, is_synthetic, supersedes_run_id, suggested_premium_expected, exec:dossier->executiveSummary, ovr:dossier->overrides->applied"
    )
    .order("created_at", { ascending: false })
    .limit(300);

  if (error) return Response.json({ error: error.message }, { status: 500 });

  // First decision per run, for time-to-decision. Best-effort: a failed read
  // leaves decidedAt null, which the KPI reports as unavailable, never as zero.
  const decidedAt = new Map<number, string>();
  const ids = (data ?? []).map((r) => r.id as number);
  if (ids.length > 0) {
    const { data: decisions } = await supabaseAdmin.from("uw_stq_decisions").select("stq_run_id, created_at").in("stq_run_id", ids);
    for (const dRow of decisions ?? []) {
      const prev = decidedAt.get(dRow.stq_run_id as number);
      if (!prev || (dRow.created_at as string) < prev) decidedAt.set(dRow.stq_run_id as number, dRow.created_at as string);
    }
  }
  const rows = (data ?? []).map((r) =>
    bookRowFromRun({ ...(r as unknown as Parameters<typeof bookRowFromRun>[0]), decided_at: decidedAt.get(r.id as number) ?? null }, stateLabel)
  );
  return Response.json({ databaseConfigured: true, rows, counts: stageCounts(rows), tatTargetDays: await tatTargetDays(), unavailable: null });
}
