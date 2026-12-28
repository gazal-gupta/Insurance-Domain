// Builds a single .docx from the learning-guide markdown, with rendered Mermaid PNGs.
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, PageBreak,
  Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle, ImageRun,
  TableOfContents, Header, Footer, PageNumber, LevelFormat, convertInchesToTwip,
} = require('docx');

const DIR = process.argv[2];
const OUT = process.argv[3];

// ---- page geometry (A4 portrait, 1" margins) --------------------------------
const PAGE_W = 11906, MARGIN = 1440;
const CONTENT_W = PAGE_W - MARGIN * 2;          // 9026 dxa
const CONTENT_PX = 6.27;                         // inches of usable width

// ---- palette ----------------------------------------------------------------
const INK = '16191A', MUTED = '5E6663', OX = '8C2F2A', RULE = 'D2D7D2', BAND = 'EFF1EE';

// ---- inline markdown -> TextRun[] -------------------------------------------
function inline(text, base = {}) {
  const runs = [];
  // strip links -> keep label ; images handled separately
  text = text.replace(/!\[[^\]]*\]\([^)]*\)/g, '');
  text = text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  // recursive: handles arbitrary nesting such as *italic with **bold** inside*
  const parse = (s, style) => {
    const acc = [];
    let buf = '', i = 0;
    const flush = () => { if (buf) { acc.push(new TextRun({ text: buf, ...style })); buf = ''; } };
    while (i < s.length) {
      // inline code — never recurses
      if (s[i] === '`') {
        const j = s.indexOf('`', i + 1);
        if (j > i) { flush(); acc.push(new TextRun({ text: s.slice(i + 1, j), ...style, font: 'Consolas', size: 18, color: OX })); i = j + 1; continue; }
      }
      // bold
      if (s.startsWith('**', i)) {
        const j = s.indexOf('**', i + 2);
        if (j > i + 1) { flush(); acc.push(...parse(s.slice(i + 2, j), { ...style, bold: true })); i = j + 2; continue; }
      }
      // italic — find the closer, stepping over any nested **…** spans
      if (s[i] === '*' || (s[i] === '_' && /[\s(]|^/.test(s[i - 1] || ''))) {
        const d = s[i];
        let k = i + 1, close = -1;
        while (k < s.length) {
          if (d === '*' && s.startsWith('**', k)) { const e = s.indexOf('**', k + 2); k = e > k ? e + 2 : k + 2; continue; }
          if (s[k] === d) { close = k; break; }
          k++;
        }
        if (close > i + 1) { flush(); acc.push(...parse(s.slice(i + 1, close), { ...style, italics: true })); i = close + 1; continue; }
      }
      buf += s[i]; i++;
    }
    flush();
    return acc;
  };
  const out = parse(text, base);
  return out.length ? out : [new TextRun({ text: '', ...base })];
}

const splitRow = (line) =>
  line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim());

function buildTable(rows, opts = {}) {
  const nCols = Math.max(...rows.map((r) => r.length));
  const total = opts.width || CONTENT_W;
  // proportion columns by their longest cell, so a narrow "#" column stays narrow
  const weight = Array.from({ length: nCols }, (_, i) =>
    Math.max(3, Math.min(60, Math.max(...rows.map((r) => (r[i] || '').length)))));
  const sum = weight.reduce((a, b) => a + b, 0);
  const widths = weight.map((w) => Math.max(700, Math.floor((w / sum) * total)));
  const drift = total - widths.reduce((a, b) => a + b, 0);
  widths[widths.length - 1] += drift;
  // shrink type as the table gets wider so 8-column tables stay legible
  const fs_ = nCols >= 7 ? 13 : nCols >= 5 ? 15 : 17;
  const mkCell = (txt, head, i) =>
    new TableCell({
      width: { size: widths[i], type: WidthType.DXA },
      shading: head ? { type: ShadingType.CLEAR, fill: BAND, color: 'auto' } : undefined,
      margins: { top: 50, bottom: 50, left: 90, right: 90 },
      children: [new Paragraph({
        spacing: { before: 20, after: 20 },
        children: inline(txt, { size: fs_, bold: head || undefined }),
      })],
    });
  return new Table({
    columnWidths: widths,
    width: { size: CONTENT_W, type: WidthType.DXA },
    borders: {
      top:   { style: BorderStyle.SINGLE, size: 2, color: RULE },
      bottom:{ style: BorderStyle.SINGLE, size: 2, color: RULE },
      left:  { style: BorderStyle.SINGLE, size: 2, color: RULE },
      right: { style: BorderStyle.SINGLE, size: 2, color: RULE },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: RULE },
      insideVertical:   { style: BorderStyle.SINGLE, size: 1, color: RULE },
    },
    rows: rows.map((r, ri) => new TableRow({
      tableHeader: ri === 0,
      children: Array.from({ length: nCols }, (_, i) => mkCell(r[i] ?? '', ri === 0, i)),
    })),
  });
}

function imageParagraph(file) {
  const buf = fs.readFileSync(file);
  // PNGs are rendered at scale 2; cap width to content width, preserve ratio
  const dim = pngSize(buf);
  let w = CONTENT_PX * 96, h = (dim.h / dim.w) * w;
  const maxH = 7.6 * 96;
  if (h > maxH) { h = maxH; w = (dim.w / dim.h) * h; }
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 160, after: 200 },
    children: [new ImageRun({ type: 'png', data: buf, transformation: { width: Math.round(w), height: Math.round(h) } })],
  });
}

function pngSize(buf) {
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

// ---- one markdown file -> docx children -------------------------------------
function convert(md, baseDir) {
  const out = [];
  const lines = md.split('\n');
  let i = 0;

  const flushPara = (buf, opts = {}) => {
    if (!buf.length) return;
    const text = buf.join(' ').trim();
    if (text) out.push(new Paragraph({
      spacing: { before: 60, after: 120 },
      indent: opts.quote ? { left: 360 } : undefined,
      border: opts.quote
        ? { left: { style: BorderStyle.SINGLE, size: 12, color: OX, space: 12 } }
        : undefined,
      children: inline(text, opts.quote ? { size: 19 } : { size: 20 }),
    }));
    buf.length = 0;
  };

  let para = [];
  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trimEnd();

    // fenced code
    if (/^\s*```/.test(line)) {
      flushPara(para);
      const fence = line.trim().slice(0, 3);
      const lang = line.trim().slice(3).trim();
      i++;
      const body = [];
      while (i < lines.length && !lines[i].trim().startsWith(fence)) { body.push(lines[i]); i++; }
      i++;
      if (lang !== 'mermaid') {           // mermaid already replaced by an image
        out.push(new Paragraph({
          spacing: { before: 120, after: 160 },
          shading: { type: ShadingType.CLEAR, fill: 'F5F6F4', color: 'auto' },
          border: {
            top:{style:BorderStyle.SINGLE,size:2,color:RULE}, bottom:{style:BorderStyle.SINGLE,size:2,color:RULE},
            left:{style:BorderStyle.SINGLE,size:2,color:RULE}, right:{style:BorderStyle.SINGLE,size:2,color:RULE},
          },
          children: body.flatMap((b, n) => [
            ...(n ? [new TextRun({ break: 1 })] : []),
            new TextRun({ text: b, font: 'Consolas', size: 16 }),
          ]),
        }));
      }
      continue;
    }

    // image (rendered mermaid)
    const img = line.match(/^\s*!\[[^\]]*\]\(([^)]+)\)\s*$/);
    if (img) {
      flushPara(para);
      const f = path.join(baseDir, decodeURIComponent(img[1]));
      if (fs.existsSync(f)) { try { out.push(imageParagraph(f)); } catch (e) {} }
      i++; continue;
    }

    // table
    if (/^\s*\|/.test(line) && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1] || '')) {
      flushPara(para);
      const rows = [splitRow(line)];
      i += 2;
      while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(splitRow(lines[i])); i++; }
      out.push(buildTable(rows));
      out.push(new Paragraph({ spacing: { after: 140 }, children: [] }));
      continue;
    }

    // heading
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      flushPara(para);
      const lvl = h[1].length;
      const txt = h[2].replace(/\{#[^}]*\}/g, '').trim();
      const map = { 1: HeadingLevel.HEADING_1, 2: HeadingLevel.HEADING_2, 3: HeadingLevel.HEADING_3,
                    4: HeadingLevel.HEADING_4, 5: HeadingLevel.HEADING_5, 6: HeadingLevel.HEADING_6 };
      out.push(new Paragraph({
        heading: map[lvl],
        spacing: { before: lvl <= 2 ? 300 : 220, after: 120 },
        keepNext: true,
        children: inline(txt),
      }));
      i++; continue;
    }

    // horizontal rule
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      flushPara(para);
      out.push(new Paragraph({
        spacing: { before: 100, after: 100 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: RULE, space: 1 } },
        children: [],
      }));
      i++; continue;
    }

    // blockquote — may contain its own table
    if (/^\s*>/.test(line)) {
      flushPara(para);
      const inner = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) {
        inner.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      const qbuf = [];
      for (let j = 0; j < inner.length; j++) {
        let t = inner[j];
        if (/^#{1,6}\s/.test(t)) t = t.replace(/^#{1,6}\s+/, '');
        // a real table inside the quote
        if (/^\s*\|/.test(t) && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(inner[j + 1] || '')) {
          flushPara(qbuf, { quote: true });
          const rows = [splitRow(t)];
          j += 2;
          while (j < inner.length && /^\s*\|/.test(inner[j])) { rows.push(splitRow(inner[j])); j++; }
          j--;
          out.push(buildTable(rows, { width: CONTENT_W - 360 }));
          out.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
          continue;
        }
        if (t.trim() === '') flushPara(qbuf, { quote: true });
        else qbuf.push(t);
      }
      flushPara(qbuf, { quote: true });
      continue;
    }

    // list item
    const li = line.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
    if (li) {
      flushPara(para);
      const depth = Math.min(Math.floor(li[1].length / 2), 2);
      const ordered = /\d/.test(li[2]);
      let txt = li[3];
      const box = txt.match(/^\[( |x|X)\]\s*(.*)$/);
      if (box) txt = (box[1] === ' ' ? '☐  ' : '☑  ') + box[2];
      out.push(new Paragraph({
        numbering: { reference: ordered ? 'num' : 'bul', level: depth },
        spacing: { before: 30, after: 30 },
        children: inline(txt, { size: 20 }),
      }));
      i++; continue;
    }

    if (line.trim() === '') { flushPara(para); i++; continue; }
    para.push(line.trim());
    i++;
  }
  flushPara(para);
  return out;
}

// ---- assemble ---------------------------------------------------------------
const files = fs.readdirSync(DIR)
  .filter((f) => /^rendered-\d\d-.*\.md$/.test(f))
  .sort();

const children = [];

// title page
const t = (text, o) => new Paragraph({ alignment: AlignmentType.CENTER, ...o,
  children: [new TextRun({ text, ...(o && o.run || {}) })] });
children.push(new Paragraph({ spacing: { before: 2600 }, children: [] }));
children.push(t('AI Product Manager', { spacing: { after: 60 }, run: { bold: true, size: 60, color: INK } }));
children.push(t('Learning Guide', { spacing: { after: 300 }, run: { bold: true, size: 60, color: INK } }));
children.push(new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { after: 900 },
  border: { top: { style: BorderStyle.SINGLE, size: 6, color: OX, space: 10 } },
  children: [new TextRun({ text: 'Insurance  ·  AI Product Management  ·  Strategy  ·  Transformation',
    size: 24, color: MUTED })],
}));
children.push(t('Twenty-five sections  ·  ~134,000 words  ·  75 diagrams', { spacing: { after: 80 }, run: { size: 21, color: MUTED } }));
children.push(t('46 worked instruments  ·  75 defense drills', { spacing: { after: 700 }, run: { size: 21, color: MUTED } }));
children.push(t('The through-line', { spacing: { after: 60 }, run: { size: 18, color: MUTED, allCaps: true } }));
children.push(t('What may the model propose here,', { run: { italics: true, size: 26, color: OX } }));
children.push(t('and what may only code decide?', { spacing: { after: 900 }, run: { italics: true, size: 26, color: OX } }));
children.push(t('August 2026', { run: { size: 20, color: MUTED } }));
children.push(new Paragraph({ children: [new PageBreak()] }));

// contents
children.push(new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { after: 200 },
  children: [new TextRun({ text: 'Contents' })] }));
children.push(new TableOfContents('Contents', { hyperlinks: true, headingStyleRange: '1-3' }));
children.push(new Paragraph({ children: [new PageBreak()] }));

// front matter — the guide's own README (build order, reading paths, indexes)
const readme = path.join(DIR, 'rendered-README.md');
if (fs.existsSync(readme)) {
  children.push(...convert(fs.readFileSync(readme, 'utf8'), DIR));
  children.push(new Paragraph({ children: [new PageBreak()] }));
}

// sections
for (const f of files) {
  const md = fs.readFileSync(path.join(DIR, f), 'utf8');
  children.push(...convert(md, DIR));
  children.push(new Paragraph({ children: [new PageBreak()] }));
}

const doc = new Document({
  creator: 'Gazal Gupta',
  title: 'AI Product Manager Learning Guide — Insurance',
  description: 'Insurance AI product management, strategy and transformation — 25 sections.',
  styles: {
    default: {
      document: { run: { font: 'Calibri', size: 20, color: INK }, paragraph: { spacing: { line: 276 } } },
      heading1: { run: { font: 'Calibri Light', size: 36, bold: true, color: INK },
                  paragraph: { spacing: { before: 360, after: 140 }, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: OX, space: 6 } } } },
      heading2: { run: { font: 'Calibri Light', size: 28, bold: true, color: INK }, paragraph: { spacing: { before: 300, after: 120 } } },
      heading3: { run: { font: 'Calibri Light', size: 24, bold: true, color: OX }, paragraph: { spacing: { before: 240, after: 100 } } },
      heading4: { run: { font: 'Calibri', size: 21, bold: true, color: MUTED }, paragraph: { spacing: { before: 200, after: 80 } } },
    },
  },
  numbering: {
    config: [
      { reference: 'bul', levels: [0, 1, 2].map((l) => ({
          level: l, format: LevelFormat.BULLET, text: ['●', '○', '▪'][l], alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: convertInchesToTwip(0.3 + l * 0.25), hanging: 200 } } } })) },
      { reference: 'num', levels: [0, 1, 2].map((l) => ({
          level: l, format: LevelFormat.DECIMAL, text: `%${l + 1}.`, alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: convertInchesToTwip(0.3 + l * 0.25), hanging: 220 } } } })) },
    ],
  },
  sections: [{
    properties: { page: { margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } } },
    headers: { default: new Header({ children: [new Paragraph({
      alignment: AlignmentType.RIGHT,
      border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: RULE, space: 6 } },
      children: [new TextRun({ text: 'AI Product Manager Learning Guide — Insurance', size: 16, color: MUTED })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ children: [PageNumber.CURRENT], size: 16, color: MUTED })] })] }) },
    children,
  }],
});

Packer.toBuffer(doc).then((b) => { fs.writeFileSync(OUT, b); console.log('wrote', OUT, (b.length / 1048576).toFixed(1) + ' MB'); });
