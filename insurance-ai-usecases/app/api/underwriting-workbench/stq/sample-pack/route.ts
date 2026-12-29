import { NextRequest } from "next/server";
import { SAMPLE_PACKS, getSamplePack, loadSamplePackFiles } from "@/lib/underwriting-workbench/stq/sample-pack";

export const dynamic = "force-dynamic";

/**
 * Lists the shipped sample packs, or describes one. Files are described rather
 * than returned: the pipeline reads them server-side, so shipping megabytes of
 * spreadsheet to the browser only to post it back would be pointless.
 */
export async function GET(req: NextRequest) {
  const ref = req.nextUrl.searchParams.get("ref");
  if (!ref) {
    return Response.json({ packs: SAMPLE_PACKS });
  }

  try {
    const pack = getSamplePack(ref);
    const files = await loadSamplePackFiles(ref);
    const late = await loadSamplePackFiles(ref, { includeLateArrival: true });
    const lateOnly = late.filter((f) => !files.some((d) => d.fileName === f.fileName));

    return Response.json({
      pack,
      files: files.map((f) => ({ fileName: f.fileName, bytes: f.buffer.length })),
      heldBack: lateOnly.map((f) => ({ fileName: f.fileName, bytes: f.buffer.length })),
    });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 404 });
  }
}
