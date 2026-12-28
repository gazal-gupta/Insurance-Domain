import fs from "node:fs";
import path from "node:path";
import type { Finding } from "../binders/types";
import { cellFinding, fileFinding, money, rowFinding } from "./findings";
import type { NormalisedTable } from "./mapping";
import { numberOf, textOf } from "./mapping";
import {
  findExact,
  loadSanctionsList,
  normaliseName,
  SanctionsListRetired,
  SanctionsListStale,
  SanctionsListUnavailable,
  type SanctionsList,
} from "../screening/uksl";

// Agent 7 — Sanctions & Tax Screening. Deterministic.
//
// This agent never generates a designation or a tax rate. Both come from a
// reference corpus, so a match cannot be invented — the same reasoning as UC4's
// evidence retrieval working only from CISA KEV.
//
// The failure mode that matters here is the opposite of the usual one. A
// sanctions screen that cannot run must say so loudly, because a report with no
// hits and a report that never looked are indistinguishable to a reader, and
// only one of them means anything.

export interface ScreeningResult {
  findings: Finding[];
  namesScreened: number;
  listPublished: string | null;
  taxAssessed: number;
  notAssessed: string[];
}

interface IptFile {
  as_at: string;
  territories: Record<
    string,
    {
      name: string;
      taxes: { type: string; label: string; rate_percent: number | null; as_at: string; applies_to: string }[];
      exempt_classes: string[];
    }
  >;
  unknown_territory_behaviour: string;
}

const IPT_PATH = path.join(process.cwd(), "data", "bordereaux-workbench", "screening", "ipt-rates.json");

/** Tolerance on a computed tax amount, in currency units. */
const TAX_TOLERANCE = 1.0;

export function screen(table: NormalisedTable, sheet: string, currency = "GBP"): ScreeningResult {
  const findings: Finding[] = [];
  const notAssessed: string[] = [];

  // -- Sanctions ------------------------------------------------------------

  let list: SanctionsList | null = null;
  let listPublished: string | null = null;
  try {
    list = loadSanctionsList();
    // Show the date of the most recent entry change if the file states one,
    // and always when this copy was fetched — freshness is measured from the fetch.
    listPublished = `${list.publishedIso ?? "date not stated"}, fetched ${list.fetchedIso.slice(0, 10)}`;
  } catch (err) {
    const reason =
      err instanceof SanctionsListUnavailable
        ? "the UK Sanctions List is not present"
        : err instanceof SanctionsListStale || err instanceof SanctionsListRetired
          ? (err as Error).message
          : String(err);
    // A file-level finding, not a silent skip. This is the whole point.
    findings.push(
      fileFinding({
        type: "sanctions",
        severity: "critical",
        ruleId: "SC-NOT-SCREENED",
        message: `No sanctions screening was performed: ${reason}. This file has NOT been checked against the UK Sanctions List.`,
      })
    );
    notAssessed.push(`Sanctions screening did not run: ${reason}`);
  }

  let namesScreened = 0;
  if (list) {
    for (const row of table.rows) {
      const name = textOf(row, "CR0035");
      if (!name) continue;
      namesScreened += 1;
      const hits = findExact(name, list);
      for (const hit of hits) {
        findings.push(
          cellFinding({
            type: "sanctions",
            severity: "critical",
            ruleId: "SC-UKSL-EXACT",
            message: `Insured name matches UK Sanctions List entry ${hit.uniqueId || "(no ID)"}${hit.ofsiGroupId ? ` (OFSI Group ID ${hit.ofsiGroupId})` : ""}${hit.regime ? ` (${hit.regime} regime)` : ""}. Exact match on the normalised name "${normaliseName(name)}". Do not proceed without a formal name-screening decision.`,
            sheet,
            row,
            fieldId: "CR0035",
          })
        );
      }
    }
  }

  // -- Premium tax -----------------------------------------------------------

  const ipt: IptFile = JSON.parse(fs.readFileSync(IPT_PATH, "utf8"));
  let taxAssessed = 0;
  const unknownTerritories = new Set<string>();

  for (const row of table.rows) {
    const country = textOf(row, "CR0050");
    const gross = numberOf(row, "CR0021");
    const tax = numberOf(row, "CR0064");
    if (!country || gross === null || tax === null) continue;

    const territory = ipt.territories[country.toUpperCase()];
    if (!territory) {
      // Never "compliant" — see ipt-rates.json's own instruction. Silence and a
      // pass look identical, and only one of them is honest.
      unknownTerritories.add(country.toUpperCase());
      continue;
    }

    const standard = territory.taxes.find((t) => t.type === "IPT" || t.type === "STAMP_DUTY");
    if (!standard || standard.rate_percent === null) continue;

    taxAssessed += 1;
    const expected = Math.round(gross * (standard.rate_percent / 100) * 100) / 100;
    if (Math.abs(expected - tax) > TAX_TOLERANCE) {
      const impliedRate = gross === 0 ? null : Math.round((tax / gross) * 10000) / 100;
      findings.push(
        rowFinding({
          type: "tax",
          severity: "major",
          ruleId: "TX-RATE-MISMATCH",
          message:
            `Tax of ${money(tax, currency)} on gross ${money(gross, currency)} implies ${impliedRate ?? "?"}%, ` +
            `where ${territory.name} ${standard.label} is ${standard.rate_percent}% (${money(expected, currency)}). ` +
            `Rate as at ${standard.as_at}.`,
          sheet,
          row,
          fieldId: "CR0064",
        })
      );
    }
  }

  for (const t of Array.from(unknownTerritories)) {
    findings.push(
      fileFinding({
        type: "tax",
        severity: "minor",
        ruleId: "TX-NOT-ASSESSABLE",
        message: `Premium tax for risks located in ${t} was not assessed — no rate for that territory is held. This is not a statement that the tax is correct.`,
      })
    );
    notAssessed.push(`No premium tax rate held for ${t}`);
  }

  return { findings, namesScreened, listPublished, taxAssessed, notAssessed };
}
