import fs from "node:fs";
import { LIVE_SAMPLE_PACK } from "@/lib/underwriting-workbench/stq/sample-pack";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { listRunDocuments, viewKind, mimeFor } from "@/lib/underwriting-workbench/stq/document-store";
import { samplePackDir } from "@/lib/underwriting-workbench/stq/sample-run";

export const dynamic = "force-dynamic";

const SAMPLE_PACK = LIVE_SAMPLE_PACK;

/**
 * The original files behind a run, as links the screen can open.
 *
 * A saved run's files come from private storage as short-lived signed links.
 * The live sample has no stored files, but its pack is on disk, so it is served
 * from there and the response says which it is.
 */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  if (params.id === "sample") {
    const dir = samplePackDir(SAMPLE_PACK);
    const names = fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isFile()).map((e) => e.name).sort() : [];
    return Response.json({
      source: "sample-pack",
      note: "Served from the shipped sample pack on disk. Nothing was stored for this run.",
      documents: names.map((name, i) => ({
        id: i + 1,
        fileName: name,
        kind: null,
        mimeType: mimeFor(name),
        sizeBytes: fs.statSync(`${dir}/${name}`).size,
        view: viewKind(name),
        url: `/api/underwriting-workbench/stq/sample-pack/file?name=${encodeURIComponent(name)}`,
      })),
    });
  }

  const id = Number(params.id);
  if (!Number.isFinite(id)) return Response.json({ error: "Invalid run id." }, { status: 400 });
  if (!isSupabaseConfigured()) {
    return Response.json({ source: "none", note: "No database is configured, so no files are kept.", documents: [] });
  }
  const documents = await listRunDocuments(id);
  return Response.json({
    source: "storage",
    note:
      documents.length === 0
        ? "No original files are stored for this run. Runs made before file storage existed, or whose upload failed, have none."
        : "Stored privately with this run. Links expire after ten minutes.",
    documents,
  });
}
