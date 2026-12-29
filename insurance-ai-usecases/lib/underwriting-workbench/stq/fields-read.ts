/**
 * What was read from each document, and whether the run used it.
 *
 * The Document review tab shows a file beside the details picked from it. That
 * list is built here, from the parsers' own output, so every value and every
 * locator is ours — never a model's account of what a document says.
 *
 * No model is called. "Used" is a fact about the pipeline, not a judgement:
 * the first schedule and the first loss run are the ones analysed, the
 * reconciliation ledger says which source won a figure, and a second copy of a
 * document is read but not used. Saying a value fed the price when it was only
 * parsed would be the reassuring default this workbench refuses.
 */
import type { SubmissionIntake } from "@/lib/underwriting-workbench/intake/types";
import type { ReconciliationLedger } from "./types";
import type { FieldOverride } from "./field-overrides";

export type FieldUse = "used" | "compared" | "read";

export interface FieldRead {
  document: string;
  field: string;
  value: string;
  locator: string;
  /** A detail the run's position turns on: sums insured, losses, protection, revenue, dates. */
  critical: boolean;
  use: FieldUse;
  /** Which step read it, or why it was not used. In words. */
  useNote: string;
  /** Set when an underwriter's override replaced what the document said. */
  overridden?: { by: string; reason: string; previousValue: string | null };
}

const money = (n: number | null | undefined) => (n == null ? null : `£${Math.round(n).toLocaleString("en-GB")}`);
const yesNo = (b: boolean | null) => (b == null ? null : b ? "Yes" : "No");

/** Application-form keys that the run's position turns on. */
const CRITICAL_FORM_KEYS = /insured|name|revenue|turnover|inception|effective|expiry|broker|limit|sum_insured|tiv|deductible|excess|occupation|trade|sprinkler|indemnity/i;

function label(key: string): string {
  const s = key.replace(/[_-]+/g, " ").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function buildFieldsRead(intake: SubmissionIntake, ledger: ReconciliationLedger, overrides: FieldOverride[] = []): FieldRead[] {
  const out: FieldRead[] = [];
  const push = (f: Omit<FieldRead, "value"> & { value: string | null }) => {
    if (f.value == null || f.value === "") return;
    out.push({ ...f, value: f.value });
  };

  intake.schedules.forEach((s, i) => {
    const used = i === 0;
    const use: FieldUse = used ? "used" : "read";
    const note = used ? "Read by exposure, COPE and pricing" : "Read, not used: only the first schedule in a pack is analysed";
    const rows = `${s.summary.locationCount} location row(s)`;
    push({ document: s.fileName, field: "Location count", value: String(s.summary.locationCount), locator: "location rows parsed", critical: true, use, useNote: note });
    push({ document: s.fileName, field: "Total sum insured", value: money(s.summary.totalTiv), locator: `sum of ${rows}`, critical: true, use, useNote: note });
    if (s.summary.largestLocation)
      push({ document: s.fileName, field: "Largest location", value: `${money(s.summary.largestLocation.tiv)}${s.summary.largestLocation.address ? ` — ${s.summary.largestLocation.address}` : ""}`, locator: s.summary.largestLocation.ref ? `row ${s.summary.largestLocation.ref}` : rows, critical: true, use, useNote: note });
    if (s.summary.topFiveConcentrationPct != null)
      push({ document: s.fileName, field: "Top five locations' share", value: `${s.summary.topFiveConcentrationPct.toFixed(0)}%`, locator: rows, critical: false, use, useNote: note });
    push({ document: s.fileName, field: "Sprinklered locations", value: `${s.summary.sprinkleredCount} yes · ${s.summary.unsprinkleredCount} no · ${s.summary.sprinklerUnknownCount} not stated`, locator: "sprinkler column", critical: true, use, useNote: used ? "Read by the protection score and COPE" : note });
    if (s.summary.oldestYearBuilt != null)
      push({ document: s.fileName, field: "Oldest building", value: String(s.summary.oldestYearBuilt), locator: "year-built column", critical: false, use, useNote: note });
    if (s.summary.unparsedRowCount > 0)
      push({ document: s.fileName, field: "Rows that could not be read", value: String(s.summary.unparsedRowCount), locator: rows, critical: true, use: "read", useNote: "Left out of every total — raised for the underwriter" });
  });

  intake.lossRuns.forEach((l, i) => {
    const used = i === 0;
    const use: FieldUse = used ? "used" : "read";
    const note = used ? "Read by loss analysis and the loss-history score" : "Read, not used: only the first loss run in a pack is analysed";
    const rows = `${l.summary.claimCount} claim row(s)`;
    if (l.nilDeclared) push({ document: l.fileName, field: "Nil claims declared", value: l.nilDeclaration ?? "Yes", locator: "declaration on the sheet", critical: true, use, useNote: note });
    push({ document: l.fileName, field: "Claim count", value: String(l.summary.claimCount), locator: "claim rows parsed", critical: true, use, useNote: note });
    push({ document: l.fileName, field: "Open claims", value: String(l.summary.openCount), locator: "status column", critical: true, use, useNote: note });
    push({ document: l.fileName, field: "Loss incurred (total)", value: money(l.summary.totalIncurred), locator: `sum of ${rows}`, critical: true, use, useNote: note });
    push({ document: l.fileName, field: "Paid", value: money(l.summary.totalPaid), locator: `sum of ${rows}`, critical: false, use, useNote: note });
    push({ document: l.fileName, field: "Outstanding reserve", value: money(l.summary.totalReserve), locator: `sum of ${rows}`, critical: false, use, useNote: note });
    if (l.summary.largestLoss)
      push({ document: l.fileName, field: "Largest loss", value: `${money(l.summary.largestLoss.amount)}${l.summary.largestLoss.description ? ` — ${l.summary.largestLoss.description}` : ""}`, locator: l.summary.largestLoss.claimRef ? `claim ${l.summary.largestLoss.claimRef}` : rows, critical: true, use, useNote: note });
    if (l.summary.years.length > 0)
      push({ document: l.fileName, field: "Years covered", value: `${Math.min(...l.summary.years)}–${Math.max(...l.summary.years)}`, locator: "date-of-loss column", critical: false, use, useNote: note });
    if (l.summary.frequencyPerYear != null)
      push({ document: l.fileName, field: "Claims per year", value: l.summary.frequencyPerYear.toFixed(1), locator: rows, critical: true, use, useNote: note });
  });

  for (const a of intake.acordForms) {
    for (const [key, value] of Object.entries(a.fields)) {
      const critical = CRITICAL_FORM_KEYS.test(key);
      push({ document: a.fileName, field: label(key), value, locator: `form field "${key}"`, critical, use: critical ? "used" : "read", useNote: critical ? "Read into the submission's key facts" : "Read, kept for reference" });
    }
  }

  for (const s of intake.surveyReports) {
    const note = "Read by the survey and protection checks";
    const p = s.protection;
    const loc = (needle: string) => p.sourceLines.find((l) => l.toLowerCase().includes(needle)) ?? "survey text";
    push({ document: s.fileName, field: "Inspection date", value: s.inspectionDate, locator: "survey header", critical: true, use: "used", useNote: note });
    push({ document: s.fileName, field: "Surveyor", value: s.surveyor, locator: "survey header", critical: false, use: "read", useNote: "Read, kept for reference" });
    push({ document: s.fileName, field: "Construction", value: s.construction, locator: "construction section", critical: true, use: "used", useNote: note });
    push({ document: s.fileName, field: "Occupancy", value: s.occupancy, locator: "occupancy section", critical: true, use: "used", useNote: note });
    push({ document: s.fileName, field: "Sprinklered", value: yesNo(p.sprinklered), locator: loc("sprinkler"), critical: true, use: "used", useNote: note });
    push({ document: s.fileName, field: "Fire alarm", value: yesNo(p.fireAlarm), locator: loc("alarm"), critical: true, use: "used", useNote: note });
    push({ document: s.fileName, field: "Centrally monitored", value: yesNo(p.centrallyMonitored), locator: loc("monitor"), critical: false, use: "used", useNote: note });
    push({ document: s.fileName, field: "Fire and Rescue attendance", value: p.fireBrigadeResponseMinutes != null ? `${p.fireBrigadeResponseMinutes} min` : null, locator: loc("minute"), critical: false, use: "used", useNote: note });
    push({ document: s.fileName, field: "Overall grade", value: s.overallGrade, locator: "survey summary", critical: false, use: "read", useNote: "Read, kept for reference" });
    if (s.recommendations.length > 0) {
      const open = s.recommendations.filter((r) => r.status !== "completed").length;
      push({ document: s.fileName, field: "Recommendations", value: `${s.recommendations.length} raised · ${open} not complete`, locator: "recommendations section", critical: true, use: "used", useNote: note });
    }
  }

  for (const f of intake.financials) {
    const figs: [string, typeof f.revenue, boolean][] = [
      ["Annual revenue / turnover", f.revenue, true],
      ["EBITDA", f.ebitda, false],
      ["Total assets", f.totalAssets, false],
      ["Net debt", f.netDebt, false],
    ];
    for (const [name, fig, critical] of figs) {
      if (!fig) continue;
      push({ document: f.fileName, field: name, value: money(fig.value), locator: fig.label, critical, use: critical ? "used" : "read", useNote: critical ? "Read into revenue checks" : "Read, kept for reference" });
    }
  }

  // The reconciliation ledger is the record of which source won a figure two
  // documents both stated. A source that lost is "compared", never "used".
  for (const rf of ledger.fields) {
    for (const src of rf.sources) {
      const won = src.document === rf.reconciledSource.document && src.locator === rf.reconciledSource.locator;
      const existing = out.find((o) => o.document === src.document && o.field === rf.field && o.locator === src.locator);
      const use: FieldUse = won ? "used" : "compared";
      const useNote = won ? `Used for this run — ${rf.reason}` : `Compared, not used — ${rf.reason}`;
      if (existing) {
        existing.use = use;
        existing.useNote = useNote;
        existing.critical = true;
      } else {
        out.push({ document: src.document, field: rf.field, value: src.value, locator: src.locator, critical: true, use, useNote });
      }
    }
  }

  // A form field stating a figure the ledger reconciled from another document
  // lost that comparison, even though the form was read — say so rather than
  // leaving it marked as used beside the figure that actually was.
  for (const o of out) {
    if (!o.locator.startsWith("form field")) continue;
    const ledgerField = FORM_TO_LEDGER.find(([re]) => re.test(o.locator))?.[1];
    const rf = ledgerField ? ledger.fields.find((f) => f.field === ledgerField) : undefined;
    if (rf && rf.reconciledSource.document !== o.document) {
      o.use = "compared";
      o.useNote = `Compared, not used — ${rf.reason}`;
    }
  }

  // An overridden value is shown as what it is: the underwriter's figure, used
  // by this run, with the document's own value and the reason beside it.
  for (const o of overrides) {
    const document = `Underwriter override — ${o.by}`;
    const where = o.scope === "location" ? `location row ${(o.locationIndex ?? 0) + 1}${o.locationRef ? ` (${o.locationRef})` : ""}` : "account level";
    out.push({
      document,
      field: o.scope === "location" ? `${o.label} — ${where}` : o.label,
      value: o.value,
      locator: where,
      critical: true,
      use: "used",
      useNote: `Overridden: ${o.reason}`,
      overridden: { by: o.by, reason: o.reason, previousValue: o.previousValue },
    });
    if (o.field === "annual_revenue") {
      for (const x of out) if (x.field === o.label && x.document !== document && x.use === "used") {
        x.use = "compared";
        x.useNote = `Replaced by an underwriter override (${o.value}) — ${o.reason}`;
      }
    }
  }

  return out;
}

const FORM_TO_LEDGER: [RegExp, string][] = [
  [/revenue|turnover/i, "Annual revenue / turnover"],
  [/total_tiv|sum_insured|insured_value/i, "Total sum insured"],
  [/locations/i, "Location count"],
];
