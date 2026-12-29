// Flattens a raw upload batch before classification ever sees it.
//
// A broker sends the pack as one zip, or forwards it as one email with the
// real documents riding along as attachments, for their own convenience —
// not because it is one document. This removes those wrappers so nothing
// downstream needs to know either was ever involved: intake still classifies
// and parses a flat list of PDFs, spreadsheets and text files exactly as it
// always did.
//
// Deliberately its own module rather than living in intake/index.ts: the file
// list it takes and returns is the same shape as `IntakeFile`, described
// structurally here to avoid importing back from the barrel that imports it.

import { isZip, unzipSubmission } from "@/lib/underwriting-workbench/intake/zip";
import { isEmailFile, parseEmailFile } from "@/lib/underwriting-workbench/intake/eml";

interface RawFile {
  fileName: string;
  buffer: Buffer;
  mimeType?: string;
}

/**
 * How many expansion passes to run before giving up.
 *
 * A real pack nests at most one level — a zip of documents, or an email with
 * a zipped attachment. This only guards against a pathological or hostile
 * file (a zip that contains itself) looping forever; it is not a limit a
 * genuine submission should ever approach.
 */
const MAX_EXPANSION_PASSES = 5;

export async function expandIntakeFiles(
  files: RawFile[],
  onProgress?: (message: string) => void
): Promise<RawFile[]> {
  let current = files;

  for (let pass = 0; pass < MAX_EXPANSION_PASSES; pass++) {
    const hasWrapper = current.some((f) => isZip(f.fileName, f.mimeType) || isEmailFile(f.fileName, f.mimeType));
    if (!hasWrapper) break;

    const next: RawFile[] = [];
    for (const file of current) {
      if (isZip(file.fileName, file.mimeType)) {
        const contents = unzipSubmission(file.buffer);
        onProgress?.(`${file.fileName}: archive expanded into ${contents.length} file(s).`);
        for (const c of contents) next.push({ fileName: c.fileName, buffer: c.buffer });
        continue;
      }

      if (isEmailFile(file.fileName, file.mimeType)) {
        const email = await parseEmailFile(file.buffer);
        const label = email.subject ? `${file.fileName} ("${email.subject}")` : file.fileName;
        onProgress?.(
          `${label}: read as an email — body kept as text, ${email.attachments.length} attachment(s) extracted.`
        );
        if (email.bodyText.trim()) {
          const header = [email.from ? `From: ${email.from}` : null, email.subject ? `Subject: ${email.subject}` : null]
            .filter(Boolean)
            .join("\n");
          next.push({
            fileName: `${file.fileName.replace(/\.eml$/i, "")} (email body).txt`,
            buffer: Buffer.from(header ? `${header}\n\n${email.bodyText}` : email.bodyText, "utf8"),
          });
        }
        for (const a of email.attachments) next.push({ fileName: a.fileName, buffer: a.buffer });
        continue;
      }

      next.push(file);
    }
    current = next;
  }

  return current;
}
