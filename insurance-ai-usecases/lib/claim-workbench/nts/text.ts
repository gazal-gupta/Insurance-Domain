// Small, deliberately strict text helpers shared by the deterministic steps.
//
// Every matcher here is narrower than it looks like it needs to be. Loose
// matching is the recurring failure in this codebase: "lock" matching
// "blockwork", a vendor name pulling in every product. So phrases match on word
// boundaries, names match after normalisation only, and nothing is fuzzy.

import { ClaimDocument, LabelledField } from "@/lib/claim-workbench/nts/types";

const MONTHS: Record<string, number> = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
  july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
  jan: 1, feb: 2, mar: 3, apr: 4, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12,
};

function iso(y: number, m: number, d: number): string | null {
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt.toISOString().slice(0, 10);
}

const DATE_PATTERN =
  /\d{4}-\d{2}-\d{2}|\d{1,2}[/.]\d{1,2}[/.]\d{2,4}|\d{1,2}(?:st|nd|rd|th)?[\s-]+[A-Za-z]{3,9}\.?,?[\s-]+\d{4}/g;

function parseOne(s: string): string | null {
  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) return iso(Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]));

  // Day-first: "05/03/2027" is 5 March in the documents this reads.
  const numeric = s.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{2,4})$/);
  if (numeric) {
    const y = numeric[3].length === 2 ? 2000 + Number(numeric[3]) : Number(numeric[3]);
    return iso(y, Number(numeric[2]), Number(numeric[1]));
  }

  const worded = s.match(/^(\d{1,2})(?:st|nd|rd|th)?[\s-]+([A-Za-z]{3,9})\.?,?[\s-]+(\d{4})$/);
  if (worded) {
    const m = MONTHS[worded[2].toLowerCase()];
    if (m) return iso(Number(worded[3]), m, Number(worded[1]));
  }
  return null;
}

/** Every date in a string, in order, as ISO dates. */
export function parseDates(input: string | null | undefined): string[] {
  if (!input) return [];
  const out: string[] = [];
  for (const m of input.match(DATE_PATTERN) ?? []) {
    const d = parseOne(m.trim());
    if (d) out.push(d);
  }
  return out;
}

/** The first date in a string, or null. Never guesses. */
export function parseDate(input: string | null | undefined): string | null {
  return parseDates(input)[0] ?? null;
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((Date.parse(toIso) - Date.parse(fromIso)) / 86_400_000);
}

/** Whole months from one ISO date to another, rounded down. */
export function monthsBetween(fromIso: string, toIso: string): number {
  const a = new Date(`${fromIso}T00:00:00Z`);
  const b = new Date(`${toIso}T00:00:00Z`);
  let months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth());
  if (b.getUTCDate() < a.getUTCDate()) months -= 1;
  return months;
}

export function formatDate(isoDate: string | null): string {
  if (!isoDate) return "not stated";
  const d = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export function money(n: number, currency = "USD"): string {
  return `${currency} ${Math.round(n).toLocaleString("en-GB")}`;
}

/**
 * The first monetary amount in a string. Handles "1,250,000", "USD 13 million",
 * "37,800,000 (declared)". Null when there is none — a missing figure and a
 * zero mean different things to an adjuster.
 */
export function parseAmount(input: string | null | undefined): number | null {
  if (!input) return null;
  const m = input.match(/(\d[\d,]*(?:\.\d+)?)\s*(million|bn|m|k)?\b/i);
  if (!m) return null;
  const base = Number(m[1].replace(/,/g, ""));
  if (!Number.isFinite(base)) return null;
  const unit = (m[2] ?? "").toLowerCase();
  const mult = unit === "m" || unit === "million" ? 1_000_000 : unit === "k" ? 1_000 : unit === "bn" ? 1_000_000_000 : 1;
  return base * mult;
}

const COMPANY_SUFFIXES = /\b(limited|ltd|plc|llp|llc|inc|incorporated|corp|corporation|co|company|group|holdings)\b/g;

/** Company names compared after dropping legal-form words and punctuation. Exact after that. */
export function normaliseName(name: string | null | undefined): string {
  if (!name) return "";
  return name
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(COMPANY_SUFFIXES, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Policy and claim references compared with spacing, punctuation and case removed. */
export function normaliseRef(ref: string | null | undefined): string {
  return (ref ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

const ADDRESS_NOISE = new Set(["the", "at", "of", "and", "usa", "us", "uk", "united", "states", "kingdom"]);

export function addressTokens(address: string): string[] {
  return address
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t && !ADDRESS_NOISE.has(t));
}

/**
 * Whether two addresses are the same premises: every token of the shorter must
 * appear in the longer, and there must be at least three of them. "100 Main"
 * alone matches nothing, which is the point.
 */
export function sameAddress(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  const ta = addressTokens(a);
  const tb = addressTokens(b);
  const [shorter, longer] = ta.length <= tb.length ? [ta, tb] : [tb, ta];
  if (shorter.length < 3) return false;
  const longerSet = new Set(longer);
  return shorter.every((t) => longerSet.has(t));
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Whether `text` contains `phrase` starting on a word boundary. Word-PREFIX
 * matching: "sprinkler" matches "sprinklers" but "lock" does not match
 * "blockwork". Multi-word phrases tolerate any whitespace or hyphen between words.
 */
export function hasPhrase(text: string, phrase: string): boolean {
  const pattern = phrase.trim().split(/[\s-]+/).map(escapeRegex).join("[\\s-]+");
  return new RegExp(`(^|[^a-z0-9])${pattern}`, "i").test(text);
}

const STOPWORDS = new Set([
  "the", "a", "an", "of", "in", "at", "on", "to", "and", "or", "for", "with", "from", "by", "is", "was", "be",
  "been", "as", "that", "this", "it", "its", "into", "which", "has", "had", "have", "not", "no", "all",
]);

/**
 * Distinctive words of a phrase, lightly stemmed so "replacement" and
 * "replace", "electrical" and "electric" compare equal. Single letters are
 * kept — "Building B" is distinguished from "Building A" by exactly that token.
 */
export function distinctiveTokens(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/)) {
    if (!raw || STOPWORDS.has(raw)) continue;
    const stem = raw.length > 5 ? raw.replace(/(ment|ing|al|ed|es|s)$/, "") : raw;
    if (!out.includes(stem)) out.push(stem);
  }
  return out;
}

/** Text compared for quotation checking: whitespace, case and typographic marks flattened. */
export function normaliseForQuote(s: string): string {
  return s
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** "Label: value" lines of a text document, with their 1-based line numbers. */
export function readLabelledFields(text: string): LabelledField[] {
  const fields: LabelledField[] = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.replace(/^\s*[-*•]\s*/, "").trim();
    // A label is short, starts with a letter and carries no sentence punctuation;
    // this keeps "The fire spread to: ..." prose from being read as a field.
    const m = line.match(/^([A-Za-z][A-Za-z0-9 /()'&.,-]{1,60}?):\s+(\S.*)$/);
    if (!m) return;
    if (/[.!?]\s/.test(m[1])) return;
    fields.push({ label: m[1].trim(), value: m[2].trim(), line: i + 1 });
  });
  return fields;
}

function labelMatches(label: string, wanted: string): boolean {
  const l = label.toLowerCase().replace(/\s+/g, " ").trim();
  const w = wanted.toLowerCase().replace(/\s+/g, " ").trim();
  return l === w || hasPhrase(l, w);
}

/**
 * The first field in any document whose label matches one of `labels`. Labels
 * are tried in the order given, so list the most specific first.
 */
export function findField(
  documents: ClaimDocument[],
  labels: string[],
  kinds?: ClaimDocument["kind"][]
): { document: ClaimDocument; field: LabelledField } | null {
  const pool = kinds ? documents.filter((d) => kinds.includes(d.kind)) : documents;
  for (const wanted of labels) {
    for (const document of pool) {
      const field = document.fields.find((f) => labelMatches(f.label, wanted));
      if (field) return { document, field };
    }
  }
  return null;
}

/** Every document field whose label matches one of `labels`. */
export function findAllFields(
  documents: ClaimDocument[],
  labels: string[]
): { document: ClaimDocument; field: LabelledField }[] {
  const out: { document: ClaimDocument; field: LabelledField }[] = [];
  for (const document of documents) {
    for (const field of document.fields) {
      if (labels.some((w) => labelMatches(field.label, w))) out.push({ document, field });
    }
  }
  return out;
}
