import fs from "node:fs";
import path from "node:path";
import type { BinderConfig, BinderTerm, BinderTermKind } from "./types";
import { locateQuote, readBinderPdf } from "../ingest/binder-pdf";

const DIR = path.join(process.cwd(), "data", "bordereaux-workbench", "binders", "uk_property_sme");

export const UK_PROPERTY_SME: BinderConfig = {
  id: "uk_property_sme",
  label: "UK Property SME",
  shortLabel: "Property",
  accentColor: "#7C3AED",
  isFullyWired: true,

  classOfBusiness: "Commercial Property",
  additionalMandatoryFields: ["CR0052", "CR0054", "CR0049"],
  bordereauTypes: ["risk", "premium", "claims"],

  binderDocumentPath: path.join(DIR, "binder-schedule.pdf"),
  binderPromptGuidance:
    "A UK property binder states its limits as a maximum total sum insured any one risk, a minimum deductible, an aggregate limit of liability, an estimated premium income and a gross premium income limit. Territory is usually stated as a positive permission followed by an explicit prohibition.",

  expectedColumnVocabulary: {
    CR0052: ["total sum insured", "tsi", "declared value", "sum insured"],
    CR0049: ["risk postcode", "situation postcode", "property postcode"],
    CR0054: ["excess", "deductible", "xs"],
  },

  accumulationBasis: "postcode",
  territories: ["GB"],

  demoFiles: [
    {
      id: "ugly-june-2026",
      label: "June 2026 — as received",
      expectation:
        "sum insured over the GBP 5m per-risk limit, one risk outside territory, one row taxed at 20% where 12% is due, one duplicate certificate reference",
      path: path.join(process.cwd(), "data", "bordereaux-workbench", "demo", "uk_property_sme", "ugly-june-2026.xlsx"),
    },
    {
      id: "clean-june-2026",
      label: "June 2026 — clean control",
      expectation: "no findings of any severity",
      path: path.join(process.cwd(), "data", "bordereaux-workbench", "demo", "uk_property_sme", "clean-june-2026.xlsx"),
    },
  ],
};

// ---------------------------------------------------------------------------
// Terms
// ---------------------------------------------------------------------------

interface TermsFile {
  binder: {
    programme_id: string;
    umr: string;
    coverholder_name: string;
    binder_reference: string;
    period_start: string;
    period_end: string;
    document_name: string;
    source: string;
  };
  terms: {
    id: string;
    kind: BinderTermKind;
    value: unknown;
    value_number?: number;
    currency?: string;
    clause_ref: string;
    clause_quote: string;
    page: number;
  }[];
}

export interface LoadedBinder {
  binder: TermsFile["binder"];
  terms: BinderTerm[];
  blocked: { id: string; reason: string }[];
}

/**
 * Loads the binder terms and verifies every one against the source document.
 *
 * A term whose quote cannot be located is BLOCKED, not flagged: a fabricated
 * limit produces fabricated breaches against a real coverholder, and a breach
 * report is not a place for "probably". The page also comes from the located
 * position rather than from the terms file, so a citation cannot point at the
 * wrong page even if the file says otherwise.
 */
export async function loadBinder(verifyAgainstPdf = true): Promise<LoadedBinder> {
  const file: TermsFile = JSON.parse(fs.readFileSync(path.join(DIR, "terms.json"), "utf8"));

  if (!verifyAgainstPdf) {
    return {
      binder: file.binder,
      terms: file.terms.map((t) => ({
        id: t.id,
        kind: t.kind,
        value: t.value as BinderTerm["value"],
        value_number: t.value_number,
        currency: t.currency,
        clause_ref: t.clause_ref,
        clause_quote: t.clause_quote,
        verified: false,
        page: t.page,
      })),
      blocked: [],
    };
  }

  const doc = await readBinderPdf(new Uint8Array(fs.readFileSync(UK_PROPERTY_SME.binderDocumentPath)), "binder-schedule.pdf");

  const terms: BinderTerm[] = [];
  const blocked: { id: string; reason: string }[] = [];

  for (const t of file.terms) {
    const located = locateQuote(doc, t.clause_quote);
    if (!located) {
      blocked.push({ id: t.id, reason: `clause quote not found in ${doc.fileName}` });
      continue;
    }
    terms.push({
      id: t.id,
      kind: t.kind,
      value: t.value as BinderTerm["value"],
      value_number: t.value_number,
      currency: t.currency,
      clause_ref: t.clause_ref,
      clause_quote: t.clause_quote,
      verified: true,
      page: located.page, // our own location, never the file's claim
    });
  }

  return { binder: file.binder, terms, blocked };
}

export function term(terms: BinderTerm[], kind: BinderTermKind): BinderTerm | undefined {
  return terms.find((t) => t.kind === kind && t.verified);
}
