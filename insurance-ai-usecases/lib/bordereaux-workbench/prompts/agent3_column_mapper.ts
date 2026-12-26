import { z } from "zod";
import { GROUND_RULES } from "./shared";

// Agent 3 — Column Mapper. The one genuinely AI-shaped step in UC5.
//
// It never sees a row. It sees a header, five sample values, the candidate
// fields code could not choose between, and what code already ruled out — and
// its answer is then run back through the target field's own validator, so a
// confident wrong mapping is rejected rather than adopted.

export const columnMapperSchema = z.object({
  decisions: z.array(
    z.object({
      source_column: z.string(),
      /** A CRS field id from the candidates given, or null for "cannot decide". */
      crs_field_id: z.string().nullable(),
      confidence: z.number().min(0).max(100),
      /** Why this field and not the other candidate. One sentence. */
      rationale: z.string(),
    })
  ),
});

export type ColumnMapperOutput = z.infer<typeof columnMapperSchema>;

export const COLUMN_MAPPER_PROMPT = `${GROUND_RULES}

You are mapping the columns of a coverholder's bordereau onto Lloyd's Coverholder Reporting
Standards v5.2 fields.

Code has already mapped every column it could resolve on its own. You are given only the columns
it could not: either the header matched more than one field and the sample values did not
separate them, or nothing matched at all.

For each column you are given:
- the header text as it appears in the file
- up to five sample values from that column
- the candidate CRS fields, with their names — you may ONLY choose from these
- fields code has already rejected for this column, and why

Choose the single candidate the column is, or return null if the evidence does not settle it.

How to decide:
- The sample values are the strongest evidence. A currency code column is not a currency amount
  column, however the header reads.
- Where two fields differ only by which bordereau the file is (for example an original currency
  on a premium bordereau versus on a claims bordereau), use what the other columns in the file
  imply about which kind of bordereau this is.
- Where two fields differ by percentage versus amount, the magnitude of the samples decides it:
  22.5 is a percentage, 1,417.50 is an amount.
- Do not choose a field code has already rejected. It was rejected because the sample values fail
  that field's format, and nothing in the header can override that.

Returning null is a real answer. The column goes to a human for confirmation, which is the
correct outcome when the file genuinely does not say. A wrong mapping distorts premium, exposure
and loss reporting across an entire programme, and it is not visible downstream.

confidence is your own, and it does not decide anything: every choice you make is re-validated
against the field's format before it is used. Report it honestly rather than defensively.`;
