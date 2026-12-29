import "./fixed-today";
import "./_load-env";

/**
 * The demonstration packs behind samples A to G each show what their card
 * says, and the renewal-pack reading they rely on keeps working.
 *
 *   npm run verify:demo-packs
 *
 * No model, database or server: each pack goes through the real pipeline.
 */

import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { loadSamplePackFiles } from "@/lib/underwriting-workbench/stq/sample-pack";
import { ingestSubmission } from "@/lib/underwriting-workbench/intake";
import { evaluateIntakeChecklist } from "@/lib/underwriting-workbench/stq/intake-checklist";
import { DEMO_SCENARIOS } from "@/lib/underwriting-workbench/stq/scenarios";
import { addMissingParsedFacts, buildDeterministicExtraction } from "@/lib/underwriting-workbench/stq/deterministic-extraction";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}
const run = async (ref: string, late = false) =>
  (await runStqPipeline({ lineId: "property", files: await loadSamplePackFiles(ref, { includeLateArrival: late }), submissionRef: ref })).dossier;
const failed = (d: Awaited<ReturnType<typeof run>>) => d.validation.findings.filter((f) => f.status === "fail");

async function main() {
  console.log("=== Every sample runs a demonstration pack ===");
  for (const s of DEMO_SCENARIOS) check(`${s.key} runs ${s.packRef}`, /^SUB-2026-01\d\d$/.test(s.packRef));

  console.log("=== Reading a renewal pack ===");
  const files = await loadSamplePackFiles("SUB-2026-0104");
  const intake = await ingestSubmission(files);
  const kind = (name: RegExp) => intake.documents.find((d) => name.test(d.fileName))?.kind;
  check("the broker's email is correspondence, not financial statements", kind(/email body/) === "narrative");
  check("the accounts extract is a financial statement, not a proposal form", kind(/Financial_Accounts/) === "financial_statement");
  check("the proposal form is a form", kind(/Proposal_Form/) === "acord_form");
  check("a sprinkler inspection certificate is not a survey", kind(/Sprinkler/) === "sprinkler_certificate");
  check("a current policy schedule is not a schedule of values", kind(/Policy_Schedule/) === "policy_schedule");
  check("a draft slip is not financial statements", kind(/Draft_Slip/) === "draft_slip");
  check("a flood screening report is recognised", kind(/Flood_Screening/) === "flood_screening");
  check("an attachment index is recognised", kind(/Attachment_Index/) === "attachment_index");
  const form = intake.acordForms[0]?.fields ?? {};
  check("the insured's name is read cleanly from 'Proposer / trading name'", form.applicant_name === "Ossington Food Ingredients Ltd", form.applicant_name);
  check("a company registration number is not taken as the insurer", !/registration/i.test(form.carrier ?? ""), form.carrier);
  const survey = intake.surveyReports[0];
  check("the survey date is read from a '|' header line", survey?.inspectionDate === "2026-08-17", survey?.inspectionDate ?? "none");
  check("the 'R-07-02 | High | …' register is read with its own references", (survey?.recommendations ?? []).some((r) => r.ref === "R-07-02" && r.priority === "high" && r.status === "outstanding"));
  check("the current schedule is read first, with every row", intake.schedules[0]?.fileName.includes("Current") && intake.schedules[0]?.summary.locationCount === 11);

  console.log("=== A: clean ===");
  const a = await run("SUB-2026-0101");
  check("complete", a.validation.verdict === "Complete", a.validation.verdict);
  check("low attention", a.triage.band === "GREEN", `${a.triage.band} ${a.triage.complexityScore}`);
  check("no finding at all", failed(a).length === 0, failed(a).map((f) => f.rule_id).join(", "));
  check("no figure in conflict", a.reconciliation.conflictCount === 0);

  console.log("=== B: missing survey, then the reply ===");
  const b = await run("SUB-2026-0102");
  check("the survey is missing and nothing else is", b.validation.missingDocuments.map((m) => m.kind).join() === "survey_report");
  const b2 = await run("SUB-2026-0102", true);
  check("with the reply, the survey is present", b2.validation.missingDocuments.length === 0);

  console.log("=== C: referral ===");
  const c = await run("SUB-2026-0103");
  check("high attention", c.triage.band === "RED", `${c.triage.band} ${c.triage.complexityScore}`);
  check("open high-priority survey actions are a finding", failed(c).some((f) => f.rule_id === "V010"));

  console.log("=== D: the pack disagrees with itself ===");
  const d = await run("SUB-2026-0104");
  const ids = failed(d).map((f) => f.rule_id);
  check("the summary total disagrees with the rows, critically", failed(d).some((f) => f.rule_id === "V001" && f.severity === "critical"));
  check("the declared premises disagree with the rows", ids.includes("V002"));
  check("turnover disagrees between form and accounts", ids.includes("V011"));
  check("needs a human", d.validation.verdict === "Needs human review", d.validation.verdict);

  console.log("=== E: ambiguous, pauses before running ===");
  const e = await ingestSubmission(await loadSamplePackFiles("SUB-2026-0105"));
  const checklist = await evaluateIntakeChecklist("property", e.documents);
  check("a critical document is missing, so the run screen pauses", checklist.available && (checklist.missing ?? []).some((m) => m.critical));
  check("no schedule of values was found", !e.documents.some((x) => x.kind === "sov_schedule"));

  console.log("\n=== A model that leaves a fact out does not change the findings ===");
  {
    // What a model returned for pack A, without the dates a proposal form carries.
    const intakeA = await ingestSubmission(await loadSamplePackFiles("SUB-2026-0101"));
    const parsed = buildDeterministicExtraction(intakeA);
    const modelLike = { ...parsed, key_facts: [{ label: "Insured", value: "Kestrelmoor Packaging Ltd", source_document: null, source_quote: "Kestrelmoor", confidence: 90 }] };
    const filled = addMissingParsedFacts(modelLike, intakeA);
    const eff = filled.extraction.key_facts.find((f) => /effective date|inception|policy period/i.test(f.label));
    check("the requested inception date the form carries is filled in", !!eff && !!eff.value, eff ? `${eff.label} = ${eff.value}` : "absent");
    check("…marked as parsed, never as read by the model", /Parsed from a form field/.test(eff?.source_document ?? ""));
    check("a fact the model did return is left exactly as it was", filled.extraction.key_facts[0].value === "Kestrelmoor Packaging Ltd" && filled.extraction.key_facts.filter((f) => /^insured$/i.test(f.label)).length === 1);
    const worded = { ...parsed, key_facts: [{ label: "Policy period", value: "12 months from 01/01/2027", source_document: null, source_quote: null, confidence: 80 }] };
    check("a differently worded date from the model is not duplicated", addMissingParsedFacts(worded, intakeA).extraction.key_facts.filter((f) => /effective date|inception|policy period/i.test(f.label)).length === 1);
    check("nothing is added when the model returned everything", addMissingParsedFacts(parsed, intakeA).added.length === 0);
  }

  console.log(failures === 0 ? "\nEvery sample shows what its card says." : `\n${failures} check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
