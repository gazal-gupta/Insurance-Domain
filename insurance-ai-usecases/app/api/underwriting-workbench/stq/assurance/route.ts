import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  summariseAssurance,
  emptyAssuranceSet,
  type RunRow,
  type AuditRow,
} from "@/lib/underwriting-workbench/stq/assurance";

export const dynamic = "force-dynamic";

/**
 * The assurance view, over saved runs and their audit rows.
 *
 * The aggregation itself lives in lib/ so it can be checked without a
 * database; this route is the query and the honest empty.
 */

export async function GET() {
  if (!isSupabaseConfigured()) {
    return Response.json({
      databaseConfigured: false,
      real: emptyAssuranceSet(),
      synthetic: emptyAssuranceSet(),
      unavailable:
        "No database is configured, so no run history exists to assure. Everything on this screen is computed from saved runs and their audit rows.",
    });
  }

  const { data: runData, error: runError } = await supabaseAdmin
    .from("uw_stq_runs")
    .select("id, submission_ref, is_synthetic, dossier")
    .order("created_at", { ascending: false })
    .limit(300);
  if (runError) return Response.json({ error: runError.message }, { status: 500 });

  const runs = (runData ?? []) as unknown as RunRow[];
  const ids = runs.map((r) => r.id);

  let audit: AuditRow[] = [];
  if (ids.length > 0) {
    const { data: auditData, error: auditError } = await supabaseAdmin
      .from("uw_audit_log")
      .select("stq_run_id, agent_name, provider, model, duration_ms, tokens")
      .in("stq_run_id", ids)
      .limit(5000);
    if (auditError) return Response.json({ error: auditError.message }, { status: 500 });
    audit = (auditData ?? []) as unknown as AuditRow[];
  }

  const syntheticIds = new Set(runs.filter((r) => r.is_synthetic).map((r) => r.id));
  const realRuns = runs.filter((r) => !r.is_synthetic);
  const syntheticRuns = runs.filter((r) => r.is_synthetic);

  return Response.json({
    databaseConfigured: true,
    real: summariseAssurance(realRuns, audit.filter((a) => a.stq_run_id != null && !syntheticIds.has(a.stq_run_id))),
    synthetic: summariseAssurance(syntheticRuns, audit.filter((a) => a.stq_run_id != null && syntheticIds.has(a.stq_run_id))),
    note: "Real and sample-pack runs are summarised separately and never combined.",
  });
}
