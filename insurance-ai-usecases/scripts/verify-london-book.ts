import "./_load-env";

/**
 * The London-market book adds up, counts each submission once, never mixes
 * real and sample, and tells the truth about the treaty's event limits.
 *
 *   npm run verify:london-book
 *
 * No model, database or server. Samples F and G go through the real pipeline;
 * the book is then built from their stored analyses, plus copies of F under
 * other references so one event can reach several treaty risks at once.
 */

import fs from "node:fs";
import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { loadSamplePackFiles } from "@/lib/underwriting-workbench/stq/sample-pack";
import { buildLondonBook, type LondonBookEntry } from "@/lib/underwriting-workbench/stq/london-book";
import { loadShippedConfig } from "@/lib/underwriting-workbench/stq/profiles/registry";
import { applyTreaty } from "@/lib/underwriting-workbench/stq/treaty";
import type { LondonMarketAnalysis } from "@/lib/underwriting-workbench/stq/london-market";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}
const near = (a: number | null | undefined, b: number, tol = 1) => a != null && Math.abs(a - b) <= tol;

async function analysisOf(ref: string): Promise<LondonMarketAnalysis> {
  const d = (await runStqPipeline({ lineId: "property", files: await loadSamplePackFiles(ref), submissionRef: ref })).dossier;
  if (!d.londonMarket) throw new Error(`${ref} produced no London-market analysis`);
  return d.londonMarket;
}

async function main() {
  const treaty = (await loadShippedConfig("property.json")).londonMarket!.treaty!;
  const F = await analysisOf("SUB-2026-0106");
  const G = await analysisOf("SUB-2026-0107");
  const at = (min: number) => new Date(Date.UTC(2026, 9, 1, 9, min)).toISOString();
  const entry = (runId: string, ref: string, a: LondonMarketAnalysis, min: number, synthetic = true): LondonBookEntry => ({ runId, ref, insured: a.insured, createdAt: at(min), synthetic, analysis: a });

  console.log("=== The two sample slips ===");
  const two = buildLondonBook([entry("1", "UK-PROP-2026-16", F, 1), entry("2", "UK-PROP-2026-17", G, 2)], treaty);
  check("samples alone are reported as samples", two.basis === "synthetic");
  check("both slips are listed", two.totals.slips === 2 && two.rows.length === 2);
  check("committed sum insured is the sum of our signed lines", near(two.totals.sumInsured, F.line.sumInsured! + G.line.sumInsured!));
  check("gross premium adds up the same way", near(two.totals.grossPremium, F.line.grossPremium! + G.line.grossPremium!));
  check("rate per mille is premium over sum insured", near(two.totals.ratePerMille, Math.round((two.totals.grossPremium / two.totals.sumInsured) * 1e6) / 1000, 0.001));
  check("F is under the treaty, G is not", two.rows.find((r) => r.runId === "1")?.protection === "treaty" && two.rows.find((r) => r.runId === "2")?.protection === "illustrative");
  check("the line outside the treaty is named, with its sum insured", two.outsideTreaty.risks === 1 && near(two.outsideTreaty.sumInsured, G.line.sumInsured!));
  check("one leader leading the whole book is called out", two.notes.some((n) => /Syndicate 9902/.test(n) && /leads 100%/.test(n)));
  check("by-leader shares add to 100%", near(two.byLeader.reduce((t, l) => t + l.sharePct, 0), 100, 0.2));
  check("F's failed term is carried to the book", two.rows.find((r) => r.runId === "1")!.failedTerms === 1);

  console.log("=== One submission counts once; real and sample never mix ===");
  const rerun = buildLondonBook([entry("1", "UK-PROP-2026-16", F, 1), entry("3", "UK-PROP-2026-16", F, 5)], treaty);
  check("a re-run of the same submission is counted once, newest first", rerun.totals.slips === 1 && rerun.rows[0].runId === "3");
  const mixed = buildLondonBook([entry("1", "UK-PROP-2026-16", F, 1, false), entry("2", "UK-PROP-2026-17", G, 2, true)], treaty);
  check("with any real slip, only real slips are totalled", mixed.basis === "real" && mixed.totals.slips === 1 && near(mixed.totals.sumInsured, F.line.sumInsured!));
  check("…and the samples left out are counted, not added", mixed.otherBasisCount === 1);
  const none = buildLondonBook([], treaty);
  check("an empty book says none, and totals nothing", none.basis === "none" && none.totals.slips === 0 && none.totals.ratePerMille == null);

  console.log("=== A declined line commits nothing ===");
  const declined: LondonMarketAnalysis = { ...G, line: { ...G.line, writtenPct: 0, signedPct: 0, shareOfRiskPct: 0, sumInsured: 0, grossPremium: 0, netPremium: 0, recommendation: "decline_to_follow" } };
  const withDecline = buildLondonBook([entry("1", "A", F, 1), entry("2", "B", declined, 2)], treaty);
  check("a declined slip is listed and counted as declined", withDecline.totals.slips === 2 && withDecline.totals.declined === 1);
  check("…but adds nothing to what we would commit", near(withDecline.totals.sumInsured, F.line.sumInsured!) && withDecline.totals.following === 1);

  console.log("=== Does the treaty hold when one event reaches several risks? ===");
  const one = two.treatyEvents.find((e) => /total loss/.test(e.label))!;
  check("the worst-case event is tested over the risks the treaty covers only", one.risks.length === 1);
  check("one risk alone does not exhaust an event limit", one.result.layers.every((l) => !l.eventLimitBinding));
  const three = buildLondonBook([entry("1", "A", F, 1), entry("2", "B", F, 2), entry("3", "C", F, 3), entry("4", "D", G, 4)], treaty);
  const ev = three.treatyEvents.find((e) => /total loss/.test(e.label))!;
  check("three treaty risks are tested together; the facultative line stays out", ev.risks.length === 3 && three.outsideTreaty.risks === 1);
  const L1 = ev.result.layers[0];
  check("layer 1 would pay its limit on each risk", near(L1.perRiskTotal, 3 * treaty.layers[0].limit));
  check("…its event limit caps the payment, and the screen is told so", L1.eventLimitBinding && near(L1.paid, treaty.layers[0].eventLimit) && L1.eventLimitRemaining === 0);
  check("what the event limit cut off stays with us", near(ev.result.uncovered, 3 * treaty.layers[0].limit - treaty.layers[0].eventLimit + Math.max(0, ev.result.layers[1].perRiskTotal - ev.result.layers[1].paid)));
  check("it is the same arithmetic the slip tab uses", near(ev.result.retained, applyTreaty([F.line.sumInsured!, F.line.sumInsured!, F.line.sumInsured!], treaty).retained));
  const flood = three.treatyEvents.find((e) => /flood/.test(e.label));
  check("a book-wide flood event is built from each run's own flood scenario", !!flood && flood.risks.every((r) => near(r.ourGross, F.scenarios.find((s) => s.key === "flood_event")!.ourGross)));
  const noTreaty = buildLondonBook([entry("1", "A", F, 1)], null);
  check("with no treaty, no event test is run, and it says so", noTreaty.treatyEvents.length === 0 && noTreaty.notes.some((n) => /No treaty is set/.test(n)));

  console.log("=== No model ===");
  for (const file of ["lib/underwriting-workbench/stq/london-book.ts", "lib/underwriting-workbench/stq/treaty.ts"]) {
    check(`${file} calls no model`, !/from ["'][^"']*(llm|agents\/run|provider)/.test(fs.readFileSync(file, "utf8")));
  }

  console.log(failures === 0 ? "\nAll London-market book checks passed." : `\n${failures} check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
