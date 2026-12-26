# Exports

Generated deliverables built from [`../insurance-ai-learning-guide/`](../insurance-ai-learning-guide/README.md). **The markdown is the source of truth — everything here is regenerable and should never be edited in place.**

| File | What it is |
|---|---|
| `AI-Product-Manager-Learning-Guide.docx` | The complete guide as one Word document — 26 sections, 77 diagrams, 475 tables, ~120,000 words |
| `build-docx.js` | The generator. Markdown → docx, no pandoc required |
| `puppeteer-config.json` | Chromium settings for Mermaid rendering |

---

## Rebuilding it

Two stages: render the Mermaid diagrams to PNG, then assemble the document.

```bash
npm install @mermaid-js/mermaid-cli docx

mkdir -p build && cp ../insurance-ai-learning-guide/*.md build/
cd build
for f in [0-9]*.md README.md; do
  mmdc -i "$f" -o "rendered-$f" -p ../puppeteer-config.json -b white -s 2 -e png
done
cd ..

node build-docx.js build AI-Product-Manager-Learning-Guide.docx
```

**Render the diagram-heavy sections one at a time.** Running Chromium in a tight loop causes resource contention, and `01`, `22` and `24` fail that way — they succeed individually. The `protocolTimeout` in the config is set high for the same reason: the largest diagrams otherwise trip `Page.captureScreenshot timed out`.

## What the generator handles

Headings (mapped to Word's built-in styles so the TOC populates), tables with proportional column widths and size-scaled type for wide ones, tables nested inside blockquotes, fenced code blocks, checklists, nested lists, images, and **recursive inline emphasis** — `*italic with **bold** inside*` needs a real parser, not a regex.

## Known limitations

- **The TOC is empty until you refresh it.** Word populates TOC fields on update: open the document, select the contents page, press **F9**. This is how Word works, not a defect.
- **Links are flattened to their label text.** Cross-references between sections are meaningful in the repo and meaningless in a single document, so they are rendered as plain text rather than dead links.
- **This document was never visually inspected.** LibreOffice in the build environment could not open docx-js output at all — verified by testing a two-line document — so the file was checked structurally (valid OOXML, correct element counts, no markdown leakage) rather than by looking at rendered pages.
