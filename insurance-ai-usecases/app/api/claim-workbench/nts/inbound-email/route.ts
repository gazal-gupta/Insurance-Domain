import { NextRequest, NextResponse } from "next/server";
import { InboundEmail, receiveEmail } from "@/lib/claim-workbench/nts/inbox";
import { StoreUnavailable } from "@/lib/claim-workbench/nts/store";

export const maxDuration = 120;

const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

// Inbound-email webhook for claim notifications. Provider-agnostic, in the
// same way as the underwriting one: SendGrid Inbound Parse and Mailgun Routes
// both POST multipart/form-data with different field names, and a JSON POST is
// what a local test sends, so all three are normalised into one shape.
//
// An email lands in the claims inbox with the deterministic pipeline already
// run. It is never opened as a claim, and nothing is ever sent, without a person.

function parseAddress(raw: string | null): { email: string | null; name: string | null } {
  if (!raw) return { email: null, name: null };
  const angled = raw.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  if (angled) return { email: angled[2].trim(), name: angled[1].replace(/^"|"$/g, "").trim() || null };
  return { email: raw.trim(), name: null };
}

async function fromMultipart(form: FormData): Promise<InboundEmail> {
  const str = (k: string) => {
    const v = form.get(k);
    return typeof v === "string" && v.trim() ? v.trim() : null;
  };
  const from = parseAddress(str("from") ?? str("sender") ?? str("From"));
  const to = parseAddress(str("to") ?? str("recipient") ?? str("To"));
  const attachments: InboundEmail["attachments"] = [];
  for (const key of Array.from(form.keys())) {
    if (!/^attachment/i.test(key)) continue;
    const value = form.get(key);
    if (!(value instanceof File) || value.size > MAX_ATTACHMENT_BYTES) continue;
    attachments.push({ name: value.name || key, type: value.type || "", buffer: Buffer.from(await value.arrayBuffer()) });
  }
  return {
    provider: form.has("sender") || form.has("body-plain") ? "mailgun" : "sendgrid",
    fromEmail: from.email,
    fromName: from.name,
    toEmail: to.email,
    subject: str("subject") ?? str("Subject"),
    messageId: str("Message-Id") ?? str("message-id") ?? str("Message-ID"),
    date: str("Date") ?? str("date"),
    bodyText: str("text") ?? str("body-plain") ?? str("stripped-text") ?? "",
    attachments,
  };
}

function fromJson(body: Record<string, unknown>): InboundEmail {
  const s = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
  const from = parseAddress(s(body.from));
  const to = parseAddress(s(body.to));
  const attachments: InboundEmail["attachments"] = [];
  if (Array.isArray(body.attachments)) {
    for (const a of body.attachments) {
      if (!a || typeof a !== "object") continue;
      const rec = a as Record<string, unknown>;
      const name = s(rec.name) ?? s(rec.filename);
      const content = s(rec.content_base64) ?? s(rec.content);
      if (!name || !content) continue;
      const buffer = Buffer.from(content, "base64");
      if (buffer.byteLength > MAX_ATTACHMENT_BYTES) continue;
      attachments.push({ name, type: s(rec.type) ?? "", buffer });
    }
  }
  return {
    provider: "generic",
    fromEmail: from.email,
    fromName: from.name,
    toEmail: to.email,
    subject: s(body.subject),
    messageId: s(body.message_id),
    date: s(body.date),
    bodyText: s(body.text) ?? s(body.body) ?? "",
    attachments,
  };
}

export async function POST(req: NextRequest) {
  // A webhook is a public URL. Without the shared secret anyone who finds it
  // can put notifications into the claims queue, so production refuses to run
  // without one.
  const expected = process.env.CLAIMS_INBOUND_EMAIL_TOKEN;
  if (!expected && process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "inbound email is not configured" }, { status: 503 });
  }
  if (expected) {
    const provided = req.headers.get("x-webhook-token") ?? req.nextUrl.searchParams.get("token");
    if (provided !== expected) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let email: InboundEmail;
  try {
    const contentType = req.headers.get("content-type") ?? "";
    email = contentType.includes("multipart/form-data") || contentType.includes("application/x-www-form-urlencoded") ? await fromMultipart(await req.formData()) : fromJson(await req.json());
  } catch (err) {
    return NextResponse.json({ error: `Could not parse inbound email: ${String(err)}` }, { status: 400 });
  }
  if (!email.bodyText && email.attachments.length === 0) return NextResponse.json({ error: "The email has no body and no attachments." }, { status: 400 });

  try {
    const { item, duplicate } = await receiveEmail(email);
    // A redelivery is acknowledged so the provider stops retrying.
    if (duplicate) return NextResponse.json({ status: "duplicate_ignored", id: item.id });
    return NextResponse.json({ status: "queued", id: item.id, policy_number: item.detected.policyNumber, policy_on_file: item.detected.policyOnFile, prerun: item.prerun?.recommendation ?? null });
  } catch (err) {
    if (err instanceof StoreUnavailable) return NextResponse.json({ error: err.message }, { status: 503 });
    console.error("claims inbound-email failed:", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
