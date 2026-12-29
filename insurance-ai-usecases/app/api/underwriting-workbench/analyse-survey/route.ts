import { NextRequest } from "next/server";
import { analyseSurvey } from "@/lib/underwriting-workbench/survey/analyser";
import { providerChainLabel } from "@/lib/underwriting-workbench/llm";
import { supabaseAdmin } from "@/lib/supabase/server";

export const maxDuration = 900;

const MAX_BYTES = 25 * 1024 * 1024; // survey reports run large (30–80 pages)

function errorDetail(err: unknown): string {
  return err instanceof Error
    ? err.message
    : typeof err === "object" && err !== null
      ? JSON.stringify(err)
      : String(err);
}

// Streams NDJSON progress as the analyser works through the survey
// (read → transcribe if scanned → chunk → one grounded pass per risk
// category), then a final "complete" event carrying the full analysis.
export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get("file");
  const productLine = (form.get("line") as string) || "property";
  const submissionIdRaw = form.get("submission_id");

  if (!file || !(file instanceof File)) {
    return new Response(JSON.stringify({ error: "file is required" }), { status: 400 });
  }
  if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
    return new Response(
      JSON.stringify({ error: "Survey reports must be PDF — that is the format surveyors issue." }),
      { status: 400 }
    );
  }
  if (file.size > MAX_BYTES) {
    return new Response(JSON.stringify({ error: "File too large (max 25MB)" }), { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const fileName = file.name;
  const submissionId = submissionIdRaw ? Number(submissionIdRaw) : null;

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      let closed = false;
      const send = (event: object) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          closed = true;
        }
      };

      try {
        const analysis = await analyseSurvey({ buffer, fileName, onProgress: send });

        const { data, error } = await supabaseAdmin
          .from("uw_survey_analyses")
          .insert({
            submission_id: Number.isInteger(submissionId) ? submissionId : null,
            product_line: productLine,
            file_name: analysis.fileName,
            document_hash: analysis.documentHash,
            page_count: analysis.pageCount,
            chunk_count: analysis.chunkCount,
            scanned: analysis.scanned,
            findings: analysis.findings,
            blocked_count: analysis.blockedCount,
            unsupported_count: analysis.unsupportedCount,
            weak_count: analysis.weakCount,
            support_check_skipped: analysis.supportCheckSkipped,
            categories_with_no_content: analysis.categoriesWithNoContent,
            provider: providerChainLabel(),
            total_tokens: analysis.totalTokens,
            processing_time_ms: analysis.processingTimeMs,
          })
          .select()
          .single();

        if (error) throw error;

        send({ type: "complete", data: { analysis_id: data.id, provider: providerChainLabel(), ...analysis } });
      } catch (err) {
        console.error("analyse-survey failed:", err);
        send({ type: "error", message: errorDetail(err) });
      } finally {
        if (!closed) {
          try {
            controller.close();
          } catch {
            // already closed by the runtime (e.g. client disconnected)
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
