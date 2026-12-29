import { NextRequest } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { loadSamplePackFiles } from "@/lib/underwriting-workbench/stq/sample-pack";
import { diffDossiers, matchReplyToRequest, BrokerRequest } from "@/lib/underwriting-workbench/stq/broker-loop";
import { RiskDossier } from "@/lib/underwriting-workbench/stq/types";
import { IntakeFile } from "@/lib/underwriting-workbench/intake";
import { providerChainLabel } from "@/lib/underwriting-workbench/llm";

export const maxDuration = 900;
const MAX_FILE_BYTES = 10 * 1024 * 1024;

function errorDetail(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

/**
 * A broker's reply arrives, and the submission is re-assessed automatically.
 *
 * Automatic is the right default here because re-assessment is *preparation*,
 * not decision: it changes what the underwriter is looking at, never what is
 * agreed. The appetite position and the quote still wait for a person, and the
 * decision endpoint is what records their answer.
 *
 * The new run supersedes the old one rather than overwriting it. Both are kept
 * because "what did this document actually change" is the question the loop
 * exists to answer, and it cannot be answered from a single row.
 */
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return Response.json({ error: "Invalid run id." }, { status: 400 });
  if (!isSupabaseConfigured()) {
    return Response.json(
      { error: "A database is required for the broker loop: the previous run has to be retrievable to diff against." },
      { status: 503 }
    );
  }

  const { data: previousRun, error } = await supabaseAdmin
    .from("uw_stq_runs")
    .select("id, submission_ref, product_line, dossier, is_synthetic")
    .eq("id", id)
    .single();
  if (error || !previousRun) return Response.json({ error: error?.message ?? "Run not found." }, { status: 404 });

  // --- Collect the reply ----------------------------------------------------
  let replyFiles: IntakeFile[] = [];
  let originalFiles: IntakeFile[] = [];
  let samplePackRef: string | null = null;

  try {
    const contentType = req.headers.get("content-type") ?? "";
    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      for (const entry of form.getAll("files")) {
        if (!(entry instanceof File)) continue;
        if (entry.size > MAX_FILE_BYTES) {
          return Response.json({ error: `${entry.name} exceeds the 10MB limit.` }, { status: 413 });
        }
        replyFiles.push({
          fileName: entry.name,
          buffer: Buffer.from(await entry.arrayBuffer()),
          mimeType: entry.type || undefined,
        });
      }
      const packField = form.get("sample_pack");
      if (packField) samplePackRef = String(packField);
    } else {
      const body = await req.json();
      samplePackRef = body.sample_pack ? String(body.sample_pack) : null;
      // The demo path: the pack's held-back document is the broker's reply.
      if (body.use_held_back === true && samplePackRef) {
        const withLate = await loadSamplePackFiles(samplePackRef, { includeLateArrival: true });
        const without = await loadSamplePackFiles(samplePackRef);
        replyFiles = withLate.filter((f) => !without.some((d) => d.fileName === f.fileName));
      }
    }

    if (samplePackRef) originalFiles = await loadSamplePackFiles(samplePackRef);
  } catch (err) {
    return Response.json({ error: errorDetail(err) }, { status: 400 });
  }

  if (replyFiles.length === 0) {
    return Response.json({ error: "No documents were supplied in the reply." }, { status: 400 });
  }
  if (originalFiles.length === 0) {
    return Response.json(
      {
        error:
          "The original submission documents are needed to re-assess. Supply sample_pack, or re-upload the full pack with the new document included.",
      },
      { status: 400 }
    );
  }

  // --- Re-assess, automatically --------------------------------------------
  try {
    const result = await runStqPipeline({
      lineId: previousRun.product_line,
      // The whole pack plus what arrived: re-assessing the new document alone
      // would produce a dossier about one file rather than about the risk.
      files: [...originalFiles, ...replyFiles],
      submissionRef: previousRun.submission_ref,
    });

    const previousDossier = previousRun.dossier as RiskDossier;
    const diff = diffDossiers(
      previousDossier,
      result.dossier,
      replyFiles.map((f) => f.fileName)
    );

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
        // The re-assessment has its own process map: "what did this document
        // change" is answered by comparing two traces, not one.
        process_map: dossier.processMap,
        process_map_text: result.processMapText,
        submission_to_triage_ms: dossier.cycleTime.processKpis.submissionToTriageMs,
        accelerated_path: dossier.cycleTime.processKpis.acceleratedPath,
        dossier,
        quote_package: quote,
        is_synthetic: previousRun.is_synthetic,
        supersedes_run_id: previousRun.id,
      })
      .select("id")
      .single();
    if (insertError) return Response.json({ error: insertError.message }, { status: 500 });

    // A re-assessment makes its own agent calls, so its audit rows need the
    // same back-link — otherwise the second run's trail is orphaned exactly as
    // the first run's was.
    const { error: auditLinkError } = await supabaseAdmin
      .from("uw_audit_log")
      .update({ stq_run_id: saved.id })
      .eq("run_id", result.runId);
    if (auditLinkError) console.error("stq audit back-link failed:", auditLinkError);

    // --- Close the loop on the request that asked for this ------------------
    const { data: openRequests } = await supabaseAdmin
      .from("uw_stq_broker_requests")
      .select("id, items")
      .eq("stq_run_id", previousRun.id)
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(1);

    let answeredItems: { ref: string; item: string; matchedFile: string }[] = [];
    const openRequest = openRequests?.[0];
    if (openRequest) {
      const request: BrokerRequest = {
        submissionRef: previousRun.submission_ref,
        items: openRequest.items ?? [],
        createdAt: "",
        isRoutineOnly: false,
      };
      answeredItems = matchReplyToRequest(request, replyFiles.map((f) => f.fileName));

      await supabaseAdmin
        .from("uw_stq_broker_requests")
        .update({
          status: "answered",
          answered_at: new Date().toISOString(),
          reply_files: replyFiles.map((f) => f.fileName),
          reassessed_run_id: saved.id,
        })
        .eq("id", openRequest.id);
    }

    return Response.json({
      previous_run_id: previousRun.id,
      stq_run_id: saved.id,
      provider: providerChainLabel(),
      documents_received: replyFiles.map((f) => f.fileName),
      answered_items: answeredItems,
      diff,
      dossier,
      quote,
    });
  } catch (err) {
    console.error("stq re-assessment failed:", err);
    return Response.json({ error: errorDetail(err) }, { status: 500 });
  }
}
