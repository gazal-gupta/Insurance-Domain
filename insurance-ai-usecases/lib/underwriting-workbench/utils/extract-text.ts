// Shared PDF/DOCX/TXT/spreadsheet -> plain text extraction, used by both the
// manual upload route (extract-document) and the inbound-email webhook, so the
// two entry points can't silently drift in what file types they accept.
//
// Spreadsheets are flattened to readable lines here so any existing caller
// accepts them. That is a fallback, not the real path: a loss run or schedule
// should go through lib/underwriting-workbench/intake, which parses the table
// into structured records instead of text a model has to re-read.

import { isSpreadsheet } from "@/lib/underwriting-workbench/intake/sheet";

export async function extractPdf(buffer: Buffer): Promise<string> {
  return (await extractPdfWithPages(buffer)).text;
}

/**
 * The text and how many pages it came from.
 *
 * The page count is what separates "a short document" from "a scan nobody can
 * read": eighty characters is plausible for a covering note and impossible for
 * twelve pages of proposal form.
 */
export async function extractPdfWithPages(buffer: Buffer): Promise<{ text: string; pageCount: number }> {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return { text: result.text, pageCount: result.total ?? result.pages?.length ?? 0 };
  } finally {
    await parser.destroy();
  }
}

export async function extractDocx(buffer: Buffer): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

export async function extractTextFromFile(name: string, mimeType: string, buffer: Buffer): Promise<string | null> {
  const lower = name.toLowerCase();
  if (lower.endsWith(".pdf") || mimeType === "application/pdf") {
    return extractPdf(buffer);
  }
  if (
    lower.endsWith(".docx") ||
    mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return extractDocx(buffer);
  }
  if (lower.endsWith(".txt") || mimeType === "text/plain") {
    return buffer.toString("utf8");
  }
  if (isSpreadsheet(name, mimeType)) {
    return flattenSpreadsheet(buffer, name);
  }
  return null; // unsupported type -- caller decides whether that's an error or just skipped
}

/**
 * Renders a spreadsheet as "header: value" lines. Row count is capped because
 * a thousand-row schedule would swamp an extraction prompt, and the cap is
 * reported so a truncated file is never mistaken for a complete one.
 */
export async function flattenSpreadsheet(buffer: Buffer, name: string): Promise<string> {
  const { readSpreadsheet } = await import("@/lib/underwriting-workbench/intake/sheet");
  const tables = await readSpreadsheet(buffer, name);
  const parts: string[] = [];
  for (const t of tables) {
    if (t.rows.length === 0) continue;
    parts.push(`[sheet: ${t.sheetName}]`);
    for (const row of t.rows.slice(0, 50)) {
      const line = t.headers
        .map((h) => {
          const v = row[h];
          return v == null || String(v).trim() === "" ? null : `${h}: ${String(v).trim()}`;
        })
        .filter(Boolean)
        .join(" | ");
      if (line) parts.push(line);
    }
    if (t.rows.length > 50) parts.push(`… ${t.rows.length - 50} further row(s) not shown.`);
  }
  return parts.join("\n");
}
