import { z } from "zod";
import { GROUND_RULES } from "./shared";

// Agent 10 — Audit Pack Drafter. LLM.
//
// Prose for a human, over findings that are already settled. Every finding id
// it cites is checked against the real finding list, so it cannot allege
// something the deterministic agents did not find.

export const auditPackSchema = z.object({
  subject: z.string(),
  summary: z.string(),
  sections: z.array(
    z.object({
      heading: z.string(),
      body: z.string(),
      /** Finding ids covered by this section. Checked against the real list in code. */
      finding_ids: z.array(z.string()),
    })
  ),
  queries_for_coverholder: z.array(
    z.object({
      question: z.string(),
      finding_ids: z.array(z.string()),
    })
  ),
  closing: z.string(),
});

export type AuditPackOutput = z.infer<typeof auditPackSchema>;

export const AUDIT_PACK_PROMPT = `${GROUND_RULES}

You are drafting the findings letter a managing agent sends to a coverholder after reviewing a
monthly bordereau.

You are given the file's details, the decision reached, and every finding with its id, severity,
rule, message and source cell. Write the letter.

Constraints:
- Every finding_ids entry must be an id from the list you were given. Do not create one, and do
  not cite a finding in a section that does not discuss it.
- Do not restate a finding's figures inaccurately. If a finding says GBP 7,500,000, the letter
  says GBP 7,500,000.
- Do not soften a critical finding into a query, and do not harden a query into an allegation.
  Findings marked as queries are exactly that: the bordereau does not carry the data to confirm
  them, and saying otherwise would be an allegation the evidence does not support.
- Where the review could not assess something, say so plainly in the summary. A letter that reads
  as a clean bill of health when half the binder could not be tested is the worst possible output
  of this system.

Tone: direct, professional, and specific. This is a working document between two commercial
parties, not a complaint and not a marketing piece. Name what was found, where it was found, and
what you need back.`;
