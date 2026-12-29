// Admin Studio's store: the shipped JSON is the default, a saved version wins.
//
// A threshold is a decision somebody will later ask about, so a change is never
// an edit in place: it is a new version carrying who, why and what changed, and
// the previous versions stay readable. Validation lives here, in code, rather
// than in the form, because a form can be bypassed and an out-of-range weight
// reaches every run after it.
//
// No model is called, and nothing here is a suggestion: a value is either valid
// and saved, or refused with the reason.

import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import type { StqConfig } from "@/lib/underwriting-workbench/stq/types";

import { DOCUMENT_KINDS } from "@/lib/underwriting-workbench/stq/doc-kinds";
import { validateTreaty } from "@/lib/underwriting-workbench/stq/treaty";
import { validateCargoSettings } from "@/lib/underwriting-workbench/stq/cargo";
export { DOCUMENT_KINDS };

export const CONFIG_SECTIONS = [
  "requiredDocuments",
  "requiredFields",
  "validation",
  "triage",
  "compliance",
  "baselineMinutes",
  "londonMarket",
  "renewal",
  "service",
  "cargo",
] as const;
export type ConfigSection = (typeof CONFIG_SECTIONS)[number];

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isStr = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;

/** Every reason a configuration cannot be saved. Empty means it can. */
export function validateConfig(c: StqConfig): string[] {
  const errs: string[] = [];

  if (!Array.isArray(c.requiredDocuments)) errs.push("Required documents must be a list.");
  else {
    const seen = new Set<string>();
    c.requiredDocuments.forEach((d, i) => {
      const n = `Required document ${i + 1}`;
      if (!(DOCUMENT_KINDS as readonly string[]).includes(d.kind)) errs.push(`${n}: "${d.kind}" is not a document type the intake can recognise.`);
      if (seen.has(d.kind)) errs.push(`${n}: ${d.kind} is listed twice.`);
      seen.add(d.kind);
      if (!isStr(d.label)) errs.push(`${n}: a name is required.`);
      if (!isStr(d.why)) errs.push(`${n}: say why it is needed. The broker is shown this.`);
      if (typeof d.critical !== "boolean") errs.push(`${n}: say whether it is required before a quote.`);
    });
  }

  if (!Array.isArray(c.requiredFields)) errs.push("Required fields must be a list.");
  else c.requiredFields.forEach((f, i) => {
    if (!isStr(f.field) || !isStr(f.label)) errs.push(`Required field ${i + 1}: a field key and a name are both required.`);
  });

  const v = c.validation;
  if (!v) errs.push("Validation tolerances are missing.");
  else {
    for (const [k, label, max] of [
      ["totalTolerancePct", "Total tolerance", 100],
      ["revenueTolerancePct", "Revenue tolerance", 100],
      ["maxLossRunAgeYears", "Loss run age limit", 50],
      ["maxSurveyAgeMonths", "Survey age limit", 240],
    ] as const) {
      const n = v[k];
      if (!isNum(n) || n < 0 || n > max) errs.push(`${label} must be a number from 0 to ${max}.`);
    }
  }

  const t = c.triage;
  if (!t) errs.push("Triage settings are missing.");
  else {
    const entries = Object.entries(t.weights ?? {});
    if (entries.length === 0) errs.push("Triage needs at least one weight.");
    for (const [k, w] of entries) if (!isNum(w) || w < 0 || w > 1) errs.push(`Triage weight "${k}" must be between 0 and 1.`);
    const sum = entries.reduce((n, [, w]) => n + (isNum(w) ? w : 0), 0);
    if (entries.length > 0 && Math.abs(sum - 1) > 0.001) errs.push(`Triage weights must add up to 1; they add up to ${Math.round(sum * 1000) / 1000}.`);
    const b = t.bands;
    if (!b || !isNum(b.green) || !isNum(b.amber)) errs.push("Both band thresholds are required.");
    else {
      if (b.green < 0 || b.amber > 100) errs.push("Band thresholds must sit between 0 and 100.");
      if (b.green >= b.amber) errs.push("The low-attention threshold must be below the medium-attention threshold.");
    }
    if (!isNum(t.tivComplexityCeiling) || t.tivComplexityCeiling <= 0) errs.push("The sum-insured ceiling must be above zero.");
    if (!isNum(t.locationComplexityCeiling) || t.locationComplexityCeiling <= 0) errs.push("The location ceiling must be above zero.");
  }

  const k = c.compliance;
  if (!k) errs.push("Compliance settings are missing.");
  else {
    if (!Array.isArray(k.restrictedCountries) || k.restrictedCountries.some((x) => !isStr(x))) errs.push("Restricted territories must be a list of names.");
    if (!isNum(k.premiumAuthorityLimit) || k.premiumAuthorityLimit <= 0) errs.push("The premium authority limit must be above zero.");
    if (!isNum(k.tivAuthorityLimit) || k.tivAuthorityLimit <= 0) errs.push("The sum-insured authority limit must be above zero.");
  }

  if (!Array.isArray(c.baselineMinutes) || c.baselineMinutes.length === 0) errs.push("Cycle-time baselines need at least one step.");
  else c.baselineMinutes.forEach((s) => {
    if (!isNum(s.manualMinutes) || s.manualMinutes < 0) errs.push(`Baseline "${s.label}": minutes must be zero or more.`);
    if (s.source !== "assumption" && s.source !== "observed") errs.push(`Baseline "${s.label}": say whether it is an assumption or observed.`);
  });

  // Optional sections: a line that never sees a slip need not set them, but
  // one that does sets them whole — a half-set line limit is a limit nobody chose.
  const lm = c.londonMarket;
  if (lm) {
    if (!isStr(lm.ourMarket)) errs.push("London market: name our market as it appears on a slip.");
    if (!isNum(lm.maxLinePct) || lm.maxLinePct <= 0 || lm.maxLinePct > 100) errs.push("London market: the maximum line must be above 0% and no more than 100%.");
    if (!isNum(lm.maxGrossLineAmount) || lm.maxGrossLineAmount <= 0) errs.push("London market: the maximum gross line must be above zero.");
    if (!isNum(lm.floodExposedSharePct) || lm.floodExposedSharePct < 0 || lm.floodExposedSharePct > 100) errs.push("London market: the flood-exposed share must be from 0% to 100%.");
    if (!isNum(lm.minRateAdequacy) || lm.minRateAdequacy <= 0 || lm.minRateAdequacy > 2) errs.push("London market: the price floor must be a ratio above 0 and no more than 2 (1 = our technical price).");
    if (!isNum(lm.fullLineRateAdequacy) || lm.fullLineRateAdequacy <= 0 || lm.fullLineRateAdequacy > 2) errs.push("London market: the full-line price must be a ratio above 0 and no more than 2.");
    if (isNum(lm.minRateAdequacy) && isNum(lm.fullLineRateAdequacy) && lm.minRateAdequacy > lm.fullLineRateAdequacy) errs.push("London market: the price floor cannot sit above the price for a full line.");
    if (!isNum(lm.maxBrokeragePct) || lm.maxBrokeragePct < 0 || lm.maxBrokeragePct > 50) errs.push("London market: maximum brokerage must be from 0% to 50%.");
    if (!isNum(lm.minDeductible) || lm.minDeductible < 0) errs.push("London market: the minimum deductible must be zero or more.");
    if (!Array.isArray(lm.requiredClauses)) errs.push("London market: required clauses must be a list.");
    else {
      const codes = new Set<string>();
      lm.requiredClauses.forEach((cl, i) => {
        if (!isStr(cl.code) || !isStr(cl.name)) errs.push(`London market: required clause ${i + 1} needs both a reference and a name.`);
        else if (codes.has(cl.code.toUpperCase())) errs.push(`London market: ${cl.code} is listed twice.`);
        else codes.add(cl.code.toUpperCase());
      });
    }
    const ri = lm.reinsurance;
    if (!ri) errs.push("London market: the reinsurance programme is missing.");
    else {
      if (!isNum(ri.quotaSharePct) || ri.quotaSharePct < 0 || ri.quotaSharePct >= 100) errs.push("London market: the quota share ceded must be from 0% to below 100%.");
      if (!isNum(ri.xolRetention) || ri.xolRetention < 0) errs.push("London market: the excess-of-loss retention must be zero or more.");
      if (!isNum(ri.xolLimit) || ri.xolLimit < 0) errs.push("London market: the excess-of-loss limit must be zero or more.");
    }
    if (!lm.facultative || !isNum(lm.facultative.minCedantRetentionPct) || lm.facultative.minCedantRetentionPct < 0 || lm.facultative.minCedantRetentionPct > 100)
      errs.push("London market: the cedant's minimum retention must be from 0% to 100%.");
    if (lm.lineOptionsPct !== undefined) {
      if (!Array.isArray(lm.lineOptionsPct) || lm.lineOptionsPct.length === 0 || lm.lineOptionsPct.some((x) => !isNum(x) || x <= 0 || x > 100))
        errs.push("London market: line sizes to price must each be above 0% and no more than 100%.");
      else if (new Set(lm.lineOptionsPct).size !== lm.lineOptionsPct.length) errs.push("London market: a line size to price is listed twice.");
    }
    if (lm.floodEventDamagePct !== undefined && (!isNum(lm.floodEventDamagePct) || lm.floodEventDamagePct <= 0 || lm.floodEventDamagePct > 100))
      errs.push("London market: flood-event damage must be above 0% and no more than 100%.");
    if (lm.treaty) errs.push(...validateTreaty(lm.treaty));
  }
  if (c.renewal && (!isNum(c.renewal.flagPct) || c.renewal.flagPct <= 0 || c.renewal.flagPct > 100)) errs.push("Renewal: the flag threshold must be above 0% and no more than 100%.");
  if (c.service && (!isNum(c.service.tatTargetDays) || c.service.tatTargetDays < 1 || c.service.tatTargetDays > 90 || !Number.isInteger(c.service.tatTargetDays)))
    errs.push("Service: the turnaround target must be a whole number of days from 1 to 90.");
  if (c.cargo) errs.push(...validateCargoSettings(c.cargo));

  return errs;
}

/** Which sections differ, by value. Used to say what a version changed. */
export function changedSections(before: StqConfig, after: StqConfig): ConfigSection[] {
  return CONFIG_SECTIONS.filter((s) => JSON.stringify(before[s]) !== JSON.stringify(after[s]));
}

export interface ConfigVersion {
  version: number;
  createdAt: string;
  changedBy: string;
  reason: string;
  changedSections: string[];
}

export interface EffectiveConfig {
  config: StqConfig;
  /** null = the shipped file, never edited. */
  version: number | null;
  source: "file" | "database";
}

const cache = new Map<string, { at: number; value: { config: StqConfig; version: number } | null }>();
const TTL_MS = 10_000;

export function invalidateConfig(lineId: string): void {
  cache.delete(lineId);
}

/** The latest saved version for a line, or null. A failed read is null, not an error: a run must not die because the settings table is missing. */
async function latestSaved(lineId: string): Promise<{ config: StqConfig; version: number } | null> {
  if (!isSupabaseConfigured()) return null;
  const hit = cache.get(lineId);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;
  let value: { config: StqConfig; version: number } | null = null;
  try {
    const { data } = await supabaseAdmin
      .from("uw_stq_config_versions")
      .select("config, version")
      .eq("line_id", lineId)
      .order("version", { ascending: false })
      .limit(1);
    if (data && data[0]) value = { config: data[0].config as StqConfig, version: data[0].version as number };
  } catch {
    value = null;
  }
  cache.set(lineId, { at: Date.now(), value });
  return value;
}

export function withShippedSections(saved: StqConfig, shipped: StqConfig): StqConfig {
  const out = { ...saved } as StqConfig & Record<string, unknown>;
  for (const k of CONFIG_SECTIONS) if (out[k] === undefined && shipped[k] !== undefined) (out as Record<string, unknown>)[k] = shipped[k];
  return out;
}

export async function effectiveConfig(lineId: string, shipped: StqConfig): Promise<EffectiveConfig> {
  const saved = await latestSaved(lineId);
  if (!saved) return { config: shipped, version: null, source: "file" };
  // A version saved before a section existed carries no value for it; that
  // section comes from the shipped file rather than being read as "not set".
  // Only whole missing sections are filled: anything the version did set wins.
  return { config: withShippedSections(saved.config, shipped), version: saved.version, source: "database" };
}

export async function configHistory(lineId: string, limit = 25): Promise<(ConfigVersion & { config: StqConfig })[]> {
  if (!isSupabaseConfigured()) return [];
  const { data } = await supabaseAdmin
    .from("uw_stq_config_versions")
    .select("version, created_at, changed_by, reason, changed_sections, config")
    .eq("line_id", lineId)
    .order("version", { ascending: false })
    .limit(limit);
  return (data ?? []).map((r) => ({
    version: r.version as number,
    createdAt: r.created_at as string,
    changedBy: r.changed_by as string,
    reason: r.reason as string,
    changedSections: (r.changed_sections as string[]) ?? [],
    config: r.config as StqConfig,
  }));
}

export async function saveConfigVersion(params: {
  lineId: string;
  shipped: StqConfig;
  next: StqConfig;
  changedBy: string;
  reason: string;
}): Promise<{ ok: true; version: number; changed: ConfigSection[] } | { ok: false; errors: string[] }> {
  const errors = validateConfig(params.next);
  if (!isStr(params.changedBy)) errors.push("Say who is making the change.");
  if (!isStr(params.reason) || params.reason.trim().length < 10) errors.push("Give a reason of at least ten characters; it is kept with the change.");
  if (errors.length > 0) return { ok: false, errors };
  if (!isSupabaseConfigured()) return { ok: false, errors: ["No database is configured, so a change cannot be saved. Settings stay as shipped."] };

  const current = await effectiveConfig(params.lineId, params.shipped);
  const changed = changedSections(current.config, params.next);
  if (changed.length === 0) return { ok: false, errors: ["Nothing has changed."] };

  const version = (current.version ?? 0) + 1;
  const { error } = await supabaseAdmin.from("uw_stq_config_versions").insert({
    line_id: params.lineId,
    version,
    config: params.next,
    changed_sections: changed,
    changed_by: params.changedBy.trim(),
    reason: params.reason.trim(),
  });
  if (error) {
    // The unique (line, version) index is what stops two admins saving over each other.
    return { ok: false, errors: [error.code === "23505" ? "Someone else saved a change first. Reload and try again." : `Could not save: ${error.message}`] };
  }
  invalidateConfig(params.lineId);
  return { ok: true, version, changed };
}
