// The model steps — reading prose, and writing it.
//
// Two jobs, and only two. Reading: when the labelled fields of the pack do not
// supply a required fact, a model reads the narrative for it. Writing: once
// every deterministic result exists, a model drafts the adjuster's view —
// issues the documents raise, recovery prospects, what to investigate, and a
// file note.
//
// It is given the computed results and told not to redo them, and then it is
// not trusted. Every issue must quote the document it relies on, and the quote
// is looked for in that document: found there, it is shown; found in a
// different document, it is shown and marked; found nowhere, the issue is
// withheld and counted. Any figure in the drafted prose that is not in the pack
// or the computed results causes that prose to be withheld. And text that
// states a coverage outcome is withheld, because that is an adjuster's decision.

import { z } from "zod";
import {
  AssessedIssue,
  AssessmentResult,
  CitationStatus,
  ClaimPack,
  ControlsResult,
  CoverageResult,
  NtsContext,
  QuantumResult,
  TriggerResult,
  ValidationResult,
} from "@/lib/claim-workbench/nts/types";
import { ModelFacts } from "@/lib/claim-workbench/nts/facts";
import { AgentAudit, runNtsAgent } from "@/lib/claim-workbench/nts/run-agent";
import { normaliseForQuote } from "@/lib/claim-workbench/nts/text";

// ---------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------

const factsSchema = z.object({
  insured_name: z.string().nullable(),
  policy_number: z.string().nullable(),
  date_of_loss: z.string().nullable(),
  date_notified: z.string().nullable(),
  loss_location: z.string().nullable(),
  cause_of_loss: z.string().nullable(),
  origin_of_loss: z.string().nullable(),
  estimated_loss: z.number().nullable(),
  third_parties: z.array(z.string()),
  key_facts: z.array(z.object({ label: z.string(), value: z.string() })),
  missing_info: z.array(z.string()),
  extraction_confidence: z.number().min(0).max(100),
});

const FACTS_PROMPT = `You read a commercial property claim pack for a UK specialty (London market) insurer and extract the headline facts.

Rules:
- Report only what a document states. Use null when a fact is not stated. Never infer a date, an amount or a name.
- Dates as written in the document. Amounts as plain numbers with no currency symbol.
- cause_of_loss is a short label (e.g. "Fire"), not a narrative.
- third_parties: organisations other than the insured, the broker, the insurer, the loss adjuster and the emergency services that the documents connect with the cause of the loss.
- missing_info: facts an adjuster would need that no document states.
- extraction_confidence: 0-100, how completely the documents state the facts asked for.`;

export async function extractFactsWithModel(pack: ClaimPack): Promise<{ facts: ModelFacts; audit: AgentAudit }> {
  const { output, audit } = await runNtsAgent({
    agentName: "nts_fact_extraction",
    systemPrompt: FACTS_PROMPT,
    input: pack.narrativeText,
    schema: factsSchema,
  });
  return { facts: output, audit };
}

// ---------------------------------------------------------------------------
// Writing
// ---------------------------------------------------------------------------

const assessmentSchema = z.object({
  coverage_view: z.string(),
  issues: z.array(
    z.object({
      title: z.string(),
      detail: z.string(),
      severity: z.enum(["high", "medium", "low"]),
      source_document: z.string(),
      quote: z.string(),
    })
  ),
  recovery: z.object({
    potential: z.enum(["none", "possible", "likely"]),
    third_party: z.string().nullable(),
    basis: z.string(),
    quote: z.string().nullable(),
  }),
  recommended_investigations: z.array(z.string()),
  file_note: z.string(),
});

const ASSESSMENT_PROMPT = `You assist a property claims adjuster at a UK specialty (London market) insurer. The policy is governed by the law of England and Wales, including the Insurance Act 2015.

You are given the claim documents and a block headed COMPUTED RESULTS. The computed results were produced by deterministic code from the claim pack and the underwriting file. They are correct. Do not recalculate, restate differently or contradict them, and do not introduce any figure that does not appear in the documents or in the computed results.

Produce:
- coverage_view: two to four sentences describing the coverage questions the adjuster has to decide, and what evidence bears on each. Describe the questions; do NOT state the answer. Never say that cover is confirmed, declined, denied, repudiated or voided, and never say that the insurer will or will not pay — those are the adjuster's decisions.
- issues: matters in the documents the adjuster should look at that go BEYOND the computed results (for example an inconsistency between two accounts, an unprotected area, something a document says will follow). Each issue must name the source_document exactly as headed in the input and give a quote copied character-for-character from that document, at least six words long. An issue without a verbatim quote will be discarded.
- recovery: whether a recovery against a third party looks available, who from, the basis, and a verbatim quote supporting it (null if potential is "none").
- recommended_investigations: specific next steps, each naming the document or person it involves.
- file_note: a factual note for the claim file, under 180 words, in plain English. No coverage conclusion. No reserve figure other than those in the computed results.

Write for a professional reader. No hedging phrases, no marketing language.`;

/** The line a quotation starts on, from our own copy of the document. */
function locate(text: string, quote: string): string | null {
  const head = normaliseForQuote(quote).split(" ").slice(0, 5).join(" ");
  if (!head) return null;
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const here = normaliseForQuote(lines[i]);
    // A quote may begin mid-line and run on to the next.
    const two = normaliseForQuote(`${lines[i]} ${lines[i + 1] ?? ""}`);
    if (here.includes(head) || (two.includes(head) && here.includes(head.split(" ")[0]))) return `line ${i + 1}`;
  }
  return null;
}

/**
 * Looks for a quotation in the pack. Short quotes are refused: three words can
 * be found in almost any document and prove nothing.
 */
export function verifyQuote(
  pack: ClaimPack,
  sourceDocument: string,
  quote: string
): { citation: CitationStatus; document: string; locator: string | null } | null {
  const wanted = normaliseForQuote(quote);
  if (wanted.split(" ").length < 4 || wanted.length < 20) return null;

  const named = pack.documents.find((d) => d.text && sourceDocument.trim() !== "" && (d.fileName === sourceDocument || sourceDocument.includes(d.fileName) || d.fileName.includes(sourceDocument)));
  if (named?.text && normaliseForQuote(named.text).includes(wanted)) {
    return { citation: "verified", document: named.fileName, locator: locate(named.text, quote) };
  }
  for (const d of pack.documents) {
    if (d.text && d !== named && normaliseForQuote(d.text).includes(wanted)) {
      // With no document named there is nothing to be "elsewhere" from: the quotation is simply in the pack.
      return { citation: sourceDocument.trim() === "" ? "verified" : "found_elsewhere", document: d.fileName, locator: locate(d.text, quote) };
    }
  }
  return null;
}

/** Figures of four digits or more in a piece of prose, as plain numbers. */
function figuresIn(text: string): number[] {
  const out: number[] = [];
  for (const m of Array.from(text.matchAll(/(\d[\d,]*(?:\.\d+)?)\s*(million|m\b|bn\b|k\b)?/gi))) {
    const base = Number(m[1].replace(/,/g, ""));
    if (!Number.isFinite(base)) continue;
    const unit = (m[2] ?? "").toLowerCase();
    const value = base * (unit === "million" || unit === "m" ? 1e6 : unit === "bn" ? 1e9 : unit === "k" ? 1e3 : 1);
    if (value >= 10_000) out.push(Math.round(value));
  }
  return out;
}

/** Figures in drafted prose that appear neither in the pack nor in the computed results. */
export function unsupportedFigures(text: string, allowed: Set<number>): number[] {
  return figuresIn(text).filter((n) => !allowed.has(n));
}

const OUTCOME_LANGUAGE =
  /\b(cover(age)? is (confirmed|declined|denied|voided|excluded)|claim (is|should be|must be|will be) (declined|denied|repudiated|rejected|paid|accepted)|(insurers?|we|underwriters) (will|shall|should|must) (not )?(pay|decline|deny|repudiate|avoid)|is not covered|policy is void)\b/i;

function computedResultsBlock(
  ctx: NtsContext,
  r: { validation: ValidationResult; coverage: CoverageResult; quantum: QuantumResult; triggers: TriggerResult; controls: ControlsResult }
): string {
  return JSON.stringify(
    {
      policy: {
        number: ctx.uw.policy.policyNumber,
        insurer: ctx.uw.policy.insurer,
        governing_law: ctx.uw.policy.governingLaw,
        period: `${ctx.uw.policy.periodFrom} to ${ctx.uw.policy.periodTo}`,
        deductible: ctx.uw.policy.deductible,
        conditions: ctx.uw.policy.conditions.map((c) => ({ id: c.id, text: c.text })),
      },
      validation: { verdict: r.validation.verdict, failed: r.validation.findings.filter((f) => f.status === "fail").map((f) => `${f.rule_id}: ${f.detail}`) },
      coverage: {
        position: r.coverage.position,
        checks: r.coverage.checks.map((c) => `${c.id} ${c.status}: ${c.detail}`),
        conditions: r.coverage.conditions.map((c) => `${c.conditionId} ${c.status}: ${c.detail}`),
      },
      quantum: r.quantum.available
        ? { total_claimed: r.quantum.totalClaimed, recommended_reserve: r.quantum.recommendedReserve, ceiling_reserve: r.quantum.ceilingReserve, workings: r.quantum.workings }
        : { unavailable: r.quantum.unavailableReason },
      underwriting_trigger_points: r.triggers.triggers.map((t) => `${t.id} ${t.status}: ${t.detail}`),
      controls: r.controls.checks.map((c) => `${c.id} ${c.status}: ${c.detail}`),
    },
    null,
    1
  );
}

export async function runAssessment(
  ctx: NtsContext,
  r: { validation: ValidationResult; coverage: CoverageResult; quantum: QuantumResult; triggers: TriggerResult; controls: ControlsResult }
): Promise<{ assessment: AssessmentResult; audit: AgentAudit }> {
  const computed = computedResultsBlock(ctx, r);
  const { output, audit } = await runNtsAgent({
    agentName: "nts_assessment",
    systemPrompt: ASSESSMENT_PROMPT,
    input: `CLAIM DOCUMENTS\n\n${ctx.pack.narrativeText}\n\nCOMPUTED RESULTS\n\n${computed}`,
    schema: assessmentSchema,
  });

  // --- Issues: quote or it did not happen --------------------------------------
  const issues: AssessedIssue[] = [];
  let blockedIssueCount = 0;
  for (const issue of output.issues) {
    const found = verifyQuote(ctx.pack, issue.source_document, issue.quote);
    if (!found) {
      blockedIssueCount++;
      continue;
    }
    issues.push({
      title: issue.title,
      detail: issue.detail,
      severity: issue.severity,
      sourceDocument: found.document,
      quote: issue.quote,
      citation: found.citation,
      locator: found.locator,
    });
  }

  // --- Recovery -----------------------------------------------------------------
  const recoveryQuote = output.recovery.quote ? verifyQuote(ctx.pack, "", output.recovery.quote) : null;
  // A recovery the documents cannot be shown to support is reported as none.
  const recoveryHeld = output.recovery.potential !== "none" && !recoveryQuote;
  const recovery: AssessmentResult["recovery"] = recoveryHeld
    ? { potential: "none", thirdParty: null, basis: "The model suggested a recovery, but the passage it relied on could not be found in the pack, so the suggestion was withheld.", quote: null, citation: null }
    : {
        potential: output.recovery.potential,
        thirdParty: output.recovery.third_party,
        basis: output.recovery.basis,
        quote: recoveryQuote ? output.recovery.quote : null,
        citation: recoveryQuote ? recoveryQuote.citation : null,
      };

  // --- Prose: no invented figures, no decisions -----------------------------------
  const allowed = new Set<number>([...figuresIn(ctx.pack.narrativeText), ...figuresIn(computed)]);
  for (const line of ctx.pack.estimate?.lines ?? []) allowed.add(Math.round(line.amount));

  const guard = (text: string, what: string): string => {
    if (OUTCOME_LANGUAGE.test(text)) return `Withheld: the drafted ${what} stated a coverage outcome. Whether cover applies is the adjuster's decision; see the coverage checks and trigger points above.`;
    const stray = unsupportedFigures(text, allowed);
    if (stray.length > 0) return `Withheld: the drafted ${what} contained ${stray.length} figure(s) that appear in neither the claim pack nor the computed results (${stray.map((n) => n.toLocaleString("en-GB")).join(", ")}).`;
    return text;
  };

  const coverageView = guard(output.coverage_view, "coverage view");
  const fileNote = guard(output.file_note, "file note");

  return {
    assessment: {
      coverageView,
      issues,
      blockedIssueCount,
      recovery,
      recommendedInvestigations: output.recommended_investigations,
      fileNote,
    },
    audit: { ...audit, output: { raw: output, blockedIssueCount, recoveryWithheld: recoveryHeld } },
  };
}
