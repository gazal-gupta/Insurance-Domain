/**
 * The scores that feed the price are arithmetic, and the same pack prices the
 * same every time.
 *
 *   npm run verify:score-anchors
 *
 * Two live runs of the sample pack through the same model at temperature 0
 * scored loss history 15 then 12, and the indicative premium moved by £34,000.
 * These checks pin the fix: for every dimension a spreadsheet can answer, the
 * model's score is replaced by code's, the model's figure is kept beside it,
 * and two wildly different model outputs produce the same composite.
 *
 * They also pin the refusals — a formula with no input returns null and says
 * so, rather than scoring from nothing, and a schedule that is mostly unknown
 * is not scored over its minority.
 */

import { UK_CAT_REGIONS } from "@/lib/underwriting-workbench/stq/profiles/uk-geography";
import "./_load-env";
import {
  anchorDimensionScores,
  lossHistoryAnchor,
  protectionAnchor,
  catExposureAnchor,
  constructionAnchor,
  occupancyAnchor,
  type AnchorInputs,
} from "../lib/underwriting-workbench/agents/anchored-scores";
import { getLine } from "../lib/underwriting-workbench/lines/registry";
import type { DimensionScore } from "../lib/underwriting-workbench/lines/types";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

const SAMPLE: AnchorInputs = {
  // The shipped pack's figures, as the loss and exposure analyses report them.
  loss: {
    claimCount: 6, yearsCovered: 4, frequencyPerYear: 1.5, totalIncurred: 7_860_000,
    tiv: 478_300_000, largestLossSharePct: 79, openCount: 1, trend: "worsening",
  },
  protection: { locationCount: 19, sprinkleredCount: 14, unsprinkleredCount: 5, sprinklerUnknownCount: 0 },
  cat: { totalTiv: 478_300_000, catTiv: 272_152_700, catRegions: UK_CAT_REGIONS },
  schedule: {
    locations: [
      { construction: "Steel", occupancy: "Manufacturing", tiv: 230_000_000 },
      { construction: "Concrete", occupancy: "Warehouse", tiv: 150_000_000 },
      { construction: "Masonry", occupancy: "Distribution", tiv: 98_300_000 },
    ],
  },
};

function modelScores(overrides: Record<string, number> = {}): Record<string, DimensionScore> {
  const base: Record<string, number> = {
    construction_risk: 45, catastrophe_exposure: 40, occupancy_risk: 50, protection_systems: 65, loss_history: 15,
  };
  const out: Record<string, DimensionScore> = {};
  for (const [k, v] of Object.entries({ ...base, ...overrides })) {
    out[k] = { score: v, rationale: `model rationale for ${k}`, cited_rules: [] };
  }
  return out;
}

function composite(scores: Record<string, { score: number }>, weights: Record<string, { weight: number }>): number {
  let c = 0;
  for (const [k, w] of Object.entries(weights)) if (scores[k]) c += scores[k].score * w.weight;
  return Math.round(c);
}

function main(): void {
  const property = getLine("property");

  console.log("=== The same figures give the same score, every time ===");
  const a = lossHistoryAnchor(SAMPLE)!;
  const b = lossHistoryAnchor(SAMPLE)!;
  check("loss history is deterministic", a.score === b.score, `${a.score}`);
  check("the basis states the arithmetic", /claim\(s\)/.test(a.basis) && /−\d+/.test(a.basis), a.basis.slice(0, 80));
  check("protection is the sprinklered share", protectionAnchor(SAMPLE)!.score === 74, `${protectionAnchor(SAMPLE)!.score}`);
  check("cat exposure is 100 minus the cat share", catExposureAnchor(SAMPLE)!.score === 43, `${catExposureAnchor(SAMPLE)!.score}`);

  console.log("\n=== Worse figures score lower ===");
  const clean = lossHistoryAnchor({ loss: { ...SAMPLE.loss!, claimCount: 0 } })!;
  const worse = lossHistoryAnchor({ loss: { ...SAMPLE.loss!, claimCount: 12, frequencyPerYear: 3 } })!;
  check("no claims scores 100", clean.score === 100);
  check("more claims score lower than fewer", worse.score < a.score, `${worse.score} < ${a.score}`);
  check("an improving trend scores above a worsening one",
    lossHistoryAnchor({ loss: { ...SAMPLE.loss!, trend: "improving" } })!.score >
    lossHistoryAnchor({ loss: { ...SAMPLE.loss!, trend: "worsening" } })!.score);
  check("scores stay within 0–100 under extreme input",
    lossHistoryAnchor({ loss: { ...SAMPLE.loss!, claimCount: 200, frequencyPerYear: 50, openCount: 40, tiv: 1000 } })!.score === 0);

  console.log("\n=== A formula with no input refuses, rather than scoring from nothing ===");
  check("no loss run → null", lossHistoryAnchor({}) === null);
  check("no schedule → null", protectionAnchor({}) === null);
  check("no TIV → null", catExposureAnchor({ cat: { totalTiv: 0, catTiv: 0, catRegions: [] } }) === null);
  // A score over 4 known locations out of 19 would carry the authority of the
  // whole schedule. It is not offered.
  check("a mostly-unknown sprinkler column is not scored",
    protectionAnchor({ protection: { locationCount: 19, sprinkleredCount: 3, unsprinkleredCount: 1, sprinklerUnknownCount: 15 } }) === null);

  console.log("\n=== Construction and occupancy are class tables, TIV-weighted ===");
  const con = constructionAnchor(SAMPLE)!;
  check("construction is scored from the schedule column", con.score > 0, `${con.score}: ${con.basis.slice(0, 70)}`);
  check("steel and concrete outscore masonry",
    constructionAnchor({ schedule: { locations: [{ construction: "Steel", occupancy: null, tiv: 1 }] } })!.score >
    constructionAnchor({ schedule: { locations: [{ construction: "Masonry", occupancy: null, tiv: 1 }] } })!.score);
  check("wood frame scores lowest",
    constructionAnchor({ schedule: { locations: [{ construction: "Wood frame", occupancy: null, tiv: 1 }] } })!.score < 40);
  // A £1 wood shed next to a £100m concrete plant must not halve the score.
  const weighted = constructionAnchor({ schedule: { locations: [
    { construction: "Reinforced concrete", occupancy: null, tiv: 100_000_000 },
    { construction: "Wood frame", occupancy: null, tiv: 1 },
  ] } })!;
  check("weighting is by TIV, not by count", weighted.score >= 90, `${weighted.score}`);
  check("occupancy: office outscores manufacturing outscores hazardous",
    occupancyAnchor({ schedule: { locations: [{ construction: null, occupancy: "Office", tiv: 1 }] } })!.score >
    occupancyAnchor({ schedule: { locations: [{ construction: null, occupancy: "Manufacturing", tiv: 1 }] } })!.score &&
    occupancyAnchor({ schedule: { locations: [{ construction: null, occupancy: "Manufacturing", tiv: 1 }] } })!.score >
    occupancyAnchor({ schedule: { locations: [{ construction: null, occupancy: "Chemical processing", tiv: 1 }] } })!.score);
  check("an unrecognised column is not scored", constructionAnchor({ schedule: { locations: [{ construction: "???", occupancy: null, tiv: 5 }] } }) === null);
  check("a mostly-unclassified schedule is not scored",
    constructionAnchor({ schedule: { locations: [
      { construction: "Steel", occupancy: null, tiv: 10 }, { construction: "n/a", occupancy: null, tiv: 90 },
    ] } }) === null);

  console.log("\n=== AD-4 is decided by the loss run, not by the model's reading of it ===");
  const sanitize = property.sanitizeAdRules!;
  const baseExtraction = { prior_losses: [] as { date: string | null; amount_usd: number | null; description: string; remediated: boolean | null }[] };
  const twoLarge = { ...baseExtraction, prior_losses: [
    { date: "2024-02-14", amount_usd: 6_200_000, description: "fire", remediated: true },
    { date: "2024-08-10", amount_usd: 700_000, description: "storm", remediated: true },
    { date: "2022-04-12", amount_usd: 140_000, description: "machinery", remediated: true },
  ] };
  const oneLarge = { ...baseExtraction, prior_losses: [
    { date: "2024-02-14", amount_usd: 6_200_000, description: "fire", remediated: true },
    { date: "2022-04-12", amount_usd: 140_000, description: "machinery", remediated: true },
  ] };
  const ex = (e: typeof twoLarge) => e as unknown as Parameters<typeof sanitize>[0];
  check("two losses over $250K in five years adds AD-4 when the model missed it", sanitize(ex(twoLarge), []).includes("AD-4"));
  check("one large loss removes AD-4 when the model applied it anyway", !sanitize(ex(oneLarge), ["AD-4"]).includes("AD-4"));
  check("the same loss run gives the same AD-4 answer whatever the model said",
    sanitize(ex(twoLarge), []).includes("AD-4") === sanitize(ex(twoLarge), ["AD-4"]).includes("AD-4"));
  check("a loss older than five years does not count",
    !sanitize(ex({ ...baseExtraction, prior_losses: [
      { date: "2015-01-01", amount_usd: 900_000, description: "old", remediated: true },
      { date: "2024-02-14", amount_usd: 6_200_000, description: "fire", remediated: true },
    ] }), []).includes("AD-4"));
  check("other rules pass through untouched", sanitize(ex(oneLarge), ["AD-6"]).includes("AD-6"));

  console.log("\n=== The model's score is replaced, and kept beside the replacement ===");
  const result = anchorDimensionScores(property, modelScores(), SAMPLE);
  check("all five property dimensions are anchored", result.anchored.length === 5,
    result.anchored.map((x) => x.dimension).join(", "));
  check("nothing is left un-anchored when every input is present", result.notAnchored.length === 0);
  const lh = result.scores.loss_history;
  check("loss history carries the code score", lh.score === a.score, `${lh.score}`);
  check("and the model's figure beside it", lh.anchor?.modelScore === 15, `${lh.anchor?.modelScore}`);
  check("and the basis", Boolean(lh.anchor?.basis));
  check("the model's rationale is preserved", lh.rationale === "model rationale for loss_history");
  check("construction is now code's, with the model's 45 kept beside it",
    Boolean(result.scores.construction_risk.anchor) && result.scores.construction_risk.anchor?.modelScore === 45);

  console.log("\n=== Two very different model runs price the same on anchored dimensions ===");
  const run1 = anchorDimensionScores(property, modelScores({ loss_history: 15, protection_systems: 65, catastrophe_exposure: 40 }), SAMPLE);
  const run2 = anchorDimensionScores(property, modelScores({ loss_history: 60, protection_systems: 20, catastrophe_exposure: 90 }), SAMPLE);
  for (const dim of ["loss_history", "protection_systems", "catastrophe_exposure"]) {
    check(`${dim} is identical across runs`, run1.scores[dim].score === run2.scores[dim].score,
      `${run1.scores[dim].score} vs ${run2.scores[dim].score}`);
  }
  // With every property dimension anchored, the composite — and therefore the
  // premium — is a function of the documents alone.
  const run3 = anchorDimensionScores(property, modelScores({ construction_risk: 10, occupancy_risk: 95 }), SAMPLE);
  const c1 = composite(run1.scores, property.dimensions);
  const c2 = composite(run2.scores, property.dimensions);
  const c3 = composite(run3.scores, property.dimensions);
  check("the composite is identical whatever the model scored", c1 === c2 && c2 === c3, `${c1} / ${c2} / ${c3}`);

  console.log("\n=== Missing input keeps the model's score and says so ===");
  const partial = anchorDimensionScores(property, modelScores(), { protection: SAMPLE.protection });
  check("only protection is anchored with only a schedule", partial.anchored.length === 1 && partial.anchored[0].dimension === "protection_systems");
  check("the other four are reported as not anchored", partial.notAnchored.length === 4,
    partial.notAnchored.map((n) => n.dimension).join(", "));
  check("the model's loss history score stands", partial.scores.loss_history.score === 15 && !partial.scores.loss_history.anchor);
  check("each says why", partial.notAnchored.every((n) => n.reason.length > 20));

  console.log("\n=== A line with no anchors is untouched ===");
  const none = anchorDimensionScores({ dimensions: property.dimensions }, modelScores(), SAMPLE);
  check("nothing anchored", none.anchored.length === 0 && none.notAnchored.length === 0);
  check("scores pass through unchanged", none.scores.loss_history.score === 15);

  console.log("\n=== Cyber anchors claims history, and only that ===");
  const cyber = getLine("cyber");
  const cy = anchorDimensionScores(cyber, {
    control_posture: { score: 50, rationale: "", cited_rules: [] },
    claims_history: { score: 70, rationale: "", cited_rules: [] },
  }, { loss: SAMPLE.loss });
  check("claims_history is anchored from the loss run", cy.anchored.length === 1 && cy.anchored[0].dimension === "claims_history");
  check("control posture stays with the model", cy.scores.control_posture.score === 50 && !cy.scores.control_posture.anchor);

  console.log(`\n${failures === 0 ? "The same documents price the same, and the model's disagreement is on the record." : `${failures} check(s) FAILED.`}`);
  process.exit(failures === 0 ? 0 : 1);
}

main();
