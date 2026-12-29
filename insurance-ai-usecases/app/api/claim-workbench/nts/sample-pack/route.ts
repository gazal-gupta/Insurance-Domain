import { NextRequest } from "next/server";
import { SAMPLE_CLAIM_PACKS, getSampleClaimPack, loadSampleClaimFiles } from "@/lib/claim-workbench/nts/sample-pack";

export const dynamic = "force-dynamic";

/** Lists the shipped sample claim packs, or describes one. Files are described, not returned. */
export async function GET(req: NextRequest) {
  const ref = req.nextUrl.searchParams.get("ref");
  if (!ref) return Response.json({ packs: SAMPLE_CLAIM_PACKS });

  try {
    const pack = getSampleClaimPack(ref);
    const files = await loadSampleClaimFiles(ref);
    const all = await loadSampleClaimFiles(ref, { includeLateArrival: true });
    const heldBack = all.filter((f) => !files.some((d) => d.fileName === f.fileName));
    return Response.json({
      pack,
      files: files.map((f) => ({ fileName: f.fileName, bytes: f.buffer.length })),
      heldBack: heldBack.map((f) => ({ fileName: f.fileName, bytes: f.buffer.length })),
    });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 404 });
  }
}
