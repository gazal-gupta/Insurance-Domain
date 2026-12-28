import type { BinderTerm, BinderTermKind } from "../binders/types";
import { locateQuote, type BinderDocument } from "../ingest/binder-pdf";
import { binderTermsSchema, buildBinderTermsPrompt, type BinderTermsOutput } from "../prompts/agent1_binder_terms";
import { runAgent, type AgentMetric } from "./run";
import type { Invoke } from "../llm";

// Agent 1 — Binder Terms Extractor. LLM in, verified structure out.
//
// Two guardrails, not one, and they answer different questions:
//
//   1. Is the quote real? The clause text is located in the source PDF by code.
//      Unlocatable -> the term is BLOCKED, never shown with a caveat, because a
//      fabricated limit produces fabricated breaches against a named company.
//   2. Does the quote support the figure? For a numeric term, the number must
//      appear in the quote it came from. A model can copy a real sentence
//      perfectly and attach the wrong limit to it — that passes guardrail 1
//      completely, and it is the failure that matters most here.
//
// Page numbers come from where the quote was located, never from the model.

export interface BinderExtractionResult {
  coverholderName: string | null;
  umr: string | null;
  terms: BinderTerm[];
  blocked: { kind: string; clauseRef: string; reason: string }[];
  notFound: string[];
  metric: AgentMetric;
}

/** Digits in a quote, with separators stripped, so "GBP 5,000,000" yields 5000000. */
function figuresIn(text: string): number[] {
  const out: number[] = [];
  for (const m of Array.from(text.matchAll(/\d[\d,.\s]*/g))) {
    const cleaned = m[0].replace(/[,\s]/g, "").replace(/\.$/, "");
    const n = Number(cleaned);
    if (Number.isFinite(n)) out.push(n);
    // "5,000,000" also reads as "5" then "000" to a careless parser; keep the
    // whole-token value only, which is what the regex above produces.
  }
  return out;
}

/**
 * Is the figure grounded in the quote? Accepts the number itself, and the
 * number written in units of thousands or millions ("GBP 5 million"), because
 * both are how a schedule states a limit.
 */
function figureIsGrounded(value: number, quote: string): boolean {
  const figures = figuresIn(quote);
  if (figures.includes(value)) return true;
  if (/million/i.test(quote) && figures.includes(value / 1_000_000)) return true;
  if (/thousand/i.test(quote) && figures.includes(value / 1_000)) return true;
  return false;
}

export async function extractBinderTerms(args: {
  runId: string;
  doc: BinderDocument;
  guidance: string;
  invoke?: Invoke;
}): Promise<BinderExtractionResult> {
  const documentText = args.doc.pages.map((p) => p.text).join("\n\n");

  const { output, metric } = await runAgent<BinderTermsOutput>({
    runId: args.runId,
    agentName: "agent1_binder_terms",
    system: buildBinderTermsPrompt(args.guidance),
    input: documentText,
    inputSummary: `${args.doc.fileName}, ${args.doc.pageCount} pages`,
    schema: binderTermsSchema,
    invoke: args.invoke,
  });

  const terms: BinderTerm[] = [];
  const blocked: BinderExtractionResult["blocked"] = [];
  const seen = new Set<string>();

  for (const t of output.terms) {
    const located = locateQuote(args.doc, t.clause_quote);
    if (!located) {
      blocked.push({
        kind: t.kind,
        clauseRef: t.clause_ref,
        reason: "the quoted clause could not be found in the binder document",
      });
      continue;
    }

    if (t.value_number !== null && !figureIsGrounded(t.value_number, t.clause_quote)) {
      blocked.push({
        kind: t.kind,
        clauseRef: t.clause_ref,
        reason: `the figure ${t.value_number} does not appear in the clause quoted for it`,
      });
      continue;
    }

    // One term per kind. A model that emits the same limit twice from two
    // clauses would otherwise double the checks it drives.
    if (seen.has(t.kind)) {
      blocked.push({ kind: t.kind, clauseRef: t.clause_ref, reason: "a term of this kind was already extracted" });
      continue;
    }
    seen.add(t.kind);

    terms.push({
      id: `T-${t.kind.toUpperCase().replace(/_/g, "-")}`,
      kind: t.kind as BinderTermKind,
      value: parseValue(t.kind, t.value_text, t.value_number),
      value_number: t.value_number ?? undefined,
      currency: t.currency ?? undefined,
      clause_ref: t.clause_ref,
      clause_quote: t.clause_quote,
      verified: true,
      page: located.page,
    });
  }

  return {
    coverholderName: output.coverholder_name,
    umr: output.umr,
    terms,
    blocked,
    notFound: output.not_found,
    metric,
  };
}

/** Turns the model's value_text into the shape each kind's checker expects. */
function parseValue(kind: string, text: string, num: number | null): BinderTerm["value"] {
  if (kind === "period") {
    const m = text.match(/(\d{4}-\d{2}-\d{2})\s*(?:to|-|–|until)\s*(\d{4}-\d{2}-\d{2})/i);
    if (m) return { from: m[1], to: m[2] };
    return text;
  }
  if (kind === "territory" || kind === "class_of_business" || kind === "excluded_trade") {
    return text
      .split(/[;,]|\band\b/i)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return num ?? text;
}
