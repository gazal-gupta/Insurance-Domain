import fs from "node:fs";
import path from "node:path";

// The CRS v5.2 field dictionary and its authored validator overlay.
//
// Two files, deliberately separate:
//   fields-v5.2.json  — extracted from Lloyd's published User Guide by
//                       scripts/build-crs-dictionary.ts. Field IDs, names,
//                       requirement level per bordereau context, source page.
//   validators.json   — ours. Types, patterns, allowed values, header aliases.
//                       The standard does not publish these machine-readably.
//
// Keeping them apart means it stays obvious which claims trace to Lloyd's and
// which are our engineering — which matters the moment a coverholder disputes
// a validation failure.

export type Requirement = "mandatory" | "conditional" | "optional";

export type CrsContext =
  | "risk"
  | "premium_core_risk"
  | "premium_paid"
  | "claims"
  | "claims_reporting";

export interface CrsContextRule {
  requirement: Requirement;
  condition_summary: string | null;
}

export interface CrsFieldRecord {
  id: string;
  label: string;
  contexts: Partial<Record<CrsContext, CrsContextRule>>;
  source_page: number;
}

export type CrsValueType =
  | "string"
  | "number"
  | "currency_amount"
  | "date"
  | "boolean"
  | "enum"
  | "code";

export interface CrsValidator {
  type: CrsValueType;
  pattern?: string;
  patternAppliesWhen?: string;
  allowedValues?: string[];
  aliases?: string[];
  example?: string;
  note?: string;
}

export interface CrsField extends CrsFieldRecord {
  validator: CrsValidator | null;
}

interface DictionaryFile {
  standard: string;
  version: string;
  published: string;
  source_url: string;
  extracted_at: string;
  contexts: string[];
  field_count: number;
  fields: CrsFieldRecord[];
}

interface ValidatorFile {
  version: string;
  fields: Record<string, CrsValidator>;
}

const DATA_DIR = path.join(process.cwd(), "data", "bordereaux-workbench", "crs");

let cache: {
  version: string;
  sourceUrl: string;
  byId: Map<string, CrsField>;
  aliasIndex: Map<string, string[]>;
} | null = null;

/** Lowercase, strip punctuation and collapse whitespace. Used on both sides of an alias comparison. */
export function normaliseHeader(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[_\-/\\]+/g, " ")
    .replace(/[^a-z0-9%\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function load() {
  if (cache) return cache;

  const dict: DictionaryFile = JSON.parse(
    fs.readFileSync(path.join(DATA_DIR, "fields-v5.2.json"), "utf8")
  );
  const overlay: ValidatorFile = JSON.parse(
    fs.readFileSync(path.join(DATA_DIR, "validators.json"), "utf8")
  );

  const byId = new Map<string, CrsField>();
  for (const f of dict.fields) {
    byId.set(f.id, { ...f, validator: overlay.fields[f.id] ?? null });
  }

  // An alias can legitimately point at more than one field — "original
  // currency" is both CR0020 (premium) and CR0109 (claims), and "transaction
  // type" is both CR0022 and CR0056. The index therefore maps to a LIST, and
  // callers must disambiguate by bordereau context and sample values. Silently
  // returning the first match is the over-broad-matching bug.
  const aliasIndex = new Map<string, string[]>();
  for (const [id, v] of Object.entries(overlay.fields)) {
    if (!byId.has(id)) {
      throw new Error(`validators.json references ${id}, which is not in the extracted dictionary`);
    }
    for (const alias of v.aliases ?? []) {
      const key = normaliseHeader(alias);
      aliasIndex.set(key, [...(aliasIndex.get(key) ?? []), id]);
    }
    const labelKey = normaliseHeader(byId.get(id)!.label);
    if (!aliasIndex.get(labelKey)?.includes(id)) {
      aliasIndex.set(labelKey, [...(aliasIndex.get(labelKey) ?? []), id]);
    }
  }

  cache = { version: dict.version, sourceUrl: dict.source_url, byId, aliasIndex };
  return cache;
}

export function getField(id: string): CrsField | null {
  return load().byId.get(id) ?? null;
}

export function allFields(): CrsField[] {
  return Array.from(load().byId.values());
}

export function dictionaryVersion(): string {
  return load().version;
}

/** Fields the standard makes unconditionally mandatory for a bordereau context. */
export function mandatoryFields(context: CrsContext): CrsField[] {
  return allFields().filter((f) => f.contexts[context]?.requirement === "mandatory");
}

/**
 * Candidate field IDs for a source header. Returns every match — resolving the
 * ambiguity is the mapping validator's job, using sample values and the file's
 * bordereau context.
 */
export function candidatesForHeader(header: string): string[] {
  return Array.from(candidatesWithSpecificity(header).keys());
}

/**
 * Candidate field IDs with the specificity of the alias that matched, measured
 * in words.
 *
 * Specificity is what separates a real match from an accidental one. "Total Sum
 * Insured" matches the three-word alias `total sum insured` for CR0052 and also
 * the one-word alias `insured` for CR0035 — and without a tiebreak the second
 * one survives, because a string-typed field accepts every sample value and can
 * never be eliminated by the validator. The longest alias that matched wins.
 */
export function candidatesWithSpecificity(header: string): Map<string, number> {
  const idx = load().aliasIndex;
  const key = normaliseHeader(header);
  const out = new Map<string, number>();

  const exact = idx.get(key);
  if (exact) {
    const strength = key.split(" ").filter(Boolean).length;
    exact.forEach((id) => out.set(id, Math.max(out.get(id) ?? 0, strength)));
    return out;
  }

  // Whole-word containment, never substring: "premium" must not match inside
  // "premiums paid to date" by accident of letters, only by whole words.
  // Word-prefix matching is what fixed the same bug class in UC4.
  const words = key.split(" ").filter(Boolean);
  if (words.length === 0) return out;

  // Array.from, not `for...of` over the Map — spreading/iterating a Map needs
  // downlevelIteration under this tsconfig.
  for (const [aliasKey, ids] of Array.from(idx.entries())) {
    const aliasWords = aliasKey.split(" ").filter(Boolean);
    const allPresent = aliasWords.every((w: string) => words.some((h) => h === w || h.startsWith(w)));
    if (!allPresent) continue;
    for (const id of ids) out.set(id, Math.max(out.get(id) ?? 0, aliasWords.length));
  }
  return out;
}

// ---------------------------------------------------------------------------
// Value validation — the gate a proposed mapping must pass
// ---------------------------------------------------------------------------

export interface ValueCheck {
  ok: boolean;
  reason: string | null;
}

const NUMBER_LIKE = /^-?[\d,\s]*\d(?:\.\d+)?$/;

/** Strips the presentation a spreadsheet applies to a number: £1,200.00, (500), 45 231. */
export function parseAmount(raw: string): number | null {
  let s = raw.trim();
  if (!s) return null;
  let negative = false;
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1);
  }
  s = s.replace(/^[£$€]|[£$€]$/g, "").replace(/[A-Z]{3}$/i, "").trim();
  if (s.startsWith("-")) {
    negative = true;
    s = s.slice(1);
  }
  if (!NUMBER_LIKE.test(s)) return null;
  const n = Number(s.replace(/[,\s]/g, ""));
  if (!Number.isFinite(n)) return null;
  return negative ? -n : n;
}

/**
 * Excel dates arrive as serial numbers, ISO strings, or dd/mm/yyyy text — and
 * dd/mm vs mm/dd is genuinely ambiguous for the first twelve days of a month.
 * This returns a verdict on whether the value COULD be a date, not a parsed
 * date; committing to a calendar interpretation happens in ingestion where the
 * whole column can be inspected at once.
 */
export function looksLikeDate(raw: string): boolean {
  const s = raw.trim();
  if (!s) return false;
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return true;
  if (/^\d{1,2}[/.\-]\d{1,2}[/.\-]\d{2,4}$/.test(s)) return true;
  if (/^\d{1,2}\s+[A-Za-z]{3,9}\s+\d{2,4}$/.test(s)) return true;
  // Excel serial: days since 1899-12-30. Bound it to 1990-2100 so a plain
  // quantity like "42" is not read as a date.
  const n = Number(s);
  if (Number.isFinite(n) && n >= 32874 && n <= 73415) return true;
  return false;
}

export function checkValue(field: CrsField, raw: string): ValueCheck {
  const v = field.validator;
  const value = raw?.trim() ?? "";
  if (!v) return { ok: true, reason: null }; // no overlay yet — cannot judge, must not reject
  if (value === "") return { ok: true, reason: null }; // emptiness is the row validator's business

  switch (v.type) {
    case "number":
    case "currency_amount": {
      const n = parseAmount(value);
      if (n === null) return { ok: false, reason: `"${value}" is not a number` };
      return { ok: true, reason: null };
    }
    case "date":
      return looksLikeDate(value)
        ? { ok: true, reason: null }
        : { ok: false, reason: `"${value}" is not a date` };
    case "enum": {
      const allowed = v.allowedValues ?? [];
      const hit = allowed.some((a) => a.toLowerCase() === value.toLowerCase());
      return hit
        ? { ok: true, reason: null }
        : { ok: false, reason: `"${value}" is not one of ${allowed.join(", ")}` };
    }
    case "code": {
      if (!v.pattern) return { ok: true, reason: null };
      // A conditional pattern (UK postcode format on GB risks only) cannot be
      // judged from the value alone, so it is not applied here. Applying it
      // blind would reject valid non-GB rows — the over-broad-matching failure.
      if (v.patternAppliesWhen) return { ok: true, reason: null };
      return new RegExp(v.pattern).test(value.toUpperCase())
        ? { ok: true, reason: null }
        : { ok: false, reason: `"${value}" does not match ${v.pattern}` };
    }
    case "boolean":
      return /^(y|n|yes|no|true|false|1|0)$/i.test(value)
        ? { ok: true, reason: null }
        : { ok: false, reason: `"${value}" is not a boolean` };
    default:
      return { ok: true, reason: null };
  }
}

/**
 * The mapping gate. A proposed column -> field mapping is accepted only if the
 * sample values pass the field's own validator. Model confidence is not an
 * input here, deliberately: a confident wrong mapping distorts premium,
 * aggregate exposure and loss reporting across a whole programme.
 */
export function validateMapping(
  fieldId: string,
  sampleValues: string[]
): { accepted: boolean; failures: { value: string; reason: string }[] } {
  const field = getField(fieldId);
  if (!field) return { accepted: false, failures: [{ value: "", reason: `unknown field ${fieldId}` }] };

  const failures: { value: string; reason: string }[] = [];
  for (const v of sampleValues) {
    const res = checkValue(field, v);
    if (!res.ok) failures.push({ value: v, reason: res.reason! });
  }
  return { accepted: failures.length === 0, failures };
}
