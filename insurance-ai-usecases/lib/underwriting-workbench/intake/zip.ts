// Unwraps a ZIP-packaged submission into its constituent files.
//
// A broker sends the pack as one attachment for their own convenience, not
// because it is one document. Each entry inside is exactly the kind of file
// intake already knows how to read — this only removes the archive wrapper,
// so nothing downstream needs to know a zip was ever involved.

import AdmZip from "adm-zip";

export interface UnzippedFile {
  fileName: string;
  buffer: Buffer;
}

export function isZip(fileName: string, mimeType?: string): boolean {
  const lower = fileName.toLowerCase();
  return (
    lower.endsWith(".zip") ||
    mimeType === "application/zip" ||
    mimeType === "application/x-zip-compressed"
  );
}

/**
 * Every real file inside the archive, flattened to a bare filename.
 *
 * Directory entries and the junk a zip tool adds without being asked
 * (`__MACOSX/`, `.DS_Store`, `Thumbs.db`) are dropped here rather than
 * reaching classification — otherwise each one becomes a document the
 * workbench cannot place and reports to the underwriter as a gap in the
 * submission, which is a fabricated problem, not a found one.
 */
export function unzipSubmission(buffer: Buffer): UnzippedFile[] {
  const zip = new AdmZip(buffer);
  const out: UnzippedFile[] = [];

  for (const entry of zip.getEntries()) {
    if (entry.isDirectory) continue;
    const base = entry.entryName.split("/").pop() ?? entry.entryName;
    if (entry.entryName.startsWith("__MACOSX/")) continue;
    if (base === ".DS_Store" || base.toLowerCase() === "thumbs.db") continue;
    if (!base.trim()) continue;

    out.push({ fileName: base, buffer: entry.getData() });
  }

  return out;
}
