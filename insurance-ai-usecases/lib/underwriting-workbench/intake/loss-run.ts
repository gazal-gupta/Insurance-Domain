// Loss runs — the claims history a broker attaches as a spreadsheet.
//
// This is the highest-value structured document in a submission and the one a
// text-only pipeline handles worst: flattened to prose, "24 claims totalling
// GBP 1.4m over five years" becomes something a model has to infer rather than
// count, and it will get it approximately right, which is the worst outcome.
//
// So: columns mapped deterministically, cells coerced deterministically, and
// every figure in the summary computed in code. The model never sees a number
// it could restate incorrectly — it sees the totals we calculated.

import { SheetTable, parseMoney, parseDate } from "@/lib/underwriting-workbench/intake/sheet";
import { mapColumns, LOSS_RUN_COLUMNS } from "@/lib/underwriting-workbench/intake/columns";
import { LossRecord, LossRunSummary, ParsedLossRun } from "@/lib/underwriting-workbench/intake/types";

function parseStatus(v: unknown): LossRecord["status"] {
  if (v == null) return "unknown";
  const s = String(v).trim().toLowerCase();
  if (!s) return "unknown";
  if (["open", "o", "outstanding", "active", "reopened", "pending"].includes(s)) return "open";
  if (["closed", "c", "settled", "paid", "finalised", "finalized", "declined", "withdrawn"].includes(s)) {
    return "closed";
  }
  return "unknown";
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

export function summariseLossRun(records: LossRecord[], unparsedRowCount: number): LossRunSummary {
  const totalPaid = records.reduce((s, r) => s + (r.paid ?? 0), 0);
  const totalReserve = records.reduce((s, r) => s + (r.reserve ?? 0), 0);
  const totalIncurred = records.reduce((s, r) => s + (r.incurred ?? 0), 0);

  const withIncurred = records.filter((r) => r.incurred != null);
  const largest = withIncurred.reduce<LossRecord | null>(
    (best, r) => (best == null || (r.incurred ?? 0) > (best.incurred ?? 0) ? r : best),
    null
  );

  const years = Array.from(new Set(records.map((r) => r.year).filter((y): y is number => y != null))).sort(
    (a, b) => a - b
  );

  const byYearMap = new Map<number, { count: number; incurred: number }>();
  for (const r of records) {
    if (r.year == null) continue;
    const entry = byYearMap.get(r.year) ?? { count: 0, incurred: 0 };
    entry.count++;
    entry.incurred += r.incurred ?? 0;
    byYearMap.set(r.year, entry);
  }

  // Span is inclusive: 2020-2024 is five years, not four. Getting this wrong
  // overstates frequency by a fifth on a typical five-year run.
  const span = years.length > 0 ? years[years.length - 1] - years[0] + 1 : 0;

  return {
    claimCount: records.length,
    openCount: records.filter((r) => r.status === "open").length,
    closedCount: records.filter((r) => r.status === "closed").length,
    totalPaid: round(totalPaid),
    totalReserve: round(totalReserve),
    totalIncurred: round(totalIncurred),
    largestLoss:
      largest && largest.incurred != null
        ? { amount: round(largest.incurred), claimRef: largest.claimRef, description: largest.description }
        : null,
    years,
    frequencyPerYear: span > 0 ? round(records.length / span) : null,
    averageSeverity: withIncurred.length > 0 ? round(totalIncurred / withIncurred.length) : null,
    byYear: Array.from(byYearMap, ([year, v]) => ({ year, count: v.count, incurred: round(v.incurred) })).sort(
      (a, b) => a.year - b.year
    ),
    unparsedRowCount,
  };
}

/**
 * Parses the sheet that looks most like a loss run. Multi-sheet workbooks are
 * common (one tab per policy year), so every sheet with a usable mapping is
 * read and the records are combined.
 */
/** The ways a broker writes "there were no claims" on a run. */
const NIL_DECLARATION =
  /\b(no (claims|losses)( (reported|recorded|advised|notified|to report))?|nil (claims|losses|return)|claims[- ]free|loss[- ]free)\b/i;

export function parseLossRun(tables: SheetTable[], fileName: string): ParsedLossRun {
  const records: LossRecord[] = [];
  const warnings: string[] = [];
  let unparsedRowCount = 0;
  let columnMapping: Record<string, string> = {};
  let nilDeclared = false;
  let nilDeclaration: string | null = null;

  for (const table of tables) {
    if (table.rows.length === 0) continue;
    const mapping = mapColumns(table.headers, LOSS_RUN_COLUMNS);

    // A loss run needs, at minimum, something to identify the claim and
    // something that costs money. Without both, this sheet is something else.
    const hasAmount = mapping.incurred || mapping.paid || mapping.reserve;
    const hasIdentity = mapping.claimRef || mapping.dateOfLoss;
    if (!hasAmount || !hasIdentity) {
      warnings.push(
        `Sheet "${table.sheetName}" skipped — no claim identifier and amount columns could be identified.`
      );
      continue;
    }
    if (Object.keys(columnMapping).length === 0) columnMapping = mapping;

    for (const row of table.rows) {
      const rowText = Object.values(row).map((v) => String(v ?? "").toLowerCase()).join(" ");

      // A nil declaration sits where a claim row would, usually in the first
      // column, so it must be recognised before it is read as a claim whose
      // only field is a reference. Only a row with no date and no figure can
      // be one; a claim with "nil" in a notes column is still a claim.
      if (NIL_DECLARATION.test(rowText)) {
        const hasFigure =
          (mapping.paid && parseMoney(row[mapping.paid]) != null) ||
          (mapping.incurred && parseMoney(row[mapping.incurred]) != null);
        const hasDate = mapping.dateOfLoss && parseDate(row[mapping.dateOfLoss]) != null;
        if (!hasFigure && !hasDate) {
          nilDeclared = true;
          nilDeclaration = Object.values(row).map((v) => String(v ?? "").trim()).filter(Boolean).join(" ");
          unparsedRowCount++;
          continue;
        }
      }

      const paid = mapping.paid ? parseMoney(row[mapping.paid]) : null;
      const reserve = mapping.reserve ? parseMoney(row[mapping.reserve]) : null;
      const readIncurred = mapping.incurred ? parseMoney(row[mapping.incurred]) : null;

      // Derive incurred only when the sheet does not state it. Recomputing over
      // a stated figure would hide a discrepancy the underwriter should see.
      const derived = readIncurred == null && (paid != null || reserve != null);
      const incurred = readIncurred ?? (derived ? (paid ?? 0) + (reserve ?? 0) : null);

      const claimRef = mapping.claimRef ? (String(row[mapping.claimRef] ?? "").trim() || null) : null;
      const dateOfLoss = mapping.dateOfLoss ? parseDate(row[mapping.dateOfLoss]) : null;

      // A row with neither an identifier nor a figure is a subtotal or a note.
      if (claimRef == null && dateOfLoss == null && incurred == null) {
        unparsedRowCount++;
        continue;
      }

      // Totals rows are the classic corruption: they look like a claim and
      // double the book. Anything labelled as a total is dropped.
      if (/\b(total|subtotal|grand total|sum)\b/.test(rowText) && dateOfLoss == null) {
        unparsedRowCount++;
        continue;
      }

      records.push({
        claimRef,
        dateOfLoss,
        year: dateOfLoss ? Number(dateOfLoss.slice(0, 4)) : null,
        description: mapping.description ? (String(row[mapping.description] ?? "").trim() || null) : null,
        cause: mapping.cause ? (String(row[mapping.cause] ?? "").trim() || null) : null,
        status: mapping.status ? parseStatus(row[mapping.status]) : "unknown",
        paid,
        reserve,
        incurred,
        incurredDerived: derived,
      });
    }
  }

  if (records.length === 0 && !nilDeclared) warnings.push("No claim rows could be read from this file.");
  if (unparsedRowCount > 0) {
    warnings.push(`${unparsedRowCount} row(s) were skipped as totals, notes or blanks.`);
  }
  const missingDates = records.filter((r) => r.dateOfLoss == null).length;
  if (missingDates > 0) {
    warnings.push(
      `${missingDates} claim(s) have no readable date of loss — they are counted but excluded from frequency by year.`
    );
  }

  return { fileName, records, summary: summariseLossRun(records, unparsedRowCount), columnMapping, warnings, nilDeclared, nilDeclaration };
}

/** Compact shape handed to the agents — totals only, never raw rows. */
export function lossRunForAgents(parsed: ParsedLossRun[]): Record<string, unknown> | null {
  if (parsed.length === 0) return null;
  const all = parsed.flatMap((p) => p.records);
  const combined = summariseLossRun(all, parsed.reduce((s, p) => s + p.summary.unparsedRowCount, 0));
  return {
    source_files: parsed.map((p) => p.fileName),
    claim_count: combined.claimCount,
    open_claims: combined.openCount,
    total_incurred: combined.totalIncurred,
    total_paid: combined.totalPaid,
    total_outstanding_reserve: combined.totalReserve,
    largest_loss: combined.largestLoss,
    years_covered: combined.years,
    claims_per_year: combined.frequencyPerYear,
    average_severity: combined.averageSeverity,
    by_year: combined.byYear,
  };
}
