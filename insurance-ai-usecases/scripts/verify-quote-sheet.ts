import "./_load-env";

/**
 * The quote sheet — the artefact that reaches a broker.
 *
 * It is the most consequential thing this workbench produces, so the checks
 * are about the two ways it could lie rather than about whether it renders:
 *
 * 1. **A term nobody stated must never appear as a market default.** "24
 *    months" against a submission that never mentioned an indemnity period is
 *    a term the broker never asked for and the insurer never agreed.
 * 2. **Money must add up, and IPT must not be folded into the premium.** Net
 *    and gross are two different amounts, and only one is the insurer's.
 *
 *   npm run verify:quote-sheet
 */

import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { loadSamplePackFiles, getSamplePack } from "@/lib/underwriting-workbench/stq/sample-pack";
import { buildQuoteSheet, parseIndemnityPeriod, IPT_STANDARD_RATE } from "@/lib/underwriting-workbench/stq/quote-sheet";
import type { QuotePackage, QuoteSheet } from "@/lib/underwriting-workbench/stq/types";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}
function section(t: string): void {
  console.log(`\n=== ${t} ===`);
}

async function main(): Promise<void> {
  section("Reading an indemnity period");
  check("'24 months' reads as 24", parseIndemnityPeriod("24 months") === 24);
  check("a bare '12' reads as 12", parseIndemnityPeriod("12") === 12);
  check("'36 mths' reads as 36", parseIndemnityPeriod("36 mths") === 36);
  // The three that must not become a number. A zero-month indemnity period is
  // not a period, and "TBC" is the answer a broker actually gives.
  check("'TBC' is not a period", parseIndemnityPeriod("TBC") === null, `${parseIndemnityPeriod("TBC")}`);
  check("nothing stated is not a period", parseIndemnityPeriod(null) === null);
  check("'0 months' is refused", parseIndemnityPeriod("0 months") === null, `${parseIndemnityPeriod("0 months")}`);
  check("an implausible 600 months is refused rather than printed", parseIndemnityPeriod("600 months") === null);

  section("The clean pack — terms read from the documents");
  const clean = await runStqPipeline({
    lineId: getSamplePack("SUB-2026-0002").lineId,
    files: await loadSamplePackFiles("SUB-2026-0002"),
    submissionRef: "SUB-2026-0002",
  });
  const sheet = clean.quote.marketTerms!;
  check("a sheet is produced", sheet != null);
  check("the sums insured are split by heading",
    sheet.sumsInsured.buildings != null && sheet.sumsInsured.plantAndMachinery != null && sheet.sumsInsured.businessInterruption != null,
    JSON.stringify(sheet.sumsInsured));
  // Summed from the rows, not taken from the summary: where the two disagree
  // that disagreement is a validation finding, and a quote built on the
  // broker's assertion would price the figure the workbench just challenged.
  const parts = (sheet.sumsInsured.buildings ?? 0) + (sheet.sumsInsured.plantAndMachinery ?? 0) + (sheet.sumsInsured.businessInterruption ?? 0);
  check("the headings add back to the total sum insured", parts === sheet.sumsInsured.total, `${parts} vs ${sheet.sumsInsured.total}`);
  check("the basis of settlement is read, not assumed", /Day One/i.test(sheet.sumsInsured.basis ?? ""), sheet.sumsInsured.basis ?? "(none)");
  check("the indemnity period is read from the form", sheet.sumsInsured.indemnityPeriodMonths === 24, `${sheet.sumsInsured.indemnityPeriodMonths}`);
  check("the excess is carried", (sheet.excess ?? "").length > 0, sheet.excess ?? "(none)");
  check("the terms carry an expiry", sheet.validUntil != null && new Date(sheet.validUntil) > new Date(sheet.preparedAt));
  check("the written line is stated rather than implied", sheet.share.writtenLinePct === 100 && sheet.share.basis.length > 40);

  section("A term nobody stated is never defaulted");
  const vague = await runStqPipeline({
    lineId: getSamplePack("SUB-2026-0003").lineId,
    files: await loadSamplePackFiles("SUB-2026-0003"),
    submissionRef: "SUB-2026-0003",
  });
  const vagueSheet = vague.quote.marketTerms!;
  // Pack 0003 says "TBC" against every one of these. A market default here
  // would be the workbench inventing the contract.
  check("no indemnity period is invented", vagueSheet.sumsInsured.indemnityPeriodMonths === null, `${vagueSheet.sumsInsured.indemnityPeriodMonths}`);
  check("no basis of settlement is invented", vagueSheet.sumsInsured.basis === null || /tbc/i.test(vagueSheet.sumsInsured.basis), `${vagueSheet.sumsInsured.basis}`);
  check("no premium is invented", vagueSheet.premium === null);
  check("no rate is computed from a premium that does not exist", vagueSheet.ratePerMille === null);
  // The sheet still exists, because what would have been quoted is what the
  // underwriter is deciding about.
  check("the sheet is still produced for a referred submission", vagueSheet.status !== "QUOTE_READY" && vagueSheet.submissionRef.length > 0, vagueSheet.status);

  section("The money adds up, and IPT is not folded in");
  // Injected rather than waited for: no model is reachable in CI, so no run
  // here reaches a price. The arithmetic is what is under test, and it is the
  // same function either way.
  const priced: QuotePackage = { ...clean.quote, premium: { min: 10_000, expected: 12_500, max: 15_000 }, marketTerms: null };
  const pricedSheet: QuoteSheet = buildQuoteSheet(priced, clean.dossier, {
    ...(clean as unknown as { ctx?: never }),
    // buildQuoteSheet reads only the intake and the extraction from the
    // context; both are on the result.
    intake: clean.intake,
    extraction: clean.assessment?.extraction ?? { key_facts: [] },
  } as never);

  check("net premium is the price the pipeline reached", pricedSheet.premium!.expected.net === 12_500, `${pricedSheet.premium!.expected.net}`);
  check("IPT is 12% of net, not of gross", pricedSheet.premium!.expected.ipt === Math.round(12_500 * IPT_STANDARD_RATE), `${pricedSheet.premium!.expected.ipt}`);
  check("gross is net plus IPT", pricedSheet.premium!.expected.gross === pricedSheet.premium!.expected.net + pricedSheet.premium!.expected.ipt);
  check("the range is taxed too, not just the expected figure",
    pricedSheet.premium!.min.gross > pricedSheet.premium!.min.net && pricedSheet.premium!.max.gross > pricedSheet.premium!.max.net);
  check("the IPT rate is stated on the sheet", pricedSheet.iptRatePct === 12 && pricedSheet.iptBasis.includes("12%"));
  // A rate a broker can compare across risks, on the net premium — IPT is not
  // the insurer's money and a rate that included it would overstate the price.
  const expectedRate = Math.round((12_500 / 7_200_000) * 1000 * 100) / 100;
  check("the rate per mille is net premium over sum insured", pricedSheet.ratePerMille === expectedRate, `${pricedSheet.ratePerMille} vs ${expectedRate}`);

  section("Nothing on the sheet is a bare code");
  // The blockers reach the artefact closest to a broker, and "C001 did not
  // run" means nothing outside this codebase. This is non-negotiable 2 at the
  // point where it is read by the most people.
  const blockers = vagueSheet.blockers.concat(clean.quote.marketTerms!.blockers);
  check("no blocker opens with a bare rule or check code",
    blockers.every((b) => !/^(V\d{3}|C\d{3}|AD-\d+|MC-\d+)\b/.test(b.trim())),
    blockers.filter((b) => /^(V\d{3}|C\d{3})\b/.test(b.trim()))[0] ?? "none");
  check("every blocker is a sentence, not a code and a colon",
    blockers.every((b) => b.trim().length > 30),
    `${blockers.length} blocker(s)`);
  // A subjectivity is a condition of cover. A filename inside one makes it
  // read like a system message on a document that leaves the building.
  const subs = clean.quote.marketTerms!.subjectivities;
  check("no subjectivity carries a source filename",
    subs.every((x) => !/\.(txt|xlsx|pdf|csv)\b/i.test(x)),
    subs.find((x) => /\.(txt|xlsx|pdf)/i.test(x)) ?? "none");
  check("every subjectivity ends as a sentence", subs.every((x) => x.trim().endsWith(".")), `${subs.length} subjectivity(ies)`);

  check("every condition carries its full text", pricedSheet.conditions.every((c) => c.label.length > 10 && c.note.length > 20));
  check("the clause references are labelled as POC examples", /example|proof of concept|market-standard/i.test(pricedSheet.conditions.map((c) => c.note).join(" ")));
  check("the disclaimer says it is not an offer", /not an offer/i.test(pricedSheet.disclaimer));

  console.log(failures === 0 ? "\nThe quote sheet states what was established, and nothing else.\n" : `\n${failures} check(s) failed.\n`);
  process.exit(failures === 0 ? 0 : 1);
}

void main();
