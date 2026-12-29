import { NextRequest } from "next/server";
import { getSampleClaimPack, loadSampleClaimFiles } from "@/lib/claim-workbench/nts/sample-pack";
import { PackFile } from "@/lib/claim-workbench/nts/intake";
import { createCase } from "@/lib/claim-workbench/nts/case-service";
import { StoreUnavailable } from "@/lib/claim-workbench/nts/store";

export const maxDuration = 300;

const MAX_FILE_BYTES = 10 * 1024 * 1024;

function errorDetail(err: unknown): string {
  return err instanceof Error ? err.message : typeof err === "object" && err !== null ? JSON.stringify(err) : String(err);
}

/**
 * Opens a case from a claim pack, streaming NDJSON progress, and stores it.
 * Intake is either an uploaded multipart form or a named sample pack read
 * server-side. The response ends with the claim reference; the case itself is
 * read from /case/[ref].
 */
export async function POST(req: NextRequest) {
  let files: PackFile[] = [];
  let claimRef: string | undefined;
  let isSynthetic = false;
  let useModel = true;

  try {
    const contentType = req.headers.get("content-type") ?? "";
    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      useModel = form.get("use_model") !== "false";
      for (const entry of form.getAll("files")) {
        if (!(entry instanceof File)) continue;
        if (entry.size > MAX_FILE_BYTES) {
          return Response.json({ error: `${entry.name} is ${(entry.size / 1024 / 1024).toFixed(1)}MB, above the ${MAX_FILE_BYTES / 1024 / 1024}MB limit.` }, { status: 413 });
        }
        files.push({ fileName: entry.name, buffer: Buffer.from(await entry.arrayBuffer()), mimeType: entry.type || undefined });
      }
    } else {
      const body = await req.json();
      useModel = body.use_model !== false;
      if (!body.sample_pack) return Response.json({ error: "Provide either a multipart upload or a sample_pack reference." }, { status: 400 });
      const pack = getSampleClaimPack(String(body.sample_pack));
      claimRef = pack.ref;
      isSynthetic = true;
      files = await loadSampleClaimFiles(pack.ref, { includeLateArrival: body.include_late_arrival === true });
    }
  } catch (err) {
    return Response.json({ error: errorDetail(err) }, { status: 400 });
  }

  if (files.length === 0) return Response.json({ error: "No documents supplied." }, { status: 400 });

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
        const record = await createCase({ files, claimRef, source: isSynthetic ? "sample" : "upload", isSynthetic, useModel, onProgress: send });
        send({ type: "complete", data: { claim_ref: record.claimRef } });
      } catch (err) {
        console.error("nts process failed:", err);
        send({
          type: "error",
          message: err instanceof StoreUnavailable ? `The pack was read, but the case could not be saved. ${err.message}` : errorDetail(err),
        });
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
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-cache, no-transform", "X-Accel-Buffering": "no" },
  });
}
