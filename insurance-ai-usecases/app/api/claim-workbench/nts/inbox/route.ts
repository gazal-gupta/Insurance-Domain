import { inboxStore } from "@/lib/claim-workbench/nts/inbox";

export const dynamic = "force-dynamic";

/** The claims inbox, newest first. Attachment bytes are left out; the list only needs their names. */
export async function GET() {
  const items = await inboxStore.list();
  return Response.json({
    items: items.map((i) => ({ ...i, attachments: i.attachments.map((a) => ({ fileName: a.fileName, bytes: a.bytes })) })),
  });
}
