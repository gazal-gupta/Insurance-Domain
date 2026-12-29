/**
 * A plain-text PDF writer for the sample packs: Helvetica, A4, wrapped lines,
 * a header on every page, with a real text layer the intake reader extracts.
 *
 * Written here rather than installed because a PDF of lines of text is a
 * small, fixed format, and the packs only need what a broker's PDF carries
 * for reading: words in order. Nothing in the app imports this.
 */

const PAGE_W = 595;
const PAGE_H = 842;
const MARGIN = 50;
const SIZE = 10;
const LEADING = 13.5;
const WRAP = 98;

// WinAnsi codes for the characters a UK insurance document uses.
const WIN_ANSI: Record<string, number> = { "£": 0xa3, "—": 0x97, "–": 0x96, "•": 0x95, "’": 0x92, "‘": 0x91, "“": 0x93, "”": 0x94, "é": 0xe9, "×": 0xd7, "€": 0x80 };

function encode(s: string): string {
  let out = "";
  for (const ch of s) {
    const code = WIN_ANSI[ch] ?? (ch.charCodeAt(0) < 128 ? ch.charCodeAt(0) : 0x3f);
    const c = String.fromCharCode(code);
    out += c === "\\" || c === "(" || c === ")" ? `\\${c}` : code > 126 ? `\\${code.toString(8).padStart(3, "0")}` : c;
  }
  return out;
}

function wrap(line: string): string[] {
  if (line.length <= WRAP) return [line];
  const out: string[] = [];
  let rest = line;
  while (rest.length > WRAP) {
    let cut = rest.lastIndexOf(" ", WRAP);
    if (cut < 40) cut = WRAP;
    out.push(rest.slice(0, cut));
    rest = "  " + rest.slice(cut).trimStart();
  }
  out.push(rest);
  return out;
}

/**
 * Lines beginning "# " are set bold as headings; an empty string is a blank
 * line. Everything else is body text, wrapped.
 */
export function makePdf(lines: string[], header: string): Buffer {
  const rows: { text: string; bold: boolean }[] = [];
  for (const l of lines) {
    if (l.startsWith("# ")) rows.push({ text: l.slice(2), bold: true });
    else for (const w of wrap(l)) rows.push({ text: w, bold: false });
  }
  const perPage = Math.floor((PAGE_H - 2 * MARGIN - 30) / LEADING);
  const pages: { text: string; bold: boolean }[][] = [];
  for (let i = 0; i < rows.length; i += perPage) pages.push(rows.slice(i, i + perPage));
  if (pages.length === 0) pages.push([]);

  const objects: string[] = [];
  const add = (body: string) => {
    objects.push(body);
    return objects.length;
  };
  const catalog = add("");
  const pagesObj = add("");
  const f1 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  const f2 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  const kids: number[] = [];
  pages.forEach((page, p) => {
    const ops: string[] = ["BT"];
    ops.push(`/F1 8 Tf ${MARGIN} ${PAGE_H - 30} Td (${encode(`${header}    Page ${p + 1} of ${pages.length}`)}) Tj ET`);
    let y = PAGE_H - MARGIN - 20;
    for (const r of page) {
      if (r.text.length > 0) ops.push(`BT /${r.bold ? "F2" : "F1"} ${r.bold ? 11 : SIZE} Tf ${MARGIN} ${y.toFixed(1)} Td (${encode(r.text)}) Tj ET`);
      y -= LEADING;
    }
    const stream = ops.join("\n");
    const content = add(`<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`);
    kids.push(add(`<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${content} 0 R >>`));
  });
  objects[catalog - 1] = `<< /Type /Catalog /Pages ${pagesObj} 0 R >>`;
  objects[pagesObj - 1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(" ")}] /Count ${kids.length} >>`;

  let out = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
  const offsets: number[] = [];
  objects.forEach((body, i) => {
    offsets.push(Buffer.byteLength(out, "latin1"));
    out += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = Buffer.byteLength(out, "latin1");
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const o of offsets) out += `${String(o).padStart(10, "0")} 00000 n \n`;
  out += `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, "latin1");
}
