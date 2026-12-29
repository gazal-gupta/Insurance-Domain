import { NextRequest } from "next/server";
import { caseStore, latest } from "@/lib/claim-workbench/nts/store";
import { buildInstructionPack, PACK_KINDS, PackKind } from "@/lib/claim-workbench/nts/instruction-pack";

export const dynamic = "force-dynamic";

/** An instruction pack for counsel, an engineer or the loss adjuster, as JSON or as a Markdown download. */
export async function GET(req: NextRequest, { params }: { params: { ref: string } }) {
  const record = await caseStore.load(params.ref);
  if (!record) return Response.json({ error: `No case ${params.ref}.` }, { status: 404 });

  const kind = req.nextUrl.searchParams.get("kind") as PackKind | null;
  if (!kind) return Response.json({ kinds: PACK_KINDS });
  if (!PACK_KINDS.some((k) => k.kind === kind)) return Response.json({ error: `Unknown pack kind: ${kind}.` }, { status: 400 });

  const pack = buildInstructionPack(latest(record).dossier, kind);
  if (req.nextUrl.searchParams.get("download") === "1") {
    return new Response(pack.markdown, {
      headers: { "Content-Type": "text/markdown; charset=utf-8", "Content-Disposition": `attachment; filename="${pack.fileName}"` },
    });
  }
  return Response.json(pack);
}
