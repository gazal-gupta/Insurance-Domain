import { z } from "zod";
import type { BinderTerm, Finding } from "../binders/types";
import { callStructured, type Invoke } from "../llm";

// Guardrail 2 — does the cited clause actually impose what the finding alleges?
//
// A breach can cite a real clause, on the right page, verbatim, and still be
// wrong: the clause says GBP 5,000,000 and the finding alleges a GBP 2,000,000
// limit, or the finding cites the deductible clause for a sum-insured breach.
// Guardrail 1 passes all of that completely, and the reader sees real clause
// text under the allegation and moves on.
//
// Two layers, because they see different things and neither is sufficient:
//
//   CODE  sees the finding, the rule and the whole term. It only FLAGS. A
//         heuristic that blocks a valid breach is the same class of error it
//         exists to catch.
//   JUDGE sees only the (claim, clause) pair — no row, no rule, no term kind.
//         Stripping the context is the point: during detection the claim can be
//         justified from surrounding data, and here there is nothing to justify
//         it with.
//
// And the rule that governs how they combine: WITHHOLDING REQUIRES
// CORROBORATION. A judge verdict alone never blocks, because the judge is a
// model and models are wrong — an uncorroborated verdict suppressing a correct
// breach is just a new way to be wrong.

export type SupportVerdict = "verified" | "weak" | "blocked";

export interface SupportCheck {
  findingId: string;
  verdict: SupportVerdict;
  codeFlags: string[];
  judge: "supported" | "partial" | "not_supported" | "not_run";
  reason: string | null;
}

export interface SupportResult {
  findings: Finding[];
  checks: SupportCheck[];
  blocked: number;
  weak: number;
}

/**
 * Which term kind each breach rule is entitled to cite, and in which direction
 * the comparison runs.
 *
 * A rule citing a term of the wrong kind is a mis-citation even when both the
 * clause and the figure are real — this is the check that catches a
 * sum-insured breach pointing at the deductible clause.
 */
const RULE_EXPECTS: Record<string, { kind: string; direction: "exceeds" | "below" | "outside" }> = {
  "BC-SUM-INSURED": { kind: "sum_insured_max", direction: "exceeds" },
  "BC-DEDUCTIBLE": { kind: "deductible_min", direction: "below" },
  "BC-TERRITORY": { kind: "territory", direction: "outside" },
  "BC-PERIOD": { kind: "period", direction: "outside" },
  "BC-CLASS": { kind: "class_of_business", direction: "outside" },
  "BC-COMMISSION": { kind: "commission", direction: "exceeds" },
  "BC-EXCLUDED-TRADE-QUERY": { kind: "excluded_trade", direction: "outside" },
  "AC-AGGREGATE-CAP": { kind: "aggregate_cap", direction: "exceeds" },
  "AC-AGGREGATE-WARNING": { kind: "aggregate_cap", direction: "exceeds" },
  "AC-GPIL": { kind: "gpil", direction: "exceeds" },
  "AC-EPI-INFO": { kind: "epi", direction: "exceeds" },
};

/** Figures in a string, separators stripped. "GBP 5,000,000" -> [5000000]. */
function figuresIn(text: string): number[] {
  return Array.from(text.matchAll(/\d[\d,]*(?:\.\d+)?/g))
    .map((m) => Number(m[0].replace(/,/g, "")))
    .filter((n) => Number.isFinite(n));
}

/**
 * The code layer. Flags only — never blocks on its own.
 */
export function codeFlags(finding: Finding, term: BinderTerm | undefined): string[] {
  const flags: string[] = [];
  if (finding.type !== "binder_breach" && finding.type !== "accumulation") return flags;

  if (!term) {
    flags.push("the finding cites a binder term that is not in the verified term set");
    return flags;
  }

  if (!term.verified) {
    flags.push(`the cited term ${term.id} was never verified against the binder document`);
  }

  const expected = finding.rule_id ? RULE_EXPECTS[finding.rule_id] : undefined;
  if (expected && term.kind !== expected.kind) {
    flags.push(`rule ${finding.rule_id} cites a "${term.kind}" term where it must cite "${expected.kind}"`);
  }

  // The threshold the finding attributes to the binder must be the term's own
  // figure, and that figure must appear in the clause quoted for it. Both, not
  // either: the first catches a misquoted limit, the second catches a term
  // whose figure was never in its own clause.
  const termFigure = term.value_number ?? (typeof term.value === "number" ? term.value : null);
  if (termFigure !== null) {
    const inMessage = figuresIn(finding.message);
    if (inMessage.length > 0 && !inMessage.includes(termFigure)) {
      flags.push(
        `the finding states no figure matching the cited term's limit of ${termFigure} (it states ${inMessage.join(", ")})`
      );
    }
    if (!figuresIn(term.clause_quote).includes(termFigure)) {
      flags.push(`the cited clause does not contain the limit ${termFigure} it is said to impose`);
    }
  }

  // Direction. A clause that sets a minimum cannot support an "exceeds"
  // allegation, and vice versa.
  if (expected?.direction === "exceeds" && /\bminimum\b/i.test(term.clause_quote) && !/\bmaximum\b/i.test(term.clause_quote)) {
    flags.push("the finding alleges a limit was exceeded, but the cited clause sets a minimum");
  }
  if (expected?.direction === "below" && /\bmaximum\b/i.test(term.clause_quote) && !/\bminimum\b/i.test(term.clause_quote)) {
    flags.push("the finding alleges a value was below a minimum, but the cited clause sets a maximum");
  }

  return flags;
}

const judgeSchema = z.object({
  verdicts: z.array(
    z.object({
      id: z.string(),
      verdict: z.enum(["supported", "partial", "not_supported"]),
      reason: z.string(),
    })
  ),
});

const JUDGE_PROMPT = `You are checking whether a quoted contract clause supports a claim made about it.

You will see pairs of (claim, clause). You have nothing else: no data, no context, no reason to
assume the claim is true or false. Judge only whether the clause, as quoted, establishes the
obligation or limit the claim attributes to it.

- supported: the clause states the limit, obligation or restriction the claim says it does.
- partial: the clause is about the right subject but does not establish what the claim asserts —
  a different figure, a narrower scope, or a condition the claim ignores.
- not_supported: the clause does not establish the claim at all.

Judge the clause, not the claim's plausibility. A claim may be entirely true and still not be
supported BY THIS CLAUSE, and that is the case you are here to find.`;

/**
 * The isolated judge. One batched call, given only (claim, clause) pairs.
 *
 * Point it at a capable model even when the pipeline runs locally: this is the
 * most nuanced work in the system, and a weak judge is worse than no judge
 * because its verdicts look identical to a good one's.
 *
 * Observed on `llama3.2:3b`: it read clause 2.2 — "No risk situated outside the
 * United Kingdom may be bound" — as not supporting a finding that a risk in IE
 * breached the territory term, on the reasoning that the clause "does not
 * address the location of risks outside of it". That is exactly the failure
 * this model size produces on two-part conditional wording, and it is why the
 * corroboration rule exists: the finding was downgraded to weak and shown with
 * the reason, not suppressed. Run the judge on a capable model before treating
 * a weak verdict as signal.
 */
async function runJudge(
  items: { id: string; claim: string; clause: string }[],
  invoke?: Invoke
): Promise<Map<string, { verdict: "supported" | "partial" | "not_supported"; reason: string }>> {
  const input = items
    .map((i, n) => `${n + 1}. id: ${i.id}\n   claim: ${i.claim}\n   clause: "${i.clause}"`)
    .join("\n\n");

  const res = await callStructured(JUDGE_PROMPT, input, judgeSchema, invoke);
  const parsed = judgeSchema.parse(JSON.parse(extractJsonLoose(res.text)));
  return new Map(parsed.verdicts.map((v) => [v.id, { verdict: v.verdict, reason: v.reason }]));
}

/** Small models emit unescaped quotes in reason strings; read defensively. */
function extractJsonLoose(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("judge returned no JSON object");
  return text.slice(start, end + 1);
}

export async function verifySupport(
  findings: Finding[],
  terms: BinderTerm[],
  opts: { useJudge?: boolean; invoke?: Invoke } = {}
): Promise<SupportResult> {
  const termById = new Map(terms.map((t) => [t.id, t]));
  const subject = findings.filter((f) => f.binder_term_id !== null);

  const flagsById = new Map<string, string[]>();
  for (const f of subject) {
    flagsById.set(f.id, codeFlags(f, termById.get(f.binder_term_id!)));
  }

  let judgements = new Map<string, { verdict: "supported" | "partial" | "not_supported"; reason: string }>();
  let judgeRan = false;
  if (opts.useJudge !== false && subject.length > 0) {
    try {
      judgements = await runJudge(
        subject.map((f) => ({
          id: f.id,
          claim: f.message,
          clause: termById.get(f.binder_term_id!)?.clause_quote ?? "",
        })),
        opts.invoke
      );
      judgeRan = true;
    } catch {
      // A guardrail that failed to run must never delete evidence. It degrades
      // to a caveat, and the caveat says the check did not happen.
      judgeRan = false;
    }
  }

  const checks: SupportCheck[] = [];
  const out: Finding[] = [];

  for (const f of findings) {
    if (f.binder_term_id === null) {
      out.push(f);
      continue;
    }

    const flags = flagsById.get(f.id) ?? [];
    const j = judgements.get(f.id);
    const judge = !judgeRan || !j ? "not_run" : j.verdict;

    let verdict: SupportVerdict = "verified";
    let reason: string | null = null;

    if (judge === "not_supported" && flags.length > 0) {
      // Corroborated. This is invention, and it is blocked.
      verdict = "blocked";
      reason = `${flags.join("; ")} — and an isolated check of the clause alone did not support the claim (${j!.reason})`;
    } else if (judge === "not_supported") {
      // Uncorroborated. Most likely a mis-citation — the right kind of clause,
      // the wrong sentence — and a model verdict alone must not suppress a
      // breach that code found nothing wrong with.
      verdict = "weak";
      reason = `an isolated check of the clause alone did not support the claim (${j!.reason}); code found nothing wrong, so this is treated as a possible mis-citation rather than an invention`;
    } else if (judge === "partial" || flags.length > 0) {
      verdict = "weak";
      reason = flags.length > 0 ? flags.join("; ") : `the clause only partly supports the claim (${j!.reason})`;
    } else if (judge === "not_run" && flags.length === 0) {
      verdict = "verified";
      reason = null;
    }

    // A guardrail that could not run is recorded, never silently treated as a pass.
    if (judge === "not_run" && verdict === "verified") {
      reason = "the clause-support check did not run; this finding was not re-checked";
    }

    checks.push({ findingId: f.id, verdict, codeFlags: flags, judge, reason });

    if (verdict === "blocked") continue;
    out.push(
      verdict === "weak"
        ? { ...f, support: "weak", support_reason: reason }
        : { ...f, support: "verified", support_reason: null }
    );
  }

  return {
    findings: out,
    checks,
    blocked: checks.filter((c) => c.verdict === "blocked").length,
    weak: checks.filter((c) => c.verdict === "weak").length,
  };
}

/**
 * A weak finding must not carry the weight of a verified one.
 *
 * It is shown with its reason, but it cannot drive the file decision or appear
 * in the letter as an allegation — the same rule UC4 applied to weak survey
 * findings.
 */
export function decisionWeight(findings: Finding[]): Finding[] {
  return findings.filter((f) => f.support !== "weak");
}
