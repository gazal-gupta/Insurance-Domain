import { NextRequest } from "next/server";
import { receiveEmail } from "@/lib/claim-workbench/nts/inbox";
import { getSampleClaimPack, loadSampleClaimFiles } from "@/lib/claim-workbench/nts/sample-pack";

export const maxDuration = 120;

/**
 * Delivers a sample claim pack as if a broker had emailed it: the pack's
 * notification becomes the email (its own From, Date and Subject lines, and
 * its text as the body) and the rest become attachments. It goes through the
 * same receiveEmail the webhook uses, so what is demonstrated is the real path.
 */
export async function POST(req: NextRequest) {
  let ref: string;
  try {
    ref = String((await req.json()).sample_pack ?? "");
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    getSampleClaimPack(ref);
    const files = await loadSampleClaimFiles(ref);
    const notification = files.find((f) => /fnol|notification/i.test(f.fileName));
    if (!notification) return Response.json({ error: "The sample pack has no notification to send as an email." }, { status: 400 });

    const text = notification.buffer.toString("utf8");
    const header = (name: string) => text.match(new RegExp(`^${name}:\\s*(.+)$`, "m"))?.[1]?.trim() ?? null;
    const body = text.split(/\r?\n\r?\n/).slice(1).join("\n\n");

    const { item, duplicate } = await receiveEmail(
      {
        provider: "simulated",
        fromEmail: header("From"),
        fromName: null,
        toEmail: header("To"),
        subject: header("Subject"),
        // Unique per send, so the same pack can be delivered more than once in a demonstration.
        messageId: `<${ref}.${Date.now()}@simulated.invalid>`,
        date: header("Date"),
        bodyText: body,
        attachments: files.filter((f) => f !== notification).map((f) => ({ name: f.fileName, type: f.mimeType ?? "", buffer: f.buffer })),
      },
      { isSynthetic: true }
    );
    return Response.json({ status: duplicate ? "duplicate_ignored" : "queued", id: item.id });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 400 });
  }
}
