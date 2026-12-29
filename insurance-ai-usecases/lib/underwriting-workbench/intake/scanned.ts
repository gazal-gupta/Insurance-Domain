// Scanned documents in a submission pack.
//
// A broker pack routinely contains a PDF that is a photograph of paper: a
// signed proposal form, a surveyor's report someone printed and scanned, an
// acknowledgement on letterhead. `pdf-parse` returns almost nothing for those,
// and nothing is exactly what a one-line file returns too.
//
// That is the failure this module exists to prevent. A document nobody could
// read must not reach the dossier looking like a document that was read and
// found to contain little: the first is a gap in the submission, the second is
// a fact about it.
//
// So the rule here matches the one in compliance — **a check that did not run
// is not a pass**:
//
//  - a PDF whose text layer is too thin to be real text is detected, not
//    guessed at;
//  - a vision model transcribes it when one is reachable, and what served is
//    recorded, never assumed;
//  - when none is reachable the document is marked unreadable and deferred for
//    a human, rather than contributing an empty string to extraction.

import { callLlmVision, providerChainLabel } from "@/lib/underwriting-workbench/llm";

/**
 * Pages beyond this are not transcribed. A fifty-page scanned survey would
 * otherwise spend a vision call per page; the cap is reported so a partial
 * transcription is never mistaken for a whole one.
 */
export const MAX_TRANSCRIBE_PAGES = 10;

/**
 * Below this many non-space characters per page, a PDF is a scan.
 *
 * Twenty-five, not the hundred the survey analyser uses, and the difference is
 * deliberate. A survey report is never legitimately short, so a thin page there
 * is always a scan. A submission pack is full of documents that are genuinely
 * two lines long — a covering note, an acknowledgement, a one-line instruction
 * from the broker — and calling one of those a scan is worse than missing a
 * scan: it spends vision calls on it, and when no model answers it raises a
 * critical finding against a document that was perfectly readable.
 *
 * A page of scanned paper yields nothing, or a few stray characters the
 * scanner's software recognised in a letterhead. Nothing real lands under
 * twenty-five.
 */
export const MIN_CHARS_PER_PAGE = 25;

export function isTextLayerThin(text: string, pageCount: number): boolean {
  if (pageCount <= 0) return false;
  return text.replace(/\s/g, "").length / pageCount < MIN_CHARS_PER_PAGE;
}

export interface ScanOutcome {
  /** The text to carry forward: the transcription, or what little was there. */
  text: string;
  /** True when a vision model produced the text above. */
  transcribed: boolean;
  /** Which provider and model answered. Null when none did. */
  transcribedBy: string | null;
  pageCount: number;
  pagesTranscribed: number;
  /**
   * Set when the document could not be read. The dossier shows this rather
   * than treating an unread scan as an empty one.
   */
  unreadableReason: string | null;
  /** Set when it was read, but not all of it. Read is not the same as whole. */
  partialReason: string | null;
}

/**
 * Reads a PDF that has no usable text layer.
 *
 * Returns what it managed, and says plainly when that is nothing. It never
 * throws for a missing model: a submission with one unreadable attachment
 * still has to produce a dossier, with the gap stated on it.
 */
export async function readScannedPdf(buffer: Buffer, fileName: string, thinText: string, pageCount: number): Promise<ScanOutcome> {
  const base: ScanOutcome = {
    text: thinText,
    transcribed: false,
    transcribedBy: null,
    pageCount,
    pagesTranscribed: 0,
    unreadableReason: null,
    partialReason: null,
  };

  let shots: { pages: { pageNumber: number; data: Uint8Array }[] };
  try {
    const { PDFParse } = await import("pdf-parse");
    const parser = new PDFParse({ data: buffer });
    try {
      shots = await parser.getScreenshot({ scale: 1.5 });
    } finally {
      await parser.destroy();
    }
  } catch (err) {
    return {
      ...base,
      unreadableReason: `${fileName} has no readable text layer and its pages could not be rendered for transcription (${err instanceof Error ? err.message : String(err)}).`,
    };
  }

  const pages = shots.pages.slice(0, MAX_TRANSCRIBE_PAGES);
  const parts: string[] = [];
  for (const shot of pages) {
    try {
      const text = await callLlmVision(
        "Transcribe ALL text visible on this page of an insurance submission document, verbatim and in reading order. Preserve headings, labels, form field values and table rows exactly as they appear. Output only the transcribed text, with no commentary.",
        [Buffer.from(shot.data).toString("base64")]
      );
      parts.push(text);
    } catch (err) {
      // One page failing mid-way leaves a partial transcription, which is
      // worse than none: a form read up to the limits section and no further
      // would be treated as a form with no limits on it.
      return {
        ...base,
        unreadableReason: `${fileName} appears to be a scanned document and no vision model could read it (${err instanceof Error ? err.message : String(err)}). Nothing on it has been relied on.`,
      };
    }
  }

  const combined = parts.join("\n\n").trim();
  if (combined.length === 0) {
    return {
      ...base,
      unreadableReason: `${fileName} appears to be a scanned document and transcription returned nothing. Nothing on it has been relied on.`,
    };
  }

  return {
    text: combined,
    transcribed: true,
    // The chain's label, not a claim about who served: callLlmVision does not
    // report back which provider answered, and naming one that did not would
    // assert something untrue about which model saw the submission.
    transcribedBy: providerChainLabel(),
    pageCount,
    pagesTranscribed: pages.length,
    unreadableReason: null,
    partialReason:
      shots.pages.length > MAX_TRANSCRIBE_PAGES
        ? `Only the first ${MAX_TRANSCRIBE_PAGES} of ${shots.pages.length} pages of ${fileName} were transcribed, so anything after page ${MAX_TRANSCRIBE_PAGES} has not been read.`
        : null,
  };
}
