import { z } from "zod";
import { createHash } from "crypto";
import { callLlmWithRetry, callLlmVision } from "@/lib/underwriting-workbench/llm";
import { chunkSurvey, chunksForCategory, looksScanned } from "@/lib/underwriting-workbench/survey/chunk";
import { verifyQuote } from "@/lib/underwriting-workbench/survey/verify-citation";
import {
  checkSupportDeterministic,
  judgeSupport,
  combineSupport,
} from "@/lib/underwriting-workbench/survey/verify-support";
import { PROPERTY_SURVEY_CATEGORIES } from "@/lib/underwriting-workbench/survey/categories";
import {
  SurveyPage,
  SurveyChunk,
  SurveyFinding,
  SurveyAnalysis,
  SurveyCategory,
} from "@/lib/underwriting-workbench/survey/types";

/** Cap on pages transcribed via vision — bounds cost/latency on large scans. */
const MAX_VISION_PAGES = 10;

export type SurveyProgressEvent =
  | { type: "stage_start"; stage: string; label: string; message: string }
  | { type: "stage_complete"; stage: string; label: string; message: string }
  | { type: "stage_error"; stage: string; message: string };

export type OnSurveyProgress = (e: SurveyProgressEvent) => void;

// The model chooses only a chunk_id and a supporting quote. Page and section
// numbers come from our own chunk metadata, never from the model — so a
// citation's location cannot be fabricated even if the model wanted to.
const categoryFindingsSchema = z.object({
  findings: z.array(
    z.object({
      finding: z.string(),
      severity: z.enum(["info", "attention", "deficiency"]),
      chunk_id: z.string(),
      quote: z.string(),
    })
  ),
});

function buildCategoryPrompt(category: SurveyCategory): string {
  return `You are the Survey Report Analyser in a commercial property underwriting workbench.
You are reading extracts from a property survey report and extracting findings for ONE risk category: ${category.label}.

What to extract for this category:
${category.guidance}

Rules — these are absolute:
1. Only report what the supplied extracts actually say. Never infer, assume, or draw on general knowledge about buildings or insurance.
2. Every finding MUST include the chunk_id of the extract it came from (the id shown after "### EXTRACT"), and a "quote" copied VERBATIM from that extract's SURVEY TEXT — character for character. Do not paraphrase, summarise, correct, or reformat the quote.
2a. The quote must contain ONLY survey text. Never include the "### EXTRACT" line, the "(metadata …)" line, or the "SURVEY TEXT:" label — those are not part of the survey.
2b. The quote must actually support the finding you wrote. A quote that is merely nearby in the same extract is not acceptable.
3. If the extracts contain nothing relevant to ${category.label}, return an empty findings array. An empty result is correct and expected; do not invent findings to fill space.
4. severity: "deficiency" if the surveyor identifies a defect, shortfall, expiry, non-compliance, or required action; "attention" if it is a risk-relevant fact an underwriter should weigh; "info" if it is neutral descriptive detail.
5. "finding" should be one clear sentence an underwriter can act on. Do not put the extract id, chunk reference, page number or any bracketed marker inside the finding text — the chunk_id field already records where it came from.

Respond with a single JSON object matching the required schema. No prose outside the JSON.` as const;
}

function renderChunks(chunks: SurveyChunk[]): string {
  return chunks
    .map(
      (c) =>
        `### EXTRACT ${c.id}\n` +
        `(metadata — not part of the survey text: page ${c.page}${c.section ? `, section "${c.section}"` : ""})\n` +
        `SURVEY TEXT:\n${c.text}`
    )
    .join("\n\n---\n\n");
}

// Models sometimes copy the metadata line above into the quote. That is our
// own scaffolding rather than survey text, so it is stripped before the quote
// is verified or stored — otherwise a quote that is really valid gets blocked
// (or displayed with our plumbing embedded in it).
function stripChunkScaffolding(quote: string): string {
  return quote
    .replace(/^###\s*EXTRACT\s+\S+\s*/i, "")
    .replace(/^\(metadata[^)]*\)\s*/i, "")
    .replace(/^\(page\s+\d+[^)]*\)\s*/i, "")
    .replace(/^\[chunk_id:[^\]]*\]\s*/i, "")
    .replace(/^SURVEY TEXT:\s*/i, "")
    .trim();
}

// The same scaffolding leak as stripChunkScaffolding, on the other field: the
// model appends the extract id it used to the finding text ("… lacks sprinkler
// coverage (c2)"). Left in, it reaches the underwriter as noise and — because
// the marker carries a digit — the support check reads "c2" as a figure the
// survey never states and flags a sound finding.
function stripFindingScaffolding(finding: string): string {
  return finding
    .replace(/\s*[([]\s*(?:chunk[\s_-]*)?c\d+\s*[)\]]\s*/gi, " ")
    .replace(/\s*[([]\s*(?:from\s+)?extract\s+\S+?\s*[)\]]\s*/gi, " ")
    .replace(/\s+([.,;:])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

async function transcribeScannedPages(
  buffer: Buffer,
  emit: OnSurveyProgress
): Promise<SurveyPage[]> {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: buffer });
  try {
    const shots = await parser.getScreenshot({ scale: 1.5 });
    const pages = shots.pages.slice(0, MAX_VISION_PAGES);
    const transcribed: SurveyPage[] = [];

    for (const shot of pages) {
      emit({
        type: "stage_start",
        stage: `vision_page_${shot.pageNumber}`,
        label: `Transcribing page ${shot.pageNumber}`,
        message: `Scanned document — reading page ${shot.pageNumber} of ${pages.length} with a vision model…`,
      });
      const base64 = Buffer.from(shot.data).toString("base64");
      const text = await callLlmVision(
        "Transcribe ALL text visible on this survey report page, verbatim and in reading order. Preserve section headings and numbering exactly as they appear. Output only the transcribed text, with no commentary.",
        [base64]
      );
      transcribed.push({ num: shot.pageNumber, text });
      emit({
        type: "stage_complete",
        stage: `vision_page_${shot.pageNumber}`,
        label: `Transcribing page ${shot.pageNumber}`,
        message: `Page ${shot.pageNumber} transcribed (${text.length} characters).`,
      });
    }
    return transcribed;
  } finally {
    await parser.destroy();
  }
}

export async function analyseSurvey(opts: {
  buffer: Buffer;
  fileName: string;
  categories?: SurveyCategory[];
  onProgress?: OnSurveyProgress;
}): Promise<SurveyAnalysis> {
  const { buffer, fileName } = opts;
  const categories = opts.categories ?? PROPERTY_SURVEY_CATEGORIES;
  const emit = opts.onProgress ?? (() => {});
  const startedAt = Date.now();
  let totalTokens = 0;

  const documentHash = createHash("sha256").update(buffer).digest("hex");

  // 1 — read the PDF
  emit({
    type: "stage_start",
    stage: "read",
    label: "Reading survey document",
    message: "Extracting the text layer from the survey PDF…",
  });
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: buffer });
  let pages: SurveyPage[];
  try {
    const result = await parser.getText();
    pages = result.pages.map((p) => ({ num: p.num, text: p.text }));
  } finally {
    await parser.destroy();
  }

  const scanned = looksScanned(pages);
  emit({
    type: "stage_complete",
    stage: "read",
    label: "Reading survey document",
    message: scanned
      ? `${pages.length} page(s) found with little or no text layer — treating as a scanned document.`
      : `${pages.length} page(s) of text extracted.`,
  });

  // 2 — scanned documents have no text layer to chunk, so transcribe first
  if (scanned) {
    pages = await transcribeScannedPages(buffer, emit);
  }

  // 3 — chunk on topic boundaries and route chunks to categories
  emit({
    type: "stage_start",
    stage: "chunk",
    label: "Structuring the report",
    message: "Splitting the report at topic boundaries and tagging each section by risk category…",
  });
  const chunks = chunkSurvey(pages, categories);
  emit({
    type: "stage_complete",
    stage: "chunk",
    label: "Structuring the report",
    message: `${chunks.length} section(s) identified across ${pages.length} page(s).`,
  });

  // 4 — one grounded extraction pass per category
  const findings: SurveyFinding[] = [];
  const categoriesWithNoContent: string[] = [];
  let blockedCount = 0;
  let unsupportedCount = 0;
  let weakCount = 0;
  let supportCheckSkipped = false;

  for (const category of categories) {
    const relevant = chunksForCategory(chunks, category.id);
    if (relevant.length === 0) {
      categoriesWithNoContent.push(category.id);
      emit({
        type: "stage_complete",
        stage: category.id,
        label: category.label,
        message: "No content in this survey relates to this category — nothing extracted.",
      });
      continue;
    }

    emit({
      type: "stage_start",
      stage: category.id,
      label: category.label,
      message: `Reading ${relevant.length} relevant section(s) for ${category.label.toLowerCase()} findings…`,
    });

    try {
      const { text, totalTokens: tokens } = await callLlmWithRetry(
        buildCategoryPrompt(category),
        renderChunks(relevant),
        categoryFindingsSchema
      );
      totalTokens += tokens;
      const parsed = categoryFindingsSchema.parse(JSON.parse(text));

      // Guardrail 1 — is the citation real? Unknown chunk or unverifiable
      // quote => blocked, not shown.
      const candidates: { raw: (typeof parsed.findings)[number]; quote: string; source: SurveyChunk }[] = [];
      for (const raw of parsed.findings) {
        const source = relevant.find((c) => c.id === raw.chunk_id);
        const quote = stripChunkScaffolding(raw.quote);
        if (!source || !verifyQuote(quote, source.text)) {
          blockedCount++;
          continue;
        }
        candidates.push({ raw: { ...raw, finding: stripFindingScaffolding(raw.finding) }, quote, source });
      }

      // Guardrail 2 — does that real quote actually state the finding? Code
      // checks first (free and reproducible), then one isolated judging call
      // covering the whole category.
      const flagsByIndex = candidates.map((c) =>
        checkSupportDeterministic({
          finding: c.raw.finding,
          severity: c.raw.severity,
          quote: c.quote,
          sourceText: c.source.text,
        })
      );

      let judged: Awaited<ReturnType<typeof judgeSupport>>["verdicts"] = new Map();
      if (candidates.length > 0) {
        emit({
          type: "stage_start",
          stage: `${category.id}_support`,
          label: `${category.label} — evidence check`,
          message: `Re-checking ${candidates.length} finding(s) against their quotes alone, to catch claims the survey text does not actually make…`,
        });
        try {
          const res = await judgeSupport(
            candidates.map((c) => ({ finding: c.raw.finding, quote: c.quote }))
          );
          judged = res.verdicts;
          totalTokens += res.tokens;
        } catch (err) {
          // A guardrail that cannot run must not delete evidence. Findings fall
          // back to the deterministic flags and are marked as un-rechecked.
          supportCheckSkipped = true;
          emit({
            type: "stage_error",
            stage: `${category.id}_support`,
            message: `Evidence check could not run (${String(err)}) — findings kept but not independently re-checked.`,
          });
        }
      }

      let kept = 0;
      let dropped = 0;
      let weak = 0;
      candidates.forEach((c, i) => {
        const { support, notes } = combineSupport(flagsByIndex[i], judged.get(i));
        if (support === "unsupported") {
          unsupportedCount++;
          dropped++;
          return;
        }
        if (support === "weak") {
          weakCount++;
          weak++;
        }
        findings.push({
          category: category.id,
          finding: c.raw.finding,
          severity: c.raw.severity,
          citation: { page: c.source.page, section: c.source.section, quote: c.quote },
          verified: true,
          support,
          supportNotes: notes,
        });
        kept++;
      });

      const detail = [
        dropped > 0 ? `${dropped} dropped — quote real but did not support the claim` : null,
        weak > 0 ? `${weak} flagged as only partly supported` : null,
      ]
        .filter(Boolean)
        .join("; ");

      emit({
        type: "stage_complete",
        stage: category.id,
        label: category.label,
        message:
          kept === 0
            ? `No evidenced findings for this category.${dropped > 0 ? ` ${dropped} claim(s) dropped — their quotes did not support them.` : ""}`
            : `${kept} evidenced finding(s) extracted, each cited to a page and section${detail ? ` (${detail})` : ""}.`,
      });
    } catch (err) {
      emit({ type: "stage_error", stage: category.id, message: String(err) });
    }
  }

  return {
    documentHash,
    fileName,
    pageCount: pages.length,
    chunkCount: chunks.length,
    scanned,
    findings,
    blockedCount,
    unsupportedCount,
    weakCount,
    supportCheckSkipped,
    categoriesWithNoContent,
    totalTokens,
    processingTimeMs: Date.now() - startedAt,
  };
}
