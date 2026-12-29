import "./_load-env";

/**
 * Following a lead in the London market: the slip is read term by term, our
 * line is reached by stated rules, and every limit comes from the line's
 * settings rather than from code.
 *
 *   npm run verify:london-market
 *
 * No model, database or server. Samples F (open market, over-subscribed) and
 * G (inward facultative, under-subscribed) go through the real pipeline; the
 * price branches, which need a technical price only a model produces, are
 * exercised by giving the engine a dossier with one set.
 */

import fs from "node:fs";
import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { loadSamplePackFiles } from "@/lib/underwriting-workbench/stq/sample-pack";
import { ingestSubmission } from "@/lib/underwriting-workbench/intake";
import { looksLikeMrc } from "@/lib/underwriting-workbench/intake/mrc-slip";
import { analyseFollowLine } from "@/lib/underwriting-workbench/stq/london-market";
import { validateConfig, withShippedSections, changedSections } from "@/lib/underwriting-workbench/stq/config-store";
import { loadShippedConfig } from "@/lib/underwriting-workbench/stq/profiles/registry";
import { buildRenewalChange, orderSchedulesCurrentFirst } from "@/lib/underwriting-workbench/stq/renewal";
import type { RiskDossier, StqConfig } from "@/lib/underwriting-workbench/stq/types";
import { applyTreaty, validateTreaty } from "@/lib/underwriting-workbench/stq/treaty";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}
const near = (a: number | null | undefined, b: number, tol = 0.01) => a != null && Math.abs(a - b) <= tol;
const run = async (ref: string, lineId = "property") =>
  (await runStqPipeline({ lineId, files: await loadSamplePackFiles(ref), submissionRef: ref })).dossier;

async function main() {
  const property = await loadShippedConfig("property.json");
  const cfg = property.londonMarket!;

  console.log("=== The settings are configuration, validated like every other ===");
  check("the property line ships London-market, renewal and service settings", !!property.londonMarket && property.renewal?.flagPct === 15 && property.service?.tatTargetDays === 7);
  check("the shipped property settings are valid", validateConfig(property).length === 0, validateConfig(property).join("; "));
  check("no separate settings file remains to drift from the versioned one", !fs.existsSync("data/underwriting-workbench/stq/london-market.json"));
  const bad = structuredClone(property);
  bad.londonMarket!.maxLinePct = 0;
  bad.londonMarket!.minRateAdequacy = 1.2;
  bad.londonMarket!.requiredClauses.push({ code: "LMA3100", name: "again" });
  bad.londonMarket!.reinsurance.quotaSharePct = 100;
  bad.renewal = { flagPct: 0 };
  bad.service = { tatTargetDays: 2.5 };
  bad.londonMarket!.lineOptionsPct = [10, 10];
  bad.londonMarket!.treaty = { ...bad.londonMarket!.treaty!, quotaSharePct: 100 };
  const errs = validateConfig(bad);
  check("a line size listed twice is refused", errs.some((e) => /listed twice/.test(e) && /line size/.test(e)));
  check("a bad treaty is refused through the same validation", errs.some((e) => /^Treaty/.test(e)));
  check("a zero maximum line is refused", errs.some((e) => /maximum line/i.test(e)));
  check("a price floor above the full-line price is refused", errs.some((e) => /floor cannot sit above/i.test(e)));
  check("a clause listed twice is refused", errs.some((e) => /listed twice/i.test(e)));
  check("ceding the whole line to the quota share is refused", errs.some((e) => /quota share/i.test(e)));
  check("a zero renewal threshold is refused", errs.some((e) => /Renewal/i.test(e)));
  check("a part-day turnaround target is refused", errs.some((e) => /turnaround/i.test(e)));
  const json = JSON.parse(JSON.stringify({ ...property, londonMarket: { ...cfg, maxLinePct: NaN } }));
  check("an emptied number (sent as null) is refused, not read as zero", validateConfig(json).some((e) => /maximum line/i.test(e)));
  const oldSave = structuredClone(property) as StqConfig;
  delete oldSave.londonMarket;
  delete oldSave.renewal;
  oldSave.validation.totalTolerancePct = 9;
  const merged = withShippedSections(oldSave, property);
  check("a version saved before the section existed takes it from the shipped file", JSON.stringify(merged.londonMarket) === JSON.stringify(cfg) && merged.renewal?.flagPct === 15);
  check("…and keeps everything that version did set", merged.validation.totalTolerancePct === 9);
  const changed = structuredClone(property);
  changed.londonMarket!.maxLinePct = 20;
  check("a change to the London-market settings is named as such in the version", changedSections(property, changed).join() === "londonMarket");
  const cyber = await loadShippedConfig("cyber.json");
  check("a line with no slips carries no London-market settings, and is still valid", !cyber.londonMarket && validateConfig(cyber).length === 0);

  console.log("=== Reading the slip ===");
  const fIntake = await ingestSubmission(await loadSamplePackFiles("SUB-2026-0106"));
  const f = fIntake.slips[0];
  check("the MRC is classified as a slip", fIntake.documents.find((x) => /MRC_Slip/.test(x.fileName))?.kind === "mrc_slip");
  check("the unique market reference is read", f?.umr === "B0999TG2027PROP16", f?.umr ?? "none");
  check("an open-market slip is not mistaken for reinsurance", f?.placement === "open_market" && f.reinsured == null);
  check("100% sum insured, premium, deductible and brokerage are read", f?.sumInsured === 320_000_000 && f.premium100 === 712_000 && f.deductible === 250_000 && f.brokeragePct === 17.5);
  check("the order hereon is read", f?.orderPct === 100);
  check("every written line is read, with exactly one lead", f?.lines.length === 6 && f.lines.filter((l) => l.isLead).length === 1 && f.lines[0].market.startsWith("Syndicate 9902"));
  check("conditions are read as a list", (f?.conditions.length ?? 0) === 4, String(f?.conditions.length));
  const aIntake = await ingestSubmission(await loadSamplePackFiles("SUB-2026-0101"));
  check("a draft slip with no market reference is still a draft slip, not an MRC", aIntake.documents.find((x) => /Draft_Slip/.test(x.fileName))?.kind === "draft_slip" && aIntake.slips.length === 0);
  check("a document that only mentions a slip further down is not one", !looksLikeMrc(`${"Covering note. ".repeat(60)}\nUNIQUE MARKET REFERENCE: B0999`));

  const gIntake = await ingestSubmission(await loadSamplePackFiles("SUB-2026-0107"));
  const g = gIntake.slips[0];
  check("a facultative slip is recognised from its type", g?.placement === "facultative");
  check("the reinsured and the original insured are kept apart", g?.reinsured === "Northgate Mutual Insurance plc (synthetic)" && g.insured === "Severnside Maltings Ltd", `${g?.reinsured} / ${g?.insured}`);
  check("the cedant's retention and the 80% order are read", g?.reinsuredRetentionPct === 20 && g.orderPct === 80);

  console.log("=== F: follow the lead, open market, over-subscribed ===");
  const fd = await run("SUB-2026-0106");
  const fa = fd.londonMarket!;
  check("the run carries the analysis", !!fa);
  check("written lines total 135% of the order", fa.panel.totalWrittenPct === 135);
  check("our line starts at the configured maximum", fa.line.steps[0]?.linePct === cfg.maxLinePct);
  check("the gross line cap brings it to 12.5% (£40m of £320m)", fa.line.steps.some((s) => /gross line/i.test(s.rule) && s.linePct === 12.5));
  check("signing down is pro rata: 12.5% × 100/135 = 9.26%", near(fa.line.signedPct, 9.26));
  check("our share of the risk is order × signed line", near(fa.line.shareOfRiskPct, 9.26) && near(fa.line.sumInsured, 29_632_000, 1));
  check("gross premium is our share of the 100% premium", near(fa.line.grossPremium, 712_000 * 0.0926, 1));
  check("net premium takes off brokerage", near(fa.line.netPremium, fa.line.grossPremium! * 0.825, 1));
  const lma5400 = fa.terms.find((t) => /LMA5400/.test(t.check));
  check("the missing cyber exclusion fails, with no source invented", lma5400?.status === "fail" && lma5400.source == null);
  const lma3100 = fa.terms.find((t) => /LMA3100/.test(t.check));
  check("a clause found is cited by its own slip line", lma3100?.status === "pass" && /LMA3100/.test(lma3100.source ?? ""), lma3100?.source ?? "none");
  check("without a model there is no technical price, so price is 'not tested', not adequate", fa.adequacy.status === "unknown" && fa.adequacy.ratio == null);
  check("an untested price or a failed term refers; it never says write", fa.line.recommendation === "refer");
  check("no flood halving on a book in zones 1 and 2 under the threshold", !fa.line.steps.some((s) => /flood/i.test(s.rule)));
  const r = fa.retention;
  check("quota share is the configured share of our line", near(r.quotaShareCeded, 29_632_000 * 0.3, 1));
  check("what we keep is the excess-of-loss retention when the layer absorbs the rest", near(r.retained, cfg.reinsurance.xolRetention, 1) && r.aboveXol === 0);
  check("retention adds up: ceded + recovered + kept = gross", near((r.quotaShareCeded ?? 0) + (r.xolRecovery ?? 0) + (r.retained ?? 0), r.gross!, 1));
  check("it says it is a suggestion", /suggestion only/i.test(fa.convention));

  console.log("=== G: inward facultative, under-subscribed, flood-heavy ===");
  const gd = await run("SUB-2026-0107");
  const ga = gd.londonMarket!;
  check("placement is facultative", ga.placement === "facultative");
  check("the cedant's 20% retention passes the configured minimum", ga.terms.find((t) => /Cedant/.test(t.check))?.status === "pass");
  check("a flood-heavy schedule halves the line", ga.line.steps.some((s) => /flood/i.test(s.rule) && s.linePct === 12.5));
  check("an under-subscribed order does not sign down", ga.panel.signingFactor === 1 && ga.line.signedPct === ga.line.writtenPct);
  check("…and says how much is still to be placed", ga.headlines.some((h) => /still to be placed/.test(h)));
  check("our share of the whole risk is 80% × 12.5% = 10%", near(ga.line.shareOfRiskPct, 10) && near(ga.line.sumInsured, 7_400_000, 1));
  check("all three required clauses are on this slip", ga.terms.filter((t) => /\(LMA|\(NMA/.test(t.check)).every((t) => t.status === "pass"));

  console.log("=== Price branches, against a technical price ===");
  const withPrice = (expected: number): RiskDossier => ({ ...fd, executiveSummary: { ...fd.executiveSummary, indicativePremium: { min: expected, expected, max: expected } } } as RiskDossier);
  const noClauses = { ...cfg, requiredClauses: [] };
  const adequate = analyseFollowLine(f, withPrice(700_000), noClauses);
  check("a slip paying our price or more is adequate", adequate.adequacy.status === "adequate" && near(adequate.adequacy.ratio, 1.02));
  check("adequate price, every term met, line capped: write a reduced line", adequate.line.recommendation === "write_reduced");
  const marginal = analyseFollowLine(f, withPrice(800_000), noClauses);
  check("a marginal price halves the line", marginal.adequacy.status === "marginal" && marginal.line.writtenPct === 6);
  const inadequate = analyseFollowLine(f, withPrice(1_400_000), noClauses);
  check("an inadequate price means no line: decline to follow", inadequate.line.writtenPct === 0 && inadequate.line.recommendation === "decline_to_follow");
  check("…and nothing is retained on a line not written", inadequate.retention.retained == null && /No line/.test(inadequate.retention.detail));
  const smaller = analyseFollowLine(f, withPrice(700_000), { ...noClauses, maxLinePct: 10, maxGrossLineAmount: 100_000_000 });
  check("a changed setting changes the line, with no code change", smaller.line.writtenPct === 10 && smaller.line.recommendation === "write");
  const strictFac = analyseFollowLine(g, gd, { ...cfg, facultative: { minCedantRetentionPct: 25 } });
  check("a cedant keeping less than the minimum fails the check", strictFac.terms.find((t) => /Cedant/.test(t.check))?.status === "fail");
  const noConditions = analyseFollowLine({ ...f, conditions: [] }, fd, cfg);
  check("a slip with no readable conditions is 'not checked', not 'missing'", noConditions.terms.filter((t) => /\(LMA|\(NMA/.test(t.check)).every((t) => t.status === "unknown"));

  console.log("=== The treaty: layers, event limits, and who it covers ===");
  const treaty = cfg.treaty!;
  check("the shipped treaty is valid", validateTreaty(treaty).length === 0, validateTreaty(treaty).join("; "));
  check("a layer that leaves a gap is refused", validateTreaty({ ...treaty, layers: [treaty.layers[0], { ...treaty.layers[1], attachment: treaty.layers[1].attachment + 1 }] }).some((e) => /no gap or overlap/.test(e)));
  check("an event limit below the per-risk limit is refused", validateTreaty({ ...treaty, layers: [{ ...treaty.layers[0], eventLimit: 1 }] }).some((e) => /event limit/.test(e)));
  const one = applyTreaty([29_632_000], treaty);
  check("quota share first: 30% of the loss is ceded", near(one.quotaShareCeded, 29_632_000 * 0.3, 1));
  check("layer 1 pays its full £10m above the £5m retention", near(one.layers[0].paid, 10_000_000, 1));
  check("layer 2 pays what is left above £15m", near(one.layers[1].paid, 29_632_000 * 0.7 - 15_000_000, 1));
  check("what we keep is the retention", near(one.retained, 5_000_000, 1) && one.uncovered === 0);
  check("it adds up: ceded + recovered + kept = gross", near(one.quotaShareCeded + one.recovered + one.retained, one.gross, 1));
  const big = applyTreaty([60_000_000], treaty);
  check("a loss above the top layer stays with us, and says how much", near(big.uncovered, 60_000_000 * 0.7 - 35_000_000, 1) && near(big.retained, 5_000_000 + big.uncovered, 1));
  const event = applyTreaty([25_000_000, 25_000_000, 25_000_000], treaty);
  check("one event across three risks: layer 1 would pay £30m risk by risk", near(event.layers[0].perRiskTotal, 30_000_000, 1));
  check("…but its £20m event limit caps it, and the cap is named", near(event.layers[0].paid, 20_000_000, 1) && event.layers[0].eventLimitBinding && event.layers[0].eventLimitRemaining === 0);
  check("…and the £10m the event limit cut off is kept by us", near(event.retained, 3 * 5_000_000 + 10_000_000, 1));
  check("the treaty covers open-market business (F)", fa.programme.source === "treaty" && fa.programme.name === treaty.name);
  check("the treaty excludes inward reinsurance, so G says so and uses the illustrative programme", ga.programme.source === "illustrative" && /does not cover inward reinsurance/.test(ga.programme.note) && ga.headlines.includes(ga.programme.note));
  check("F's retention is the treaty's arithmetic", near(fa.retention.retained, applyTreaty([fa.line.sumInsured!], treaty).retained, 1));

  console.log("=== Our line priced at each size ===");
  const sizes = fa.lineOptions.map((o) => o.writtenPct);
  check("every configured size is priced, plus the suggested line, in order", JSON.stringify(sizes) === JSON.stringify([5, 10, 12.5, 15, 20, 25]), sizes.join(","));
  check("exactly one row is the suggested line", fa.lineOptions.filter((o) => o.isSuggested).length === 1 && fa.lineOptions.find((o) => o.isSuggested)!.writtenPct === fa.line.writtenPct);
  const at10 = fa.lineOptions.find((o) => o.writtenPct === 10)!;
  check("each size signs down like every other line", near(at10.signedPct, 7.41) && near(at10.sumInsured, 320_000_000 * 0.0741, 1));
  check("a size over our gross cap says so", fa.lineOptions.find((o) => o.writtenPct === 20)!.breaches.some((b) => /maximum gross line/.test(b)));
  check("a size within every limit carries no breach", at10.breaches.length === 0);
  check("without a technical price, margin is blank rather than invented", fa.lineOptions.every((o) => o.technicalPremium == null && o.margin == null));
  const priced = analyseFollowLine(f, withPrice(800_000), noClauses);
  const p10 = priced.lineOptions.find((o) => o.writtenPct === 10)!;
  check("with a technical price, margin is the slip premium less ours for the same share", near(p10.margin, (712_000 - 800_000) * 0.0741, 1) && p10.margin! < 0);
  check("a 25% line keeps more on a total loss than it should — it exceeds the top layer", fa.lineOptions.find((o) => o.writtenPct === 25)!.keepOnTotalLoss! > cfg.treaty!.layers[0].attachment);

  console.log("=== Common losses carried to what we keep ===");
  const sc = (k: string) => fa.scenarios.find((x) => x.key === k);
  check("a total loss is the slip's whole sum insured", sc("total_loss")?.loss100 === 320_000_000);
  check("the largest site is the schedule's largest row", sc("largest_site")?.loss100 === 74_000_000 && /HR01/.test(sc("largest_site")!.basis));
  check("the flood event damages only zone 2 and 3 sites, at the configured share", near(sc("flood_event")?.loss100, (28_000_000 + 14_000_000) * (cfg.floodEventDamagePct! / 100), 1));
  check("a repeat of the largest past claim comes from the loss run", sc("largest_claim")?.loss100 === 185_000);
  check("every scenario reaches us at our share of the risk", fa.scenarios.every((x) => near(x.ourGross, x.loss100 * fa.line.shareOfRiskPct / 100, 1)));
  check("payback is what we keep over our premium after brokerage", near(sc("total_loss")!.paybackYears, Math.round((sc("total_loss")!.treaty.retained / fa.line.netPremium!) * 10) / 10, 0.05));
  check("a declined line has no scenarios: no loss reaches us", inadequate.scenarios.length === 0);

  console.log("=== A slip on a line with no London-market settings ===");
  const cd = await run("SUB-2026-0106", "cyber");
  check("it is reported as not analysed rather than judged against another line's limits", !cd.londonMarket && /no London-market settings/.test(cd.londonMarketNotRun ?? ""));

  console.log("=== The renewal threshold is the configured one, and recorded ===");
  const dIntake = await ingestSubmission(await loadSamplePackFiles("SUB-2026-0104"));
  orderSchedulesCurrentFirst(dIntake);
  const at15 = buildRenewalChange(dIntake, { requestedPd: null, inception: null, flagPct: 15 });
  const at90 = buildRenewalChange(dIntake, { requestedPd: null, inception: null, flagPct: 90 });
  check("the threshold used is recorded on the result", at15.flagPct === 15 && at90.flagPct === 90);
  check("a higher threshold flags fewer sites", at90.counts.flagged < at15.counts.flagged, `${at15.counts.flagged} → ${at90.counts.flagged}`);
  check("a pipeline run records the line's threshold", fd.renewal?.flagPct === property.renewal!.flagPct);

  console.log("=== No model decides a line ===");
  for (const file of ["lib/underwriting-workbench/stq/london-market.ts", "lib/underwriting-workbench/intake/mrc-slip.ts"]) {
    const src = fs.readFileSync(file, "utf8");
    check(`${file} calls no model`, !/from ["'][^"']*(llm|agents\/run|provider)/.test(src));
  }

  console.log(failures === 0 ? "\nAll London-market checks passed." : `\n${failures} check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
