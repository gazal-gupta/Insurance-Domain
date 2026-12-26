import { SurveyPage, SurveyChunk, SurveyCategory } from "@/lib/underwriting-workbench/survey/types";

const MAX_CHUNK_CHARS = 1600;

// Survey reports have no standard structure, so chunk boundaries are derived
// from detected topic shifts (headings) rather than page breaks — a section
// that spans pages stays one chunk, and a page holding three sections becomes
// three. Page numbers are carried through as metadata purely so findings can
// cite them.
// "4.2 Occupancy", "7.1.3 Fire Detection" — a numbered heading's text must be
// SHORT. Numbered recommendation lines ("8.1 The sprinkler certification is
// overdue and must be...") share the same prefix shape but are prose, and
// treating them as headings shreds the recommendations section into fragments,
// so the trailing text is length- and word-capped below.
const NUMBERED_HEADING = /^\s*(\d+(?:\.\d+)*)[.)]?\s+([A-Z].*)$/;
const NUMBERED_HEADING_MAX_CHARS = 60;
const NUMBERED_HEADING_MAX_WORDS = 8;

const HEADING_PATTERNS: RegExp[] = [
  // "SECTION 7 - FIRE PROTECTION", "APPENDIX B"
  /^\s*((?:SECTION|PART|APPENDIX|SCHEDULE)\s+[A-Z0-9]+[^\n]{0,80})\s*$/i,
  // "FIRE PROTECTION", "SECURITY & PROTECTIONS" — all-caps standalone line
  /^\s*([A-Z][A-Z0-9\s&/,'()\-]{4,60})\s*$/,
];

function detectHeading(line: string): string | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length > 90) return null;
  // A line ending in sentence punctuation is prose, not a heading.
  if (/[.;:,]$/.test(trimmed) && !/^\s*(?:SECTION|PART|APPENDIX)/i.test(trimmed)) return null;

  const numbered = trimmed.match(NUMBERED_HEADING);
  if (numbered) {
    const title = numbered[2].trim();
    const wordCount = title.split(/\s+/).length;
    if (title.length <= NUMBERED_HEADING_MAX_CHARS && wordCount <= NUMBERED_HEADING_MAX_WORDS) {
      return trimmed;
    }
    return null; // numbered prose (e.g. a recommendation), not a heading
  }

  return HEADING_PATTERNS.some((p) => p.test(trimmed)) ? trimmed : null;
}

/** Section headings that mark a surveyor's recommendations/action list. */
const RECOMMENDATION_SECTION = /recommend|risk improvement|deficien|action(?:s)? required|remedial/i;

// Keywords match at WORD START, not anywhere in the string. Plain substring
// matching produced false routings that were hard to spot in the output —
// "build" hit "building" (dragging the fire section into construction) and
// "lock" hit "blockwork" (dragging construction into security). Prefix
// matching still handles the intended stems: "deficien" → "deficiencies",
// "recommend" → "recommendation".
function matchesKeyword(words: string[], keyword: string): boolean {
  if (keyword.includes(" ")) return false; // multi-word handled below
  return words.some((w) => w.startsWith(keyword));
}

export function tagCategories(text: string, categories: SurveyCategory[]): string[] {
  const haystack = text.toLowerCase();
  const words = haystack.split(/[^a-z0-9]+/).filter(Boolean);
  return categories
    .filter((c) =>
      c.keywords.some((k) => (k.includes(" ") ? haystack.includes(k) : matchesKeyword(words, k)))
    )
    .map((c) => c.id);
}

// A recommendations section names every risk it touches ("sprinkler…",
// "flood plan…", "CCTV…"), so plain keyword tagging routes it into *every*
// category and the same recommendation then surfaces four times over. The
// underlying facts already live in the substantive sections, so a
// recommendations block is confined to the deficiencies pass.
function confineRecommendationChunks(chunks: SurveyChunk[]): SurveyChunk[] {
  return chunks.map((c) =>
    c.section && RECOMMENDATION_SECTION.test(c.section) && c.categories.includes("deficiencies")
      ? { ...c, categories: ["deficiencies"] }
      : c
  );
}

export function chunkSurvey(pages: SurveyPage[], categories: SurveyCategory[]): SurveyChunk[] {
  const chunks: SurveyChunk[] = [];

  let currentSection: string | null = null;
  let buffer: string[] = [];
  let bufferPage = pages[0]?.num ?? 1;
  let seq = 0;

  const flush = () => {
    const text = buffer.join("\n").trim();
    buffer = [];
    if (text.length < 20) return; // too short to evidence anything
    chunks.push({
      id: `c${++seq}`,
      page: bufferPage,
      section: currentSection,
      text,
      categories: tagCategories(text, categories),
    });
  };

  for (const page of pages) {
    for (const line of page.text.split(/\r?\n/)) {
      const heading = detectHeading(line);

      if (heading) {
        flush();
        currentSection = heading;
        bufferPage = page.num;
        continue;
      }

      if (buffer.length === 0) bufferPage = page.num;
      buffer.push(line);

      // Long sections still need splitting so extraction inputs stay tight;
      // the continuation keeps the same section label.
      if (buffer.join("\n").length >= MAX_CHUNK_CHARS) {
        flush();
        bufferPage = page.num;
      }
    }
  }
  flush();

  return confineRecommendationChunks(chunks);
}

/** Chunks relevant to one category, capped so a single call stays bounded. */
export function chunksForCategory(chunks: SurveyChunk[], categoryId: string, limit = 12): SurveyChunk[] {
  return chunks.filter((c) => c.categories.includes(categoryId)).slice(0, limit);
}

/** Heuristic: a PDF yielding very little text per page is a scan needing vision. */
export function looksScanned(pages: SurveyPage[]): boolean {
  if (pages.length === 0) return true;
  const totalChars = pages.reduce((sum, p) => sum + p.text.replace(/\s/g, "").length, 0);
  return totalChars / pages.length < 100;
}
