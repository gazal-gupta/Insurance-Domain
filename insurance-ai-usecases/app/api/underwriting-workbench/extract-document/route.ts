import { NextRequest, NextResponse } from "next/server";
import { extractTextFromFile } from "@/lib/underwriting-workbench/utils/extract-text";

const MAX_BYTES = 10 * 1024 * 1024; // 10MB

// Extracts plain text from an uploaded PDF/DOCX/TXT so the underwriter can
// review it in the submission textarea before processing — this never
// auto-triggers the (slow, costly) pipeline on its own. Shares its
// extraction logic with the inbound-email webhook via utils/extract-text.
export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get("file");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "file is required" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File too large (max 10MB)" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    const text = await extractTextFromFile(file.name, file.type, buffer);
    if (text === null) {
      return NextResponse.json({ error: "Unsupported file type — use PDF, DOCX, or TXT" }, { status: 400 });
    }

    const trimmed = text.trim();
    if (!trimmed) {
      return NextResponse.json({ error: "No text could be extracted from this document" }, { status: 422 });
    }

    return NextResponse.json({ text: trimmed });
  } catch (err) {
    console.error("extract-document failed:", err);
    return NextResponse.json({ error: `Extraction failed: ${String(err)}` }, { status: 500 });
  }
}
