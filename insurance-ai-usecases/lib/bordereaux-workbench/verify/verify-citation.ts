import type { Finding } from "../binders/types";
import type { NormalisedTable } from "../agents/mapping";

// Guardrail 1 — is the cited value real?
//
// UC4 asks whether a quote exists in the document. UC5's equivalent is whether
// the cell a finding cites still holds the value it cites. The check is cheap
// and it catches two different things:
//
//   - a fabricated citation, which is what it exists for
//   - a NORMALISATION bug, which is what it will actually catch in practice:
//     if the finding cites "7,500,000" and the cell displays "£7,500,000.00",
//     something rewrote the value between reading it and citing it
//
// A finding whose citation cannot be confirmed is BLOCKED, not caveated. There
// is no useful reading of "we found a breach at a cell we cannot locate".

export type CitationVerdict = "verified" | "blocked";

export interface CitationCheck {
  findingId: string;
  verdict: CitationVerdict;
  reason: string | null;
}

export interface CitationResult {
  findings: Finding[];
  checks: CitationCheck[];
  blocked: number;
}

/**
 * Re-reads every cited cell from the normalised table and confirms the value.
 *
 * File-scoped findings have no cell and pass untouched — they are claims about
 * the file, not about a value, and demanding a coordinate from them would push
 * callers to invent one.
 */
export function verifyCitations(findings: Finding[], table: NormalisedTable, sheet: string): CitationResult {
  const byRow = new Map(table.rows.map((r) => [r.sourceRow, r]));
  const checks: CitationCheck[] = [];
  const out: Finding[] = [];

  for (const f of findings) {
    if (f.cell === null || f.scope === "file" || f.scope === "programme") {
      checks.push({ findingId: f.id, verdict: "verified", reason: null });
      out.push(f);
      continue;
    }

    // A row-scoped finding may cite a placeholder column ("-") when it is about
    // the row as a whole rather than one value. The row must still exist.
    const row = byRow.get(f.cell.row);
    if (!row) {
      checks.push({ findingId: f.id, verdict: "blocked", reason: `row ${f.cell.row} is not in the file` });
      continue;
    }

    if (f.cell.column === "-") {
      checks.push({ findingId: f.id, verdict: "verified", reason: null });
      out.push(f);
      continue;
    }

    const cited = Object.values(row.values).find((v) => v.column === f.cell!.column);
    if (!cited) {
      checks.push({
        findingId: f.id,
        verdict: "blocked",
        reason: `column ${f.cell.column} is not mapped on row ${f.cell.row}`,
      });
      continue;
    }

    // Compared as displayed, not as parsed. The point is to catch a rewrite
    // between reading the cell and citing it, and a parsed comparison would be
    // blind to exactly that.
    if (cited.raw !== f.cell.raw_value) {
      checks.push({
        findingId: f.id,
        verdict: "blocked",
        reason: `cell ${f.cell.sheet}!${f.cell.column}${f.cell.row} holds "${cited.raw}", the finding cites "${f.cell.raw_value}"`,
      });
      continue;
    }

    if (f.cell.sheet !== sheet) {
      checks.push({
        findingId: f.id,
        verdict: "blocked",
        reason: `finding cites sheet "${f.cell.sheet}" but this table is "${sheet}"`,
      });
      continue;
    }

    checks.push({ findingId: f.id, verdict: "verified", reason: null });
    out.push(f);
  }

  return { findings: out, checks, blocked: checks.filter((c) => c.verdict === "blocked").length };
}
