import { NextRequest } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { loadRunFiles, storeRunDocuments } from "@/lib/underwriting-workbench/stq/document-store";
import { buildOverride, mergeOverrides, type FieldOverride, type OverrideRequest } from "@/lib/underwriting-workbench/stq/field-overrides";
import type { RiskDossier } from "@/lib/underwriting-workbench/stq/types";

export const maxDuration = 900;

/**
 * An underwriter overrides values the run read, and the submission is run again
 * with them.
 *
 * Never applied to the run it disagrees with: that run is the record of what
 * the documents said. The new run supersedes it, carries every override on its
 * dossier, and both are kept — the same shape as the broker loop. Whether each
 * value is an override is computed against the old run's dossier, never
 * accepted from the client.
 */
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) {
    return Response.json({ error: "Only a saved run can be overridden: the live sample has no record to supersede." }, { status: 400 });
  }
  if (!isSupabaseConfigured()) {
    return Response.json({ error: "A database is required: an override is recorded, and the re-run is saved beside the original." }, { status: 503 });
  }

  let body: { overrides?: OverrideRequest[]; reason?: string; by?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Send JSON with overrides, reason and by." }, { status: 400 });
  }
  const requests = Array.isArray(body.overrides) ? body.overrides : [];
  if (requests.length === 0) return Response.json({ error: "No value to override was sent." }, { status: 400 });

  const { data: previousRun, error } = await supabaseAdmin
    .from("uw_stq_runs")
    .select("id, submission_ref, product_line, dossier, is_synthetic")
    .eq("id", id)
    .single();
  if (error || !previousRun) return Response.json({ error: error?.message ?? "Run not found." }, { status: 404 });
  const previous = previousRun.dossier as RiskDossier;

  const at = new Date().toISOString();
  const built: FieldOverride[] = [];
  for (const r of requests) {
    const result = buildOverride(previous, r, { by: String(body.by ?? ""), reason: String(body.reason ?? ""), at });
    if (!result.ok) return Response.json({ error: result.reason }, { status: 422 });
    built.push(result.override);
  }

  const { files, missing } = await loadRunFiles(id);
  if (files.length === 0 || missing.length > 0) {
    return Response.json(
      {
        error:
          files.length === 0
            ? "This run has no stored files, so it cannot be run again with the override. Runs saved before files were kept have none — re-upload the submission instead."
            : `These files could not be read back, so the re-run would describe a different submission: ${missing.join(", ")}.`,
      },
      { status: 409 }
    );
  }

  // Overrides made on earlier runs of this submission still stand.
  const overrides = mergeOverrides(previous.overrides?.applied ?? [], built);

  try {
    const result = await runStqPipeline({ lineId: previousRun.product_line, files, submissionRef: previousRun.submission_ref, overrides });
    const { dossier, quote } = result;
    const { data: saved, error: insertError } = await supabaseAdmin
      .from("uw_stq_runs")
      .insert({
        run_id: result.runId,
        submission_ref: result.submissionRef,
        product_line: previousRun.product_line,
        state: dossier.state,
        state_history: dossier.stateHistory,
        validation_verdict: dossier.validation.verdict,
        data_quality_score: dossier.validation.dataQualityScore,
        complexity_score: dossier.triage.complexityScore,
        triage_band: dossier.triage.band,
        appetite_decision: dossier.appetite?.decision ?? null,
        composite_score: dossier.appetite?.compositeScore ?? null,
        quote_status: quote.status,
        total_machine_ms: dossier.cycleTime.totalMachineMs,
        agent_calls: dossier.cycleTime.agentCalls,
        human_touchpoints: dossier.cycleTime.humanTouchpoints,
        ai_assisted_minutes: dossier.cycleTime.aiAssistedMinutes,
        baseline_manual_minutes: dossier.cycleTime.baseline.totalManualMinutes,
        baseline_is_assumption: dossier.cycleTime.baseline.isAssumption,
        reduction_pct: dossier.cycleTime.reductionPct,
        process_map: dossier.processMap,
        process_map_text: result.processMapText,
        submission_to_triage_ms: dossier.cycleTime.processKpis.submissionToTriageMs,
        accelerated_path: dossier.cycleTime.processKpis.acceleratedPath,
        suggested_premium_expected: quote.premium?.expected ?? null,
        dossier,
        quote_package: quote,
        is_synthetic: previousRun.is_synthetic,
        supersedes_run_id: previousRun.id,
      })
      .select("id")
      .single();
    if (insertError || !saved) return Response.json({ error: insertError?.message ?? "The re-run could not be saved." }, { status: 500 });

    const warnings: string[] = [];
    const { error: auditLinkError } = await supabaseAdmin.from("uw_audit_log").update({ stq_run_id: saved.id }).eq("run_id", result.runId);
    if (auditLinkError) warnings.push(`Audit rows could not be linked: ${auditLinkError.message}`);

    const { error: ovErr } = await supabaseAdmin.from("uw_stq_field_overrides").insert(
      built.map((o) => ({
        stq_run_id: previousRun.id,
        new_stq_run_id: saved.id,
        submission_ref: previousRun.submission_ref,
        field: o.field,
        scope: o.scope,
        location_index: o.locationIndex,
        location_ref: o.locationRef,
        previous_value: o.previousValue,
        new_value: o.value,
        reason: o.reason,
        overridden_by: o.by,
      }))
    );
    if (ovErr) warnings.push(`The override is on the new run's dossier but its audit row could not be written: ${ovErr.message}`);

    const kinds = new Map((result.intake?.documents ?? []).map((doc) => [doc.fileName, doc.kind as string]));
    const kept = await storeRunDocuments({ stqRunId: saved.id, runId: result.runId, files, kindOf: (n) => kinds.get(n) ?? null });
    if (kept.failed.length > 0) warnings.push(`${kept.failed.length} file(s) could not be stored with the new run.`);

    return Response.json({
      previous_run_id: previousRun.id,
      stq_run_id: saved.id,
      overrides: built,
      not_applied: dossier.overrides?.notApplied ?? [],
      warnings,
    });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
