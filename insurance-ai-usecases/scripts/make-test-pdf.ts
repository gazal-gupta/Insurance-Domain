// Builds a plain-text PDF from a .txt file so the survey analyser can be run
// end to end without a real surveyor's report to hand.
//
// Run with: npx tsx scripts/make-test-pdf.ts <input.txt> <output.pdf>
//
// Lines matching "===== PAGE n — Title =====" start a new PDF page, so page
// citations produced by the analyser line up with the source markers. Written
// by hand rather than pulled in as a dependency: the requirement is one font,
// ASCII text and correct xref offsets, which is less code than a library.

import { readFileSync, writeFileSync } from "fs";

const PAGE_BREAK = /^=====\s*PAGE\b/i;
const LINES_PER_PAGE = 46;

function escapePdfText(s: string): string {
  // Only WinAnsi-safe characters survive in a simple Type1 font; the rest are
  // transliterated so the text layer stays readable and searchable.
  return s
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function paginate(text: string): string[][] {
  const pages: string[][] = [];
  let current: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    if ((PAGE_BREAK.test(line) && current.length > 0) || current.length >= LINES_PER_PAGE) {
      pages.push(current);
      current = [];
    }
    current.push(line);
  }
  if (current.length > 0) pages.push(current);
  return pages;
}

function buildPdf(pages: string[][]): Buffer {
  const objects: string[] = [];
  const pageCount = pages.length;

  // Object numbering: 1 catalog, 2 pages, 3 font, then per page a page object
  // and a content stream.
  const firstPageObj = 4;
  const kids = pages.map((_, i) => `${firstPageObj + i * 2} 0 R`).join(" ");

  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = `<< /Type /Pages /Kids [${kids}] /Count ${pageCount} >>`;
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";

  pages.forEach((lines, i) => {
    const pageObj = firstPageObj + i * 2;
    const contentObj = pageObj + 1;
    objects[pageObj] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] ` +
      `/Resources << /Font << /F1 3 0 R >> >> /Contents ${contentObj} 0 R >>`;

    const body = lines
      .map((l) => `(${escapePdfText(l)}) Tj T*`)
      .join("\n");
    const stream = `BT\n/F1 10 Tf\n50 750 Td\n14 TL\n${body}\nET`;
    objects[contentObj] = `<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`;
  });

  // Serialise, tracking byte offsets for the xref table.
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  for (let n = 1; n < objects.length; n++) {
    offsets[n] = Buffer.byteLength(pdf, "latin1");
    pdf += `${n} 0 obj\n${objects[n]}\nendobj\n`;
  }

  const xrefStart = Buffer.byteLength(pdf, "latin1");
  const count = objects.length; // objects 1..N plus the free entry at 0
  pdf += `xref\n0 ${count}\n0000000000 65535 f \n`;
  for (let n = 1; n < objects.length; n++) {
    pdf += `${String(offsets[n]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return Buffer.from(pdf, "latin1");
}

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error("usage: npx tsx scripts/make-test-pdf.ts <input.txt> <output.pdf>");
  process.exit(1);
}

const pages = paginate(readFileSync(input, "utf8"));
writeFileSync(output, buildPdf(pages));
console.log(`wrote ${output} — ${pages.length} page(s)`);
