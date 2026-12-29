/**
 * An underwriter overriding a value the workbench read from the documents.
 *
 * The override is captured as rigorously as a decision (non-negotiable 8):
 * whether it *is* an override is computed here by comparing against the value
 * the run used, never accepted from the client; it needs a name and a reason;
 * and it is never applied to the run it disagrees with. It goes into a new run
 * of the same submission, so the run that read the documents and the run that
 * used the underwriter's figure both stay on the record.
 *
 * No model is called. An override replaces a parsed value at intake, before
 * anything reads it, so validation, exposure, COPE, triage, scoring and pricing
 * all see the same figure — a value changed after pricing would leave the
 * price describing a risk nobody is looking at.
 */
import type { SubmissionIntake } from "@/lib/underwriting-workbench/intake/types";
import type { RiskDossier } from "./types";
import { summariseSov } from "@/lib/underwriting-workbench/intake/sov";
import { parseMoney } from "@/lib/underwriting-workbench/intake/sheet";

export type OverrideField = "annual_revenue" | "tiv" | "construction" | "occupancy" | "sprinklered";

export const OVERRIDE_FIELDS: Record<OverrideField, { label: string; scope: "account" | "location"; hint: string }> = {
  annual_revenue: { label: "Annual revenue / turnover", scope: "account", hint: "An amount, e.g. 8,400,000 or 8.4m" },
  tiv: { label: "Sum insured", scope: "location", hint: "An amount, e.g. 2,500,000 or 2.5m" },
  construction: { label: "Construction", scope: "location", hint: "As the underwriter would write it" },
  occupancy: { label: "Occupancy", scope: "location", hint: "As the underwriter would write it" },
  sprinklered: { label: "Sprinklered", scope: "location", hint: "Yes or No" },
};

/** What was asked for. */
export interface OverrideRequest {
  field: OverrideField;
  /** Index into the first schedule's location rows; required for a location field. */
  locationIndex?: number | null;
  value: string;
}

/** What is recorded, and carried on every later run of the submission. */
export interface FieldOverride {
  field: OverrideField;
  label: string;
  scope: "account" | "location";
  locationIndex: number | null;
  locationRef: string | null;
  /** The value the workbench had read; null when the documents stated none. */
  previousValue: string | null;
  value: string;
  reason: string;
  by: string;
  at: string;
}

export const MIN_REASON_LENGTH = 10;

const money = (n: number) => `£${Math.round(n).toLocaleString("en-GB")}`;

/**
 * The value a field reads as in the run being overridden, from that run's own
 * dossier — the figure the underwriter was looking at when they disagreed.
 */
export function valueInRun(d: Pick<RiskDossier, "cope" | "reconciliation">, req: OverrideRequest): { value: string | null; locationRef: string | null; exists: boolean } {
  if (req.field === "annual_revenue") {
    const rf = d.reconciliation.fields.find((f) => f.field === "Annual revenue / turnover");
    return { value: rf?.reconciledValue ?? null, locationRef: null, exists: true };
  }
  const loc = d.cope.locations[req.locationIndex ?? -1];
  if (!loc) return { value: null, locationRef: null, exists: false };
  const value =
    req.field === "tiv" ? money(loc.exposure.tiv)
    : req.field === "sprinklered" ? (loc.protection.sprinklered == null ? null : loc.protection.sprinklered ? "Yes" : "No")
    : loc[req.field];
  return { value, locationRef: loc.ref, exists: true };
}

/** The value as it will be stored, or the reason it cannot be. */
export function normaliseValue(field: OverrideField, raw: string): { ok: true; value: string } | { ok: false; reason: string } {
  const v = raw.trim();
  if (!v) return { ok: false, reason: "A value is required." };
  if (field === "tiv" || field === "annual_revenue") {
    const n = parseMoney(v);
    if (n == null || !(n > 0)) return { ok: false, reason: `"${v}" is not an amount above zero.` };
    return { ok: true, value: money(n) };
  }
  if (field === "sprinklered") {
    if (/^(y|yes|true)$/i.test(v)) return { ok: true, value: "Yes" };
    if (/^(n|no|false)$/i.test(v)) return { ok: true, value: "No" };
    return { ok: false, reason: "Sprinklered must be Yes or No." };
  }
  if (v.length > 80) return { ok: false, reason: "Keep it to 80 characters." };
  return { ok: true, value: v };
}

/**
 * Checks one request against the run it disagrees with. Returns the override to
 * record, or the reason it was refused — including "that is what the run already
 * used", because an override that changes nothing is not an override.
 */
export function buildOverride(
  d: Pick<RiskDossier, "cope" | "reconciliation">,
  req: OverrideRequest,
  who: { by: string; reason: string; at: string }
): { ok: true; override: FieldOverride } | { ok: false; reason: string } {
  const spec = OVERRIDE_FIELDS[req.field];
  if (!spec) return { ok: false, reason: `${String(req.field)} cannot be overridden.` };
  if (!who.by.trim()) return { ok: false, reason: "Your name is required: an override is attributed." };
  if (who.reason.trim().length < MIN_REASON_LENGTH) return { ok: false, reason: `A reason of at least ${MIN_REASON_LENGTH} characters is required.` };
  if (spec.scope === "location" && (req.locationIndex == null || !Number.isInteger(req.locationIndex))) return { ok: false, reason: "A location field needs the location it applies to." };
  const current = valueInRun(d, req);
  if (!current.exists) return { ok: false, reason: "That location is not in the schedule." };
  const norm = normaliseValue(req.field, req.value);
  if (!norm.ok) return norm;
  // Computed, never taken from the client: an override that changes nothing is not one.
  const prev = current.value == null ? null : normaliseValue(req.field, current.value);
  if (prev?.ok && prev.value === norm.value) {
    return { ok: false, reason: `${spec.label} is already ${norm.value} in this run, so there is nothing to override.` };
  }
  return {
    ok: true,
    override: {
      field: req.field,
      label: spec.label,
      scope: spec.scope,
      locationIndex: spec.scope === "location" ? req.locationIndex! : null,
      locationRef: current.locationRef,
      previousValue: current.value,
      value: norm.value,
      reason: who.reason.trim(),
      by: who.by.trim(),
      at: who.at,
    },
  };
}

/** A later override of the same field and location replaces the earlier one. */
export function mergeOverrides(earlier: FieldOverride[], later: FieldOverride[]): FieldOverride[] {
  const key = (o: FieldOverride) => `${o.field}:${o.locationIndex ?? "account"}`;
  const map = new Map(earlier.map((o) => [key(o), o]));
  for (const o of later) map.set(key(o), o);
  return Array.from(map.values());
}

/**
 * Applies overrides to a freshly parsed intake, in place, and recomputes the
 * schedule summary so every total reads the overridden rows. Returns the
 * overrides that could not be applied, with the reason — a schedule that no
 * longer has the row is said, never skipped in silence.
 */
export function applyIntakeOverrides(intake: SubmissionIntake, overrides: FieldOverride[]): { field: string; reason: string }[] {
  const notApplied: { field: string; reason: string }[] = [];
  const schedule = intake.schedules[0];
  let touched = false;
  for (const o of overrides) {
    if (o.scope !== "location") continue;
    const row = schedule?.locations[o.locationIndex ?? -1];
    if (!row) {
      notApplied.push({ field: o.label, reason: `Location row ${(o.locationIndex ?? 0) + 1} is not in this schedule.` });
      continue;
    }
    if (o.field === "tiv") {
      row.tiv = parseMoney(o.value);
      row.tivDerived = false;
    } else if (o.field === "sprinklered") row.sprinklered = o.value === "Yes";
    else if (o.field === "construction") row.construction = o.value;
    else if (o.field === "occupancy") row.occupancy = o.value;
    touched = true;
  }
  if (schedule && touched) schedule.summary = summariseSov(schedule.locations, schedule.summary.unparsedRowCount);

  const revenue = overrides.find((o) => o.field === "annual_revenue");
  const fin = intake.financials[0];
  if (revenue && fin) {
    const n = parseMoney(revenue.value)!;
    fin.revenue = { value: n, raw: revenue.value, label: "Underwriter override", sourceLine: `Overridden by ${revenue.by}: ${revenue.reason}` } as typeof fin.revenue;
  }
  return notApplied;
}

/** The revenue figure extraction should carry, when overridden. */
export function overriddenRevenue(overrides: FieldOverride[]): string | null {
  return overrides.find((o) => o.field === "annual_revenue")?.value ?? null;
}
