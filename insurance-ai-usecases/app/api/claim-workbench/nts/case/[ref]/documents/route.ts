import { NextRequest } from "next/server";
import { addDocuments, CaseNotFound, viewOf } from "@/lib/claim-workbench/nts/case-service";
import { caseStore } from "@/lib/claim-workbench/nts/store";
import { loadSampleClaimFiles } from "@/lib/claim-workbench/nts/sample-pack";
import { PackFile } from "@/lib/claim-workbench/nts/intake";

export const maxDuration = 300;

const MAX_FILE_BYTES = 10 * 1024 * 1024;

/**
 * A document arrives on an open claim. Either an upload, or — for a sample
 * claim — the documents the pack holds back to demonstrate exactly this. The
 * pack is re-read and a new dossier version is cut; the response is the case
 * at that version, with the diff.
 */
export async function POST(req: NextRequest, { params }: { params: { ref: string } }) {
  let files: PackFile[] = [];
  let useModel = true;
  let addedBy: "upload" | "sample" = "upload";

  try {
    const contentType = req.headers.get("content-type") ?? "";
    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      useModel = form.get("use_model") !== "false";
      for (const entry of form.getAll("files")) {
        if (!(entry instanceof File)) continue;
        if (entry.size > MAX_FILE_BYTES) return Response.json({ error: `${entry.name} is above the ${MAX_FILE_BYTES / 1024 / 1024}MB limit.` }, { status: 413 });
        files.push({ fileName: entry.name, buffer: Buffer.from(await entry.arrayBuffer()), mimeType: entry.type || undefined });
      }
    } else {
      const body = await req.json();
      useModel = body.use_model !== false;
      if (body.sample_late_arrival !== true) return Response.json({ error: "Provide an upload, or sample_late_arrival: true." }, { status: 400 });
      const record = await caseStore.load(params.ref);
      if (!record) return Response.json({ error: `No case ${params.ref}.` }, { status: 404 });
      const held = new Set(record.documents.map((d) => d.fileName));
      const all = await loadSampleClaimFiles(params.ref, { includeLateArrival: true });
      files = all.filter((f) => !held.has(f.fileName));
      addedBy = "sample";
      if (files.length === 0) return Response.json({ error: "Every document of this sample pack is already on the case." }, { status: 409 });
    }
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 400 });
  }

  try {
    const record = await addDocuments(params.ref, files, { addedBy, useModel });
    return Response.json(viewOf(record));
  } catch (err) {
    if (err instanceof CaseNotFound) return Response.json({ error: err.message }, { status: 404 });
    console.error("nts add documents failed:", err);
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
