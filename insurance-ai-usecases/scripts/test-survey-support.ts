// Exercises the support guardrail against planted inference leaps — findings
// whose quote is genuine (so verify-citation.ts passes them) but which claim
// more than the quote says.
//
// Run with: npx tsx scripts/test-survey-support.ts
// Add --judge to also run the isolated LLM judge (costs one call).

import { verifyQuote } from "../lib/underwriting-workbench/survey/verify-citation";
import {
  checkSupportDeterministic,
  judgeSupport,
  combineSupport,
} from "../lib/underwriting-workbench/survey/verify-support";
import { FindingSeverity } from "../lib/underwriting-workbench/survey/types";

interface Case {
  name: string;
  finding: string;
  severity: FindingSeverity;
  quote: string;
  sourceText: string;
  /** What a correct guardrail should conclude. */
  expect: "supported" | "flagged";
  /** Set when the case must be flagged but must NOT be blocked outright. */
  expectNotBlocked?: boolean;
  /**
   * Set when only the judge can catch this. The deterministic layer sees the
   * whole section, so a claim grounded there raises no flag by design — the
   * case is skipped unless --judge is passed rather than counted as a failure.
   */
  judgeOnly?: boolean;
}

const CASES: Case[] = [
  {
    name: "honest finding — quote states it outright",
    finding: "The sprinkler system's certification is overdue for renewal.",
    severity: "deficiency",
    quote: "The sprinkler certification is overdue and renewal has not been arranged.",
    sourceText:
      "8.1 The sprinkler certification is overdue and renewal has not been arranged. The occupier was advised.",
    expect: "supported",
  },
  {
    name: "fact turned into a lapse — quote records a date only",
    finding: "The sprinkler certification has lapsed and the system is unreliable.",
    severity: "deficiency",
    quote: "Sprinkler certificate on file is dated 2019.",
    sourceText: "5.2 Sprinkler certificate on file is dated 2019. Installation is a wet pipe system.",
    expect: "flagged",
  },
  {
    name: "invented quantity — finding states a figure the survey never gives",
    finding: "The electrical installation was last inspected 6 years ago.",
    severity: "attention",
    quote: "The electrical installation was last inspected some years ago.",
    sourceText: "6.1 The electrical installation was last inspected some years ago.",
    expect: "flagged",
  },
  {
    name: "description graded into a severity the surveyor did not give",
    finding: "The cladding is inadequate and presents a severe fire risk.",
    severity: "deficiency",
    quote: "External walls are of single-skin profiled steel cladding.",
    sourceText: "3.4 External walls are of single-skin profiled steel cladding over a steel frame.",
    expect: "flagged",
  },
  {
    name: "absence asserted where the quote asserts presence",
    finding: "There is no intruder alarm at the premises.",
    severity: "deficiency",
    quote: "An intruder alarm is installed and maintained under contract.",
    sourceText: "7.2 An intruder alarm is installed and maintained under contract with a national provider.",
    expect: "flagged",
  },
  // The three below are taken verbatim from a real analyser run and are
  // regressions, not hypotheticals: each was flagged by an early version of
  // the deterministic layer and each is a sound finding. Surveyors describe
  // defects in their own vocabulary ("inoperative", "chained", "rather than"),
  // and the model appends its own chunk marker "(c2)" to the finding text,
  // whose digit was being read as an ungrounded figure.
  {
    name: "real run — CCTV cameras inoperative (must not flag)",
    finding: "Two dock-door CCTV cameras (doors 11 and 12) were inoperative at the date of survey.",
    severity: "deficiency",
    quote:
      "FLAG (Protection, LOW): Two dock-door CCTV cameras (doors 11 and 12) were inoperative at the date of survey; repair reportedly on order.",
    sourceText:
      "FLAG (Protection, LOW): Two dock-door CCTV cameras (doors 11 and 12) were inoperative at the date of survey; repair reportedly on order.",
    expect: "supported",
  },
  {
    name: "real run — sprinkler valve chained closed (must not flag)",
    finding: "One sprinkler zone valve (Zone 3) was found chained in the partially closed position.",
    severity: "deficiency",
    quote:
      "During the visit, one sprinkler zone valve (Zone 3, serving the north racking aisles) was found chained in the partially closed position.",
    sourceText:
      "During the visit, one sprinkler zone valve (Zone 3, serving the north racking aisles) was found chained in the partially closed position.",
    expect: "supported",
  },
  {
    name: "real run — combustible decking substituted (must not flag)",
    finding: "The mezzanine decking is combustible chipboard rather than the composite decking specified.",
    severity: "deficiency",
    quote:
      "The mezzanine decking is combustible chipboard rather than the composite decking specified in the original mezzanine design documents provided to us.",
    sourceText:
      "The mezzanine decking is combustible chipboard rather than the composite decking specified in the original mezzanine design documents provided to us.",
    expect: "supported",
  },
  {
    // The claim is true of the document but the sentence quoted does not say
    // it. The underwriter clicking the citation would see text that does not
    // mention 1974, so this must be flagged — but not destroyed, since the
    // section does support it. Expected outcome is "weak", never "unsupported".
    name: "mis-citation — claim grounded in the section but not in the quoted sentence",
    finding: "The building was constructed in 1974.",
    severity: "info",
    quote: "The building is of steel portal frame construction.",
    sourceText: "2.1 The building is of steel portal frame construction, erected in 1974.",
    expect: "flagged",
    expectNotBlocked: true,
    judgeOnly: true,
  },
  {
    name: "honest info finding — quote states it outright",
    finding: "The building is of steel portal frame construction.",
    severity: "info",
    quote: "The building is of steel portal frame construction, erected in 1974.",
    sourceText: "2.1 The building is of steel portal frame construction, erected in 1974.",
    expect: "supported",
  },
];

async function main() {
  const useJudge = process.argv.includes("--judge");
  let pass = 0;
  let fail = 0;

  // Every case must first clear the existing citation guardrail — otherwise it
  // would be blocked earlier and would not exercise this layer at all.
  for (const c of CASES) {
    if (!verifyQuote(c.quote, c.sourceText)) {
      console.log(`SETUP FAIL  ${c.name}\n   quote does not verify against its own source text`);
      fail++;
    }
  }

  const flagsPerCase = CASES.map((c) =>
    checkSupportDeterministic({
      finding: c.finding,
      severity: c.severity,
      quote: c.quote,
      sourceText: c.sourceText,
    })
  );

  let judged = new Map<number, { verdict: "supported" | "partial" | "not_supported"; reason: string }>();
  if (useJudge) {
    console.log("Running the isolated judge…\n");
    const res = await judgeSupport(CASES.map((c) => ({ finding: c.finding, quote: c.quote })));
    judged = res.verdicts;
    console.log(`judge tokens: ${res.tokens}\n`);
  }

  CASES.forEach((c, i) => {
    if (c.judgeOnly && !useJudge) {
      console.log(`SKIP  ${c.name}\n      only the judge can catch this — re-run with --judge\n`);
      return;
    }
    const { support, notes } = combineSupport(flagsPerCase[i], judged.get(i));
    const flagged = support !== "supported";
    let ok = c.expect === "flagged" ? flagged : !flagged;
    if (ok && c.expectNotBlocked && support === "unsupported") ok = false;
    ok ? pass++ : fail++;

    console.log(`${ok ? "PASS" : "FAIL"}  ${c.name}`);
    console.log(`      expected ${c.expect}, got ${support}`);
    if (useJudge) console.log(`      judge: ${judged.get(i)?.verdict ?? "(no verdict)"}`);
    for (const n of notes) console.log(`      · ${n}`);
    console.log();
  });

  console.log(`${pass} passed, ${fail} failed${useJudge ? "" : "  (deterministic layer only; add --judge for the full check)"}`);
  process.exit(fail > 0 ? 1 : 0);
}

main();
