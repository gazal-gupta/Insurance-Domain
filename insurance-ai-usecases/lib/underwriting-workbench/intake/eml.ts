// Reading a raw .eml file — a broker's covering email, forwarded or saved
// as-is, with the real submission documents riding along as attachments.
//
// This is a different path from the inbound-email webhook
// (app/api/underwriting-workbench/inbound-email/route.ts), which receives an
// email provider's already-split multipart POST. A `.eml` file is the whole
// message in one MIME document — headers, body and every attachment encoded
// together — and needs a real MIME parser to take apart, not a form-field
// reader.

import { simpleParser } from "mailparser";

export interface ParsedEmailFile {
  subject: string | null;
  from: string | null;
  /** Plain text, however the message stated its body. */
  bodyText: string;
  attachments: { fileName: string; buffer: Buffer }[];
}

export function isEmailFile(fileName: string, mimeType?: string): boolean {
  return fileName.toLowerCase().endsWith(".eml") || mimeType === "message/rfc822";
}

/** Strips tags crudely — used only when a message has no plain-text part at all. */
function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export async function parseEmailFile(buffer: Buffer): Promise<ParsedEmailFile> {
  const parsed = await simpleParser(buffer);
  const bodyText = parsed.text ?? (parsed.html ? stripTags(parsed.html) : "");

  return {
    subject: parsed.subject ?? null,
    from: parsed.from?.text ?? null,
    bodyText,
    attachments: (parsed.attachments ?? [])
      .filter((a) => !!a.filename)
      .map((a) => ({ fileName: a.filename as string, buffer: a.content })),
  };
}
