import { NextRequest } from "next/server";
import { ingestSubmission, IntakeFile } from "@/lib/underwriting-workbench/intake";
import { getSamplePack, loadSamplePackFiles } from "@/lib/underwriting-workbench/stq/sample-pack";
import { evaluateIntakeChecklist } from "@/lib/underwriting-workbench/stq/intake-checklist";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const MAX_FILE_BYTES = 10 * 1024 * 1024;

/**
 * The gate before a run: classify the pack and check it against the line's
 * document checklist, with nothing saved and no assessment run. The run screen
 * asks this first and, when a critical document is missing, stops to ask the
 * underwriter whether to email the broker or continue anyway.
 *
 * Takes exactly the body the process route takes, so the screen can send the
 * same pack to both. What is missing is worked out from the line's config,
 * never from the client.
 */
export async function POST(req: NextRequest) {
  let lineId = "property";
  let files: IntakeFile[] = [];
  try {
    const contentType = req.headers.get("content-type") ?? "";
    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      lineId = String(form.get("line") ?? "property");
      for (const entry of form.getAll("files")) {
        if (!(entry instanceof File)) continue;
        if (entry.size > MAX_FILE_BYTES) return Response.json({ error: `${entry.name} is above the 10MB limit.` }, { status: 413 });
        files.push({ fileName: entry.name, buffer: Buffer.from(await entry.arrayBuffer()), mimeType: entry.type || undefined });
      }
    } else {
      const body = await req.json();
      if (!body.sample_pack) return Response.json({ error: "Provide either a multipart upload or a sample_pack reference." }, { status: 400 });
      const pack = getSamplePack(String(body.sample_pack));
      lineId = body.line ? String(body.line) : pack.lineId;
      files = await loadSamplePackFiles(pack.ref, { includeLateArrival: body.include_late_arrival === true });
    }
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 400 });
  }
  if (files.length === 0) return Response.json({ error: "No documents supplied." }, { status: 400 });

  try {
    const intake = await ingestSubmission(files);
    const checklist = await evaluateIntakeChecklist(lineId, intake.documents);
    const missing = checklist.available ? (checklist.missing ?? []) : [];
    return Response.json({
      lineId,
      checklistAvailable: checklist.available,
      reason: checklist.available ? null : checklist.reason,
      documents: intake.documents.map((d) => ({ fileName: d.fileName, kind: d.kind })),
      unreadable: intake.unreadable,
      missing: missing.map((m) => ({ kind: m.kind, label: m.label, critical: m.critical, why: m.why })),
      // The one condition that pauses the run: a document the insurer marked critical did not arrive.
      pause: missing.some((m) => m.critical),
    });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
