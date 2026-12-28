import fs from "node:fs";
import path from "node:path";

// UK Sanctions List — the sole official list of UK sanctions designations.
//
// Since 28 January 2026 the UK publishes ONE list (the UK Sanctions List, run by
// the Foreign, Commonwealth & Development Office). The OFSI Consolidated List
// this module used to read is reported as no longer updated, and designations
// made after that date carry a UK Sanctions List "Unique ID" and no OFSI Group
// ID. Entries designated before then keep their OFSI Group ID for continuity.
//
// This is a reference corpus, exactly like UC4's CISA KEV catalogue: the
// screening agent never generates a designation, so it cannot invent one. Every
// hit resolves to a real entry published by the UK government.
//
// The file is fetched by scripts/fetch-uk-sanctions-list.ts and is NOT in git —
// see that script for why a frozen copy is the wrong answer for a sanctions list.
//
// TWO tests guard the list, because "stale" and "retired" are different faults:
//   1. FRESHNESS — is my copy recent?       (days since it was fetched)
//   2. SOURCE OF RECORD — is this still the list the authority publishes?
//      (the fetch records where the copy came from, and the file must have the
//      UK Sanctions List's own columns). A recent copy of a retired list passes
//      test 1 and fails test 2 — which is exactly the case the OFSI list became.

export const SOURCE_URL = "https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.csv";

const DIR = path.join(process.cwd(), "data", "bordereaux-workbench", "screening");
export const DEFAULT_CSV = path.join(DIR, "uk-sanctions-list.csv");
export const DEFAULT_META = path.join(DIR, "uk-sanctions-list.fetch.json");

/**
 * A copy older than this (days since it was FETCHED) is refused rather than used.
 * The list changes several times a month, so the default is tight; override with
 * SANCTIONS_MAX_AGE_DAYS when running offline demos.
 */
export const MAX_LIST_AGE_DAYS = Number(process.env.SANCTIONS_MAX_AGE_DAYS ?? 30);

/** A real list has thousands of entries; fewer means a truncated file or an error page. */
export const MIN_PLAUSIBLE_ROWS = 1000;

export interface SanctionsTarget {
  /** The UK Sanctions List unique ID — the primary identifier from 28 Jan 2026. */
  uniqueId: string;
  /** The legacy OFSI Group ID, present only for entries designated before 28 Jan 2026. */
  ofsiGroupId: string;
  /** Full name assembled from the list's Name 1..6 columns, in reading order. */
  name: string;
  /** "Primary name" or an alias type, as published. */
  nameType: string;
  regime: string;
  country: string;
}

export interface SanctionsList {
  /** Most recent per-entry "Last Updated" date in the file (ISO), or null if the file has none. */
  publishedIso: string | null;
  /** When this copy was fetched (ISO). Freshness is measured from here. */
  fetchedIso: string;
  ageDays: number;
  sourceUrl: string;
  targets: SanctionsTarget[];
  byNormalisedName: Map<string, SanctionsTarget[]>;
}

/** The copy is missing or unreadable. */
export class SanctionsListUnavailable extends Error {}
/** Test 1 failed: the copy is older than the limit. */
export class SanctionsListStale extends Error {}
/** Test 2 failed: the copy is not from, or not in the format of, the list the authority publishes. */
export class SanctionsListRetired extends Error {}

export interface LoadOptions {
  csvPath?: string;
  metaPath?: string;
  now?: number;
  maxAgeDays?: number;
  allowStale?: boolean;
  /** Tests only: the minimum number of rows a copy must have. */
  minRows?: number;
  /** Tests only: bypass the module cache. */
  noCache?: boolean;
}

/** Minimal RFC-4180 line splitter — the file quotes fields containing commas. */
export function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inQuotes) {
      if (c === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (c === '"') inQuotes = false;
      else cur += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") {
      out.push(cur);
      cur = "";
    } else cur += c;
  }
  out.push(cur);
  return out;
}

/**
 * Splits CSV text into records, honouring quoted fields that contain newlines
 * (the Statement of Reasons and Other Information columns are multi-line).
 */
export function splitCsvRecords(text: string): string[][] {
  const records: string[][] = [];
  let cur: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') inQuotes = false;
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") {
      cur.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      cur.push(field);
      field = "";
      if (cur.length > 1 || cur[0] !== "") records.push(cur);
      cur = [];
    } else field += c;
  }
  if (field !== "" || cur.length) {
    cur.push(field);
    if (cur.length > 1 || cur[0] !== "") records.push(cur);
  }
  return records;
}

/**
 * Normalises a party name for comparison. Deliberately conservative: it folds
 * case, punctuation and whitespace, and nothing else. It does NOT strip company
 * suffixes or transliterate — those change which entity a name refers to, and a
 * sanctions false positive is expensive while a false negative is a criminal
 * offence. Widening happens in the matcher (Agent 7), with the widening stated
 * on the finding.
 */
export function normaliseName(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Accepts DD/MM/YYYY or YYYY-MM-DD (optionally with a time); returns ISO date or null. */
export function parseDate(d: string): string | null {
  const s = d.trim();
  let m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

let cache: { key: string; list: SanctionsList } | null = null;

export function loadSanctionsList(opts: LoadOptions = {}): SanctionsList {
  const csvPath = opts.csvPath ?? DEFAULT_CSV;
  const metaPath = opts.metaPath ?? DEFAULT_META;
  const now = opts.now ?? Date.now();
  const maxAge = opts.maxAgeDays ?? MAX_LIST_AGE_DAYS;
  const key = `${csvPath}|${metaPath}`;

  if (!opts.noCache && cache && cache.key === key && !opts.allowStale) {
    const age = Math.floor((now - Date.parse(cache.list.fetchedIso)) / 86_400_000);
    if (age <= maxAge) return { ...cache.list, ageDays: age };
  }

  if (!fs.existsSync(csvPath) || !fs.existsSync(metaPath)) {
    throw new SanctionsListUnavailable(
      `UK Sanctions List not found at ${csvPath}. Run: npx tsx scripts/fetch-uk-sanctions-list.ts`
    );
  }

  // -- Test 2, part one: where did this copy come from? ---------------------
  let meta: { source_url?: string; fetched_at?: string };
  try {
    meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
  } catch {
    throw new SanctionsListUnavailable(`Could not read the fetch record at ${metaPath}`);
  }
  if (meta.source_url !== SOURCE_URL) {
    throw new SanctionsListRetired(
      `This copy was fetched from ${meta.source_url ?? "an unrecorded source"}, not from the UK Sanctions List (${SOURCE_URL}). ` +
        `The OFSI Consolidated List is no longer updated; a recent copy of it is not a current list. Re-fetch from the UK Sanctions List.`
    );
  }
  const fetchedMs = Date.parse(meta.fetched_at ?? "");
  if (Number.isNaN(fetchedMs)) throw new SanctionsListUnavailable(`The fetch record at ${metaPath} has no valid fetched_at`);

  // -- Parse, header-driven (the file's own column names, wherever they sit) --
  const records = splitCsvRecords(fs.readFileSync(csvPath, "utf8"));
  const headerIdx = records.findIndex((r) => r.some((c) => c.trim() === "Name 6") && r.some((c) => c.trim() === "Unique ID"));

  // -- Test 2, part two: is it the UK Sanctions List's own format? ----------
  if (headerIdx < 0) {
    throw new SanctionsListRetired(
      `${csvPath} does not have the UK Sanctions List columns ("Unique ID", "Name 6"). ` +
        `It may be the retired OFSI Consolidated List format or not a sanctions file at all.`
    );
  }

  const header = records[headerIdx].map((h) => h.trim());
  const col = (...names: string[]) => {
    for (const n of names) {
      const i = header.indexOf(n);
      if (i >= 0) return i;
    }
    return -1;
  };
  const nameCols = ["Name 1", "Name 2", "Name 3", "Name 4", "Name 5", "Name 6"].map((n) => col(n));
  const uniqueCol = col("Unique ID");
  const ofsiCol = col("OFSI Group ID");
  const nameTypeCol = col("Name type");
  const regimeCol = col("Regime Name", "Regime");
  const countryCol = col("Address Country", "Country", "Nationality");
  const updatedCol = col("Last Updated");

  const targets: SanctionsTarget[] = [];
  let published: string | null = null;
  for (let i = headerIdx + 1; i < records.length; i++) {
    const cells = records[i];
    // Name 6 is the family name and Name 1..5 are given names, so reading order
    // is 1..6 — the list's own column order is a presentation choice, not the name.
    const name = nameCols
      .map((c) => (c >= 0 ? (cells[c] ?? "").trim() : ""))
      .filter(Boolean)
      .join(" ")
      .trim();
    if (!name) continue;
    const upd = updatedCol >= 0 ? parseDate(cells[updatedCol] ?? "") : null;
    if (upd && (!published || upd > published)) published = upd;
    targets.push({
      uniqueId: uniqueCol >= 0 ? (cells[uniqueCol] ?? "").trim() : "",
      ofsiGroupId: ofsiCol >= 0 ? (cells[ofsiCol] ?? "").trim() : "",
      name,
      nameType: nameTypeCol >= 0 ? (cells[nameTypeCol] ?? "").trim() : "",
      regime: regimeCol >= 0 ? (cells[regimeCol] ?? "").trim() : "",
      country: countryCol >= 0 ? (cells[countryCol] ?? "").trim() : "",
    });
  }

  if (targets.length < (opts.minRows ?? MIN_PLAUSIBLE_ROWS)) {
    throw new SanctionsListUnavailable(
      `${csvPath} has only ${targets.length} named entries; a real UK Sanctions List has thousands. The download may be truncated.`
    );
  }

  const byNormalisedName = new Map<string, SanctionsTarget[]>();
  for (const t of targets) {
    const k = normaliseName(t.name);
    byNormalisedName.set(k, [...(byNormalisedName.get(k) ?? []), t]);
  }

  const fetchedIso = new Date(fetchedMs).toISOString();
  const ageDays = Math.floor((now - fetchedMs) / 86_400_000);
  const list: SanctionsList = { publishedIso: published, fetchedIso, ageDays, sourceUrl: SOURCE_URL, targets, byNormalisedName };
  cache = { key, list };

  // -- Test 1: freshness ----------------------------------------------------
  if (ageDays > maxAge && !opts.allowStale) {
    throw new SanctionsListStale(
      `The UK Sanctions List copy was fetched ${ageDays} days ago (${fetchedIso.slice(0, 10)}), older than the ${maxAge}-day limit. ` +
        `Refresh it: npx tsx scripts/fetch-uk-sanctions-list.ts`
    );
  }
  return list;
}

/**
 * Exact match on the normalised name. This is the floor, not the screening
 * agent: real screening needs alias handling and fuzzy scoring, and that is
 * Agent 7's job — where every widening of the match must be recorded on the
 * finding so a reviewer can see WHY a name was flagged. (Aliases are already
 * rows in the published list, so an exact match on an alias is found here.)
 */
export function findExact(name: string, list = loadSanctionsList()): SanctionsTarget[] {
  return list.byNormalisedName.get(normaliseName(name)) ?? [];
}
