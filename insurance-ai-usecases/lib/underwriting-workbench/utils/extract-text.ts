// Shared PDF/DOCX/TXT -> plain text extraction, used by both the manual
// upload route (extract-document) and the inbound-email webhook, so the two
// entry points can't silently drift in what file types they accept.

export async function extractPdf(buffer: Buffer): Promise<string> {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return result.text;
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
  return null; // unsupported type -- caller decides whether that's an error or just skipped
}
