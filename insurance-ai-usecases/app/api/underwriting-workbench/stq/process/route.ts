import { NextRequest } from "next/server";
import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { loadSamplePackFiles, getSamplePack } from "@/lib/underwriting-workbench/stq/sample-pack";
import { getStqProfile } from "@/lib/underwriting-workbench/stq/profiles/registry";
import { IntakeFile } from "@/lib/underwriting-workbench/intake";
import { providerChainLabel } from "@/lib/underwriting-workbench/llm";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { expandIntakeFiles } from "@/lib/underwriting-workbench/intake/normalize";
import { storeRunDocuments } from "@/lib/underwriting-workbench/stq/document-store";

export const maxDuration = 900;

/** Matches the manual-upload cap elsewhere in the workbench. */
const MAX_FILE_BYTES = 10 * 1024 * 1024;

function errorDetail(err: unknown): string {
  return err instanceof Error ? err.message : typeof err === "object" && err !== null ? JSON.stringify(err) : String(err);
}

/**
 * Runs a submission pack end to end, streaming NDJSON progress as it goes.
 *
 * Two intake modes: an uploaded multipart form, or a named sample pack read
 * server-side. The second exists because a demo that begins with the presenter
 * finding six files in a folder loses the room before the first agent runs.
 */
export async function POST(req: NextRequest) {
  let lineId = "property";
  let files: IntakeFile[] = [];
  let submissionRef: string | undefined;
  let isSynthetic = false;
  let includeLateArrival = false;
  let observedBaseline: Record<string, number> | undefined;

  try {
    const contentType = req.headers.get("content-type") ?? "";

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      lineId = String(form.get("line") ?? "property");
      const refField = form.get("submission_ref");
      if (refField) submissionRef = String(refField);

      for (const entry of form.getAll("files")) {
        if (!(entry instanceof File)) continue;
        if (entry.size > MAX_FILE_BYTES) {
          return Response.json(
            { error: `${entry.name} is ${(entry.size / 1024 / 1024).toFixed(1)}MB, above the ${MAX_FILE_BYTES / 1024 / 1024}MB limit.` },
            { status: 413 }
          );
        }
        files.push({
          fileName: entry.name,
          buffer: Buffer.from(await entry.arrayBuffer()),
          mimeType: entry.type || undefined,
        });
      }
    } else {
      const body = await req.json();
      lineId = String(body.line ?? "property");
      includeLateArrival = body.include_late_arrival === true;
      observedBaseline = body.observed_baseline ?? undefined;

      if (!body.sample_pack) {
        return Response.json({ error: "Provide either a multipart upload or a sample_pack reference." }, { status: 400 });
      }
      const pack = getSamplePack(String(body.sample_pack));
      lineId = body.line ? lineId : pack.lineId;
      // The market reference, not the pack's id on disk. It is fixed per pack
      // rather than allocated per run, because the broker loop runs the same
      // submission twice on purpose and the comparison screen reads both under
      // one reference.
      submissionRef = pack.marketRef;
      // Every figure this run produces comes from authored data, and the KPI
      // views must be able to exclude it.
      isSynthetic = true;
      files = await loadSamplePackFiles(pack.ref, { includeLateArrival });
    }
  } catch (err) {
    return Response.json({ error: errorDetail(err) }, { status: 400 });
  }

  if (files.length === 0) {
    return Response.json({ error: "No documents supplied." }, { status: 400 });
  }

  try {
    const profile = getStqProfile(lineId);
    if (!profile.isWired) {
      return Response.json(
        { error: `${lineId} has no Submission-to-Quote configuration yet. ${profile.notes}` },
        { status: 400 }
      );
    }
  } catch (err) {
    return Response.json({ error: errorDetail(err) }, { status: 400 });
  }

  // A submission that arrived as an upload has no reference of its own, so the
  // workbench allocates the next one in the book. This used to read the
  // ledger's highest ref and compute "+1" here in application code — safe for
  // one request at a time, but two uploads started close together read the
  // same highest ref and landed on the same "next" one, since nothing claims
  // a number until the row is inserted many minutes later once the pipeline
  // finishes. The allocation itself now happens inside Postgres
  // (`uw_stq_allocate_submission_ref`, migration 20260929020000), where
  // `nextval()` on a sequence is atomic under concurrency by construction.
  // With no database there is no book to read from, and the pipeline's own
  // generated reference stands — that run is not saved anyway.
  if (!submissionRef && isSupabaseConfigured()) {
    try {
      const { data } = await supabaseAdmin.rpc("uw_stq_allocate_submission_ref");
      if (typeof data === "string" && data) submissionRef = data;
    } catch {
      // An allocation that cannot reach the database must not stop the run.
    }
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      let closed = false;
      const send = (event: object) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          // Client went away mid-run. The pipeline finishes regardless and the
          // row below is still written, so the run is not lost.
          closed = true;
        }
      };

      /**
       * The submission's overall turnaround, and where its record now lives.
       *
       * Emitted here rather than by the pipeline because the saved row's id is
       * the route's knowledge — and a "where to find this afterwards" event
       * that cannot say where is not worth sending.
       */
      const sendRunComplete = (result: {
        runId: string;
        submissionRef: string;
        dossier: { state: string; processMap: { stepsRun: number; stepsSkipped: number; modelCalls: number; elapsedMs: number; sumOfStepMs: number; parallelSavingMs: number } };
      }, savedRunId: number | null) => {
        const map = result.dossier.processMap;
        send({
          type: "run_complete",
          runId: result.runId,
          submissionRef: result.submissionRef,
          savedRunId,
          totalMs: map.elapsedMs,
          sumOfStepMs: map.sumOfStepMs,
          parallelSavingMs: map.parallelSavingMs,
          stepsRun: map.stepsRun,
          stepsSkipped: map.stepsSkipped,
          modelCalls: map.modelCalls,
          state: result.dossier.state,
        });
      };

      try {
        const result = await runStqPipeline({
          lineId,
          files,
          submissionRef,
          observedBaseline,
          onProgress: send,
        });

        const { dossier, quote } = result;

        // The dossier is computed in memory and is the thing the underwriter
        // came for. Saving it is how they find it again later, not how it gets
        // produced, so a workbench with no database still works — it just has
        // no history, and says so.
        if (!isSupabaseConfigured()) {
          send({
            type: "warning",
            message:
              "No database is configured, so this run was not saved and will not appear in the cycle-time dashboard. The dossier below is complete. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local to keep history.",
          });
          sendRunComplete(result, null);
          send({
            type: "complete",
            data: {
              stq_run_id: null,
              submission_ref: result.submissionRef,
              line: lineId,
              provider: providerChainLabel(),
              is_synthetic: isSynthetic,
              persisted: false,
              dossier,
              quote,
            },
          });
          return;
        }

        const { data, error } = await supabaseAdmin
          .from("uw_stq_runs")
          .insert({
            run_id: result.runId,
            submission_ref: result.submissionRef,
            product_line: lineId,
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
            // Denormalised so the ledger and the KPI views can sum a column
            // instead of opening a jsonb document per row. Null rather than 0
            // when no price was produced: an unpriced risk is not a risk
            // priced at zero.
            suggested_premium_expected: quote.premium?.expected ?? null,
            dossier,
            quote_package: quote,
            is_synthetic: isSynthetic,
          })
          .select("id")
          .single();

        if (error) {
          // The run itself succeeded; losing the row should not lose the
          // dossier the underwriter is waiting to read.
          console.error("stq run persist failed:", error);
          send({ type: "warning", message: `Run completed but could not be saved: ${error.message}` });
        } else if (data) {
          // Backfill the audit rows for this run with the run they produced.
          // The agents necessarily ran before the row existed, so without this
          // the audit trail cannot be joined to the dossier it explains.
          const { error: auditLinkError } = await supabaseAdmin
            .from("uw_audit_log")
            .update({ stq_run_id: data.id })
            .eq("run_id", result.runId);
          if (auditLinkError) console.error("stq audit back-link failed:", auditLinkError);

          // Kept so the review step can show each document beside what was
          // read from it. The same normaliser intake used, so a zip is stored
          // as the documents inside it, under the names the dossier uses.
          try {
            const flat = await expandIntakeFiles(files);
            const kinds = new Map((result.intake?.documents ?? []).map((doc) => [doc.fileName, doc.kind as string]));
            const kept = await storeRunDocuments({ stqRunId: data.id, runId: result.runId, files: flat, kindOf: (n) => kinds.get(n) ?? null });
            if (kept.failed.length > 0) {
              send({
                type: "warning",
                message: `The run was saved, but ${kept.failed.length} original file(s) could not be stored, so they cannot be shown beside their fields: ${kept.failed.map((f) => `${f.fileName} (${f.reason})`).join("; ")}`,
              });
            }
          } catch (err) {
            send({ type: "warning", message: `The run was saved, but its original files could not be stored: ${errorDetail(err)}` });
          }
        }

        sendRunComplete(result, data?.id ?? null);
        send({
          type: "complete",
          data: {
            stq_run_id: data?.id ?? null,
            submission_ref: result.submissionRef,
            line: lineId,
            provider: providerChainLabel(),
            is_synthetic: isSynthetic,
            persisted: true,
            dossier,
            quote,
          },
        });
      } catch (err) {
        console.error("stq process failed:", err);
        send({ type: "error", message: errorDetail(err) });
      } finally {
        if (!closed) {
          try {
            controller.close();
          } catch {
            // already closed by the runtime
          }
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
