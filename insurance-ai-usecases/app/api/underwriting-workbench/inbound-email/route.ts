import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { extractTextFromFile } from "@/lib/underwriting-workbench/utils/extract-text";
import { guessProductLine } from "@/lib/underwriting-workbench/utils/guess-line";
import { ingestSubmission } from "@/lib/underwriting-workbench/intake";
import { evaluateIntakeChecklist, renderChecklistRequest } from "@/lib/underwriting-workbench/stq/intake-checklist";
import { sendEmail } from "@/lib/underwriting-workbench/stq/email";

export const maxDuration = 60;

const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

// Inbound-email webhook. Provider-agnostic on purpose: SendGrid Inbound
// Parse and Mailgun Routes both POST multipart/form-data but with different
// field names, and a plain JSON POST is useful for local testing, so all
// three are normalized into one shape here rather than committing the demo
// to one vendor's account before you've picked one.
//
// Emails land in uw_inbound_submissions with status 'pending' — they are
// NEVER auto-processed. An underwriter reviews the extracted text and
// confirms the product line in /underwriting/inbox before the pipeline runs.

interface NormalizedEmail {
  provider: string;
  from_email: string | null;
  from_name: string | null;
  to_email: string | null;
  subject: string | null;
  message_id: string | null;
  body_text: string;
  attachments: { name: string; type: string; buffer: Buffer }[];
}

function parseAddress(raw: string | null): { email: string | null; name: string | null } {
  if (!raw) return { email: null, name: null };
  // "Jane Broker <jane@brokerage.com>" or bare "jane@brokerage.com"
  const angled = raw.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  if (angled) {
    return { email: angled[2].trim(), name: angled[1].replace(/^"|"$/g, "").trim() || null };
  }
  return { email: raw.trim(), name: null };
}

async function normalizeMultipart(form: FormData): Promise<NormalizedEmail> {
  const str = (k: string) => {
    const v = form.get(k);
    return typeof v === "string" && v.trim() ? v.trim() : null;
  };

  // SendGrid: from/to/subject/text/attachment1..N + attachment-info
  // Mailgun:  sender/recipient/Subject/body-plain/attachment-1..N
  const fromRaw = str("from") ?? str("sender") ?? str("From");
  const toRaw = str("to") ?? str("recipient") ?? str("To");
  const subject = str("subject") ?? str("Subject");
  const bodyText = str("text") ?? str("body-plain") ?? str("stripped-text") ?? "";
  const messageId = str("Message-Id") ?? str("message-id") ?? str("Message-ID");
  const provider = form.has("sender") || form.has("body-plain") ? "mailgun" : "sendgrid";

  // Array.from rather than for..of over form.entries(): the project targets
  // ES5, where iterating an iterator directly needs --downlevelIteration.
  const attachments: NormalizedEmail["attachments"] = [];
  for (const key of Array.from(form.keys())) {
    if (!/^attachment/i.test(key)) continue;
    const value = form.get(key);
    if (!(value instanceof File)) continue;
    if (value.size > MAX_ATTACHMENT_BYTES) continue;
    attachments.push({
      name: value.name || key,
      type: value.type || "",
      buffer: Buffer.from(await value.arrayBuffer()),
    });
  }

  const from = parseAddress(fromRaw);
  const to = parseAddress(toRaw);
  return {
    provider,
    from_email: from.email,
    from_name: from.name,
    to_email: to.email,
    subject,
    message_id: messageId,
    body_text: bodyText,
    attachments,
  };
}

function normalizeJson(body: Record<string, unknown>): NormalizedEmail {
  const s = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
  const from = parseAddress(s(body.from));
  const to = parseAddress(s(body.to));

  const attachments: NormalizedEmail["attachments"] = [];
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
    from_email: from.email,
    from_name: from.name,
    to_email: to.email,
    subject: s(body.subject),
    message_id: s(body.message_id),
    body_text: s(body.text) ?? s(body.body) ?? "",
    attachments,
  };
}

/**
 * Checks the email's attachments against the line's required documents and,
 * when something is outstanding, writes back to the sender.
 *
 * Deterministic end to end: attachments are classified by the intake parser,
 * the gap is a difference of two lists, and the reply goes only to the
 * address the email itself came from. Replying automatically is opt-in
 * (UW_INTAKE_AUTO_REPLY=true) because this endpoint is a public URL and a
 * mail relay that answers anyone who writes to it is an abuse vector.
 * Failures are recorded on the row and never stop the email being queued.
 */
async function runIntakeChecklist(
  inboundId: number,
  email: NormalizedEmail,
  line: string | null
): Promise<{ complete: boolean | null; replySent: boolean }> {
  try {
    if (!line) return { complete: null, replySent: false };
    const intake = await ingestSubmission(
      email.attachments.map((a) => ({ fileName: a.name, buffer: a.buffer, mimeType: a.type || undefined }))
    );
    const checklist = await evaluateIntakeChecklist(line, intake.documents);
    if (!checklist.available) return { complete: null, replySent: false };

    let replySent = false;
    let reason: string | null = null;
    if (checklist.complete) {
      reason = "Nothing outstanding, so no reply was needed.";
    } else if (process.env.UW_INTAKE_AUTO_REPLY !== "true") {
      reason = "Automatic replies are switched off (UW_INTAKE_AUTO_REPLY is not true).";
    } else if (!email.from_email) {
      reason = "The email carried no sender address to reply to.";
    } else {
      const { subject, text, html } = renderChecklistRequest(checklist.missing, {
        reference: email.subject,
        received: intake.documents.map((d) => ({ fileName: d.fileName, kind: d.kind })),
      });
      const result = await sendEmail({ to: email.from_email, subject: `Re: ${subject}`, text, html });
      replySent = result.sent;
      reason = result.sent ? null : result.reason;
    }

    await supabaseAdmin
      .from("uw_inbound_submissions")
      .update({
        intake_checklist_complete: checklist.complete,
        intake_checklist_missing: checklist.missing.map((m) => ({ kind: m.kind, label: m.label, critical: m.critical })),
        intake_reply_sent: replySent,
        intake_reply_reason: reason,
        intake_reply_sent_at: replySent ? new Date().toISOString() : null,
      })
      .eq("id", inboundId);
    return { complete: checklist.complete, replySent };
  } catch (err) {
    console.error("intake checklist failed:", err);
    return { complete: null, replySent: false };
  }
}

export async function POST(req: NextRequest) {
  // Shared-secret check. Inbound webhooks are public URLs, so without this
  // anyone who finds the endpoint can inject rows into the review queue.
  // Providers can't all send custom headers, so a ?token= query param is
  // accepted too.
  const expected = process.env.UW_INBOUND_EMAIL_TOKEN;
  // This route is exempt from the demo password gate (a mail provider cannot
  // answer a login prompt), so in production the token is its only protection.
  // Without one it refuses everything rather than accepting mail from anyone.
  if (!expected && process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "inbound email is not configured" }, { status: 503 });
  }
  if (expected) {
    const provided = req.headers.get("x-webhook-token") ?? req.nextUrl.searchParams.get("token");
    if (provided !== expected) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
  }

  const contentType = req.headers.get("content-type") ?? "";

  let email: NormalizedEmail;
  try {
    if (contentType.includes("multipart/form-data") || contentType.includes("application/x-www-form-urlencoded")) {
      email = await normalizeMultipart(await req.formData());
    } else {
      email = normalizeJson(await req.json());
    }
  } catch (err) {
    return NextResponse.json({ error: `Could not parse inbound email: ${String(err)}` }, { status: 400 });
  }

  // Extract text from any attachments, recording per-file failures rather
  // than dropping the whole email — a submission is often the attachment,
  // so the underwriter needs to see that one failed to parse.
  const attachmentNames: string[] = [];
  const attachmentErrors: string[] = [];
  const attachmentTexts: string[] = [];

  for (const att of email.attachments) {
    attachmentNames.push(att.name);
    try {
      const text = await extractTextFromFile(att.name, att.type, att.buffer);
      if (text === null) {
        attachmentErrors.push(`${att.name}: unsupported file type (use PDF, DOCX, or TXT)`);
      } else if (!text.trim()) {
        attachmentErrors.push(`${att.name}: no text could be extracted`);
      } else {
        attachmentTexts.push(`--- Attachment: ${att.name} ---\n${text.trim()}`);
      }
    } catch (err) {
      attachmentErrors.push(`${att.name}: ${String(err)}`);
    }
  }

  const extractedText = [email.body_text.trim(), ...attachmentTexts].filter(Boolean).join("\n\n");
  const suggestedLine = guessProductLine(`${email.subject ?? ""}\n${extractedText}`);

  const { data, error } = await supabaseAdmin
    .from("uw_inbound_submissions")
    .insert({
      from_email: email.from_email,
      from_name: email.from_name,
      to_email: email.to_email,
      subject: email.subject,
      message_id: email.message_id,
      provider: email.provider,
      body_text: email.body_text,
      extracted_text: extractedText,
      attachment_names: attachmentNames,
      attachment_errors: attachmentErrors,
      suggested_line: suggestedLine,
      status: "pending",
    })
    .select("id")
    .single();

  if (error) {
    // Unique violation on message_id = provider redelivered an email we
    // already queued. Ack with 200 so it stops retrying.
    if (error.code === "23505") {
      return NextResponse.json({ status: "duplicate_ignored" });
    }
    console.error("inbound-email insert failed:", error);
    return NextResponse.json({ error: String(error.message) }, { status: 500 });
  }

  const checklist = await runIntakeChecklist(data.id, email, suggestedLine);

  return NextResponse.json({
    status: "queued",
    inbound_id: data.id,
    checklist_complete: checklist.complete,
    reply_sent: checklist.replySent,
    suggested_line: suggestedLine,
    attachments_parsed: attachmentTexts.length,
    attachment_errors: attachmentErrors,
  });
}
