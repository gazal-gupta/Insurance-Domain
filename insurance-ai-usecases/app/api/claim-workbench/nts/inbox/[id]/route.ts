import { NextRequest } from "next/server";
import { openInboxItem, rejectInboxItem } from "@/lib/claim-workbench/nts/inbox";

export const maxDuration = 300;

/** A person acts on an inbox item: open it as a claim, or reject it with a reason. */
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  let body: { action?: string; reason?: string; use_model?: boolean };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    if (body.action === "open") {
      const { item, record } = await openInboxItem(params.id, { useModel: body.use_model !== false });
      return Response.json({ status: item.status, claim_ref: record.claimRef });
    }
    if (body.action === "reject") {
      const item = await rejectInboxItem(params.id, body.reason ?? "");
      return Response.json({ status: item.status });
    }
    return Response.json({ error: 'action must be "open" or "reject".' }, { status: 400 });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 409 });
  }
}
