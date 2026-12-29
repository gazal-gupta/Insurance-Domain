import fs from "node:fs";
import { LIVE_SAMPLE_PACK } from "@/lib/underwriting-workbench/stq/sample-pack";
import path from "node:path";
import { NextRequest } from "next/server";
import { mimeFor } from "@/lib/underwriting-workbench/stq/document-store";
import { samplePackDir } from "@/lib/underwriting-workbench/stq/sample-run";

export const dynamic = "force-dynamic";

/**
 * One file from the shipped sample pack, for the live sample's document viewer.
 *
 * The name must exactly match a file listed in the pack folder: nothing is
 * joined from the request, so no path can reach outside it.
 */
export async function GET(req: NextRequest) {
  const name = req.nextUrl.searchParams.get("name") ?? "";
  const dir = samplePackDir(LIVE_SAMPLE_PACK);
  if (!fs.existsSync(dir)) return new Response("Sample pack not present.", { status: 404 });
  const match = fs.readdirSync(dir, { withFileTypes: true }).find((e) => e.isFile() && e.name === name);
  if (!match) return new Response("Not found.", { status: 404 });
  const body = fs.readFileSync(path.join(dir, match.name));
  return new Response(body, {
    headers: {
      "Content-Type": mimeFor(match.name),
      "Content-Disposition": `inline; filename="${match.name.replace(/"/g, "")}"`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
