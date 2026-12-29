// Policy wording questions, answered from the clause.
//
// An adjuster's question about the wording has one acceptable kind of answer:
// the clause, with its number. So retrieval is deterministic — the wording is
// split into its numbered clauses and scored against the question in code —
// and the clauses themselves are always returned, model or no model.
//
// When a model is available it writes a short answer over those clauses, and
// is then held to them: every clause it cites must be one it was given, every
// quotation must be in that clause word for word, and an answer that states a
// coverage outcome for the claim is withheld. An answer that fails is dropped
// and the clauses are shown alone.

import { promises as fs } from "fs";
import path from "path";
import { z } from "zod";
import { BoundPolicy } from "@/lib/claim-workbench/nts/types";
import { distinctiveTokens, normaliseForQuote } from "@/lib/claim-workbench/nts/text";
import { ModelUnavailableError, runNtsAgent } from "@/lib/claim-workbench/nts/run-agent";

const POLICY_ROOT = path.join(process.cwd(), "data", "claim-workbench", "nts", "policies");

export interface WordingClause {
  number: string;
  /** The heading of the section the clause sits under. */
  section: string;
  text: string;
  line: number;
}

export interface WordingAnswer {
  question: string;
  clauses: (WordingClause & { score: number; matched: string[] })[];
  /** Null when no model was used, or its answer failed verification. */
  answer: string | null;
  citations: { clause: string; quote: string }[];
  mode: "model_verified" | "clauses_only";
  note: string | null;
  wordingFile: string;
}

export async function loadWording(policy: BoundPolicy): Promise<{ fileName: string; clauses: WordingClause[] }> {
  if (!policy.wordingFile) throw new Error(`No policy wording is held for ${policy.policyNumber}.`);
  const text = await fs.readFile(path.join(POLICY_ROOT, policy.wordingFile), "utf8");
  const clauses: WordingClause[] = [];
  let section = "";
  text.split(/\r?\n/).forEach((raw, i) => {
    const heading = raw.match(/^(\d+)\s+([A-Z][A-Z ,&-]+)$/);
    if (heading) {
      section = `${heading[1]} ${heading[2].trim()}`;
      return;
    }
    const clause = raw.match(/^(\d+\.\d+)\s+(\S.*)$/);
    if (clause) clauses.push({ number: clause[1], section, text: clause[2].trim(), line: i + 1 });
  });
  return { fileName: policy.wordingFile, clauses };
}

/** Words that appear in nearly every clause and so distinguish none of them. */
const COMMON = new Set(["insurer", "insured", "policy", "shall", "will", "any", "such", "may", "loss", "claim", "cover", "does", "what", "when", "how", "can", "under", "this", "that", "are"]);

export function retrieveClauses(clauses: WordingClause[], question: string, limit = 4): WordingAnswer["clauses"] {
  const wanted = distinctiveTokens(question).filter((t) => t.length > 2 && !COMMON.has(t));
  // A clause number in the question ("clause 7.4", "PC-1") is an exact request.
  const numbers: string[] = question.match(/\b\d+\.\d+\b/g) ?? [];
  return clauses
    .map((c) => {
      const tokens = new Set(distinctiveTokens(`${c.section} ${c.text}`));
      const matched = wanted.filter((t) => tokens.has(t));
      const exact = numbers.includes(c.number) ? 10 : 0;
      const named = /\bPC-\d+\b/i.test(question) && /\bPC-\d+\b/.test(c.text) ? 5 : 0;
      return { ...c, matched, score: matched.length + exact + named };
    })
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score || a.line - b.line)
    .slice(0, limit);
}

const answerSchema = z.object({
  answer: z.string(),
  citations: z.array(z.object({ clause: z.string(), quote: z.string() })),
});

const PROMPT = `You help a property claims adjuster at a UK specialty insurer read a policy wording. You are given numbered clauses and a question.

Rules:
- Answer only from the clauses given. If they do not answer the question, say so in one sentence.
- Explain what the wording says. Do NOT say whether this particular claim is covered, excluded, payable or declined — that is the adjuster's decision.
- Every statement must be supported by a citation: the clause number exactly as given, and a quotation copied character-for-character from that clause, at least five words long.
- Under 120 words. Plain English. No hedging phrases.`;

const OUTCOME = /\b(this claim|the claim|the loss) (is|is not|isn't|will be|should be|would be) (covered|excluded|payable|declined|paid|rejected)\b|\binsurers? (must|should|will) (pay|decline|reject)\b/i;

export async function answerWordingQuestion(policy: BoundPolicy, question: string, opts: { useModel?: boolean } = {}): Promise<WordingAnswer> {
  const { fileName, clauses } = await loadWording(policy);
  const hits = retrieveClauses(clauses, question);
  const base = { question, clauses: hits, citations: [], wordingFile: fileName };

  if (hits.length === 0) {
    return { ...base, answer: null, mode: "clauses_only", note: "No clause of the wording shares a distinctive term with the question. Try the words the wording itself would use." };
  }
  if (opts.useModel === false) {
    return { ...base, answer: null, mode: "clauses_only", note: "The clauses most relevant to the question, found by matching its terms. No answer was drafted." };
  }

  try {
    const { output } = await runNtsAgent({
      agentName: "nts_wording_qa",
      systemPrompt: PROMPT,
      input: `CLAUSES\n${hits.map((c) => `${c.number} [${c.section}] ${c.text}`).join("\n")}\n\nQUESTION\n${question}`,
      schema: answerSchema,
    });

    const byNumber = new Map(hits.map((c) => [c.number, c]));
    const bad = output.citations.filter((cite) => {
      const clause = byNumber.get(cite.clause.replace(/^clause\s+/i, "").trim());
      const quote = normaliseForQuote(cite.quote);
      return !clause || quote.split(" ").length < 4 || !normaliseForQuote(clause.text).includes(quote);
    });
    if (output.citations.length === 0 || bad.length > 0) {
      return { ...base, answer: null, mode: "clauses_only", note: `A drafted answer was withheld: ${output.citations.length === 0 ? "it cited no clause" : `${bad.length} of its ${output.citations.length} quotation(s) could not be found in the clause it named`}. The clauses are shown instead.` };
    }
    if (OUTCOME.test(output.answer)) {
      return { ...base, answer: null, mode: "clauses_only", note: "A drafted answer was withheld because it stated a coverage outcome for the claim. The clauses are shown instead." };
    }
    return { ...base, answer: output.answer, citations: output.citations.map((c) => ({ clause: c.clause.replace(/^clause\s+/i, "").trim(), quote: c.quote })), mode: "model_verified", note: null };
  } catch (err) {
    if (!(err instanceof ModelUnavailableError)) throw err;
    return { ...base, answer: null, mode: "clauses_only", note: `${err.message} The clauses most relevant to the question are shown.` };
  }
}
