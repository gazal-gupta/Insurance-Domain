import { PDFParse } from "pdf-parse";

// Reads a binding authority agreement into pages of text.
//
// Page numbers come from here and only from here. Agent 1 extracts binder terms
// with a verbatim clause quote, and the page it is on is taken from our own
// pagination — never from the model. A model that supplies its own page number
// can be wrong about where a real quote lives, and a citation that points at the
// wrong page is worse than no citation, because it looks checkable.

export interface BinderPage {
  /** 1-based, matching what a reader sees in a PDF viewer. */
  page: number;
  text: string;
}

export interface BinderDocument {
  fileName: string;
  pageCount: number;
  pages: BinderPage[];
  /** true when the text layer is effectively absent — a scan needing the vision path. */
  looksScanned: boolean;
  charCount: number;
}

/** Below this many characters per page, there is no usable text layer. */
const SCANNED_CHARS_PER_PAGE = 80;

export async function readBinderPdf(data: Uint8Array, fileName: string): Promise<BinderDocument> {
  const parser = new PDFParse({ data });
  const parsed = await parser.getText();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- pdf-parse page objects are untyped
  const pages: BinderPage[] = parsed.pages.map((p: any, i: number) => ({
    page: i + 1,
    text: String(p.text ?? ""),
  }));

  const charCount = pages.reduce((n, p) => n + p.text.trim().length, 0);
  const looksScanned = pages.length > 0 && charCount / pages.length < SCANNED_CHARS_PER_PAGE;

  return { fileName, pageCount: pages.length, pages, looksScanned, charCount };
}

/**
 * Locates a quote in the document and returns where it actually is.
 *
 * This is the mechanism behind Agent 1's verification: the model returns a
 * clause quote, and this decides whether that text exists in the binder and on
 * which page. Matching is done on whitespace-collapsed text because PDF
 * extraction breaks lines in places the reader never sees.
 *
 * The fallback is a consecutive in-order word run rather than a fuzzy score:
 * a quote that shares scattered words with the document is not the same as a
 * quote that appears in it, and only the second one is a citation.
 */
export function locateQuote(
  doc: BinderDocument,
  quote: string
): { page: number; matched: string } | null {
  const needle = normalise(quote);
  if (needle.length < 12) return null; // too short to be evidence of anything

  for (const p of doc.pages) {
    const hay = normalise(p.text);
    if (hay.includes(needle)) return { page: p.page, matched: quote };
  }

  const needleWords = needle.split(" ");
  const minRun = Math.max(6, Math.floor(needleWords.length * 0.6));
  for (const p of doc.pages) {
    const hayWords = normalise(p.text).split(" ");
    const run = longestInOrderRun(needleWords, hayWords);
    if (run.length >= minRun) return { page: p.page, matched: run.join(" ") };
  }
  return null;
}

function normalise(s: string): string {
  return s
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function longestInOrderRun(needle: string[], hay: string[]): string[] {
  let best: string[] = [];
  for (let i = 0; i < hay.length; i++) {
    for (let j = 0; j < needle.length; j++) {
      let k = 0;
      while (i + k < hay.length && j + k < needle.length && hay[i + k] === needle[j + k]) k++;
      if (k > best.length) best = needle.slice(j, j + k);
    }
  }
  return best;
}
