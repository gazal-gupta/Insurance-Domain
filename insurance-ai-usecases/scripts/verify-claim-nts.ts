// Offline verification of the Notification-to-Settlement flow.
//
// Runs the shipped sample claim pack through every deterministic step — no
// model, no database, and a stubbed sanctions register so the result does not
// depend on how old the downloaded UK Sanctions List happens to be — and asserts the
// figures and findings the demonstration is built around. Then it drives the
// human-in-the-loop gates and asserts what each one refuses.
//
// It then exercises the case store, document arrival, email intake, the policy
// wording lookup, instruction packs, the market split, early warning and the
// portfolio view — all against a temporary store directory.
//
//   npm run verify:claim-nts

import os from "os";
import path from "path";
import { promises as fsp } from "fs";

import { runNtsPipeline } from "@/lib/claim-workbench/nts/pipeline";
import { loadNtsConfig, loadSampleClaimFiles } from "@/lib/claim-workbench/nts/sample-pack";
import { applyAction, CaseAction, CaseFile, GateRefused, openCase } from "@/lib/claim-workbench/nts/workflow";
import { ClaimState, StateMachineError } from "@/lib/claim-workbench/nts/state";
import { verifyQuote, unsupportedFigures } from "@/lib/claim-workbench/nts/assessment";
import { ingestClaimPack } from "@/lib/claim-workbench/nts/intake";
import { SanctionsList, SanctionsListStale } from "@/lib/bordereaux-workbench/screening/uksl";

let passed = 0;
let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) passed++;
  else failed++;
  console.log(`${ok ? "  ok  " : "  FAIL"} ${name}${!ok && detail ? ` — ${detail}` : ""}`);
}
function eq<T>(name: string, actual: T, expected: T) {
  check(name, actual === expected, `expected ${String(expected)}, got ${String(actual)}`);
}

/** A register with one target, so both a clean screen and a hit can be exercised. */
const stubRegister = (): SanctionsList => {
  const target = { uniqueId: "TEST-1", ofsiGroupId: "", nameType: "Primary name", name: "Blocked Trading Co", regime: "Test regime", country: "" };
  return {
    publishedIso: "2027-01-01",
    fetchedIso: "2027-01-01T00:00:00.000Z",
    sourceUrl: "test",
    ageDays: 1,
    targets: [target],
    byNormalisedName: new Map([["blocked trading co", [target]]]),
  };
};

async function main() {
  // The store reads its directory when first imported, so it is pointed at a
  // temporary folder before any module that uses it is loaded.
  const storeDir = await fsp.mkdtemp(path.join(os.tmpdir(), "nts-verify-"));
  process.env.NTS_STORE_DIR = storeDir;

  const config = await loadNtsConfig();
  const run = (includeLateArrival: boolean, loadRegister: () => SanctionsList = stubRegister) =>
    loadSampleClaimFiles("CLM-2027-0001", { includeLateArrival }).then((files) =>
      runNtsPipeline({ files, claimRef: "CLM-2027-0001", useModel: false, isSamplePack: true, asOf: "2027-03-17", loadRegister })
    );

  console.log("\nSample pack, as first notified (certificate still to follow)");
  const { dossier, settlement } = await run(false);
  const d = dossier;

  eq("state ends at ADJUSTER_REVIEW", d.state, "ADJUSTER_REVIEW");
  eq("dossier says it is deterministic only", d.completeness, "deterministic_only");
  eq("4 documents classified", d.documents.length, 4);
  check("no document unclassified", d.documents.every((x) => x.kind !== "unknown"));
  eq("facts read from labelled fields", d.facts.source, "document_fields");
  eq("date of loss", d.facts.date_of_loss, "2027-03-09");
  eq("date notified", d.facts.date_notified, "2027-03-11");
  eq("location id", d.facts.location_ref, "LOC001");

  console.log("\nValidation");
  const v = (id: string) => d.validation.findings.find((f) => f.rule_id === id)?.status;
  eq("VC001 documents present", v("VC001"), "pass");
  eq("VC002 policy number consistent", v("VC002"), "pass");
  eq("VC004 date of loss consistent", v("VC004"), "pass");
  eq("VC005 location consistent", v("VC005"), "pass");
  eq("VC006 estimate does not reconcile", v("VC006"), "fail");
  eq("VC007 duplicate line found", v("VC007"), "fail");
  eq("VC008 unallocated line found", v("VC008"), "fail");
  eq("VC009 notified figure in line", v("VC009"), "pass");
  eq("verdict", d.validation.verdict, "Needs human review");

  console.log("\nCoverage, against the underwriting file");
  const cv = (id: string) => d.coverage.checks.find((c) => c.id === id)?.status;
  for (const id of ["CV-1", "CV-2", "CV-3", "CV-4", "CV-5"]) eq(`${id} passes`, cv(id), "PASS");
  eq("loss matched to underwriting schedule row LOC001", d.coverage.location?.ref, "LOC001");
  eq("contents declared value read from the SOV", d.coverage.location?.contentsValue, 37_800_000);
  const pc1 = d.coverage.conditions.find((c) => c.conditionId === "PC-1");
  const pc2 = d.coverage.conditions.find((c) => c.conditionId === "PC-2");
  eq("PC-1 potential breach", pc1?.status, "Potential breach");
  check("PC-1 carries the s.11 connection indicator", /s\.11 indicator/.test(pc1?.detail ?? "") && /appears connected/.test(pc1?.detail ?? ""));
  check("PC-1 cites MC-4 with its wording", pc1?.uwRules.some((r) => r.id === "MC-4" && /Electrical system/.test(r.text)) === true);
  eq("PC-2 not evidenced without the certificate", pc2?.status, "Not evidenced");
  eq("coverage position", d.coverage.position, "Coverage query — adjuster decision required");

  console.log("\nQuantum");
  const q = d.quantum;
  const sec = (k: string) => q.sections.find((s) => s.key === k);
  eq("total claimed (lines summed)", q.totalClaimed, 16_050_000);
  eq("duplicates held out", q.totalDuplicates, 2_900_000);
  eq("unallocated held out", q.totalUnallocated, 185_000);
  eq("buildings adjusted", sec("buildings")?.adjusted, 3_765_000);
  eq("contents net of duplicate", sec("contents")?.claimedNetOfDuplicates, 4_830_000);
  eq("contents after average", sec("contents")?.adjusted, 3_969_000);
  eq("business interruption adjusted", sec("business_interruption")?.adjusted, 4_050_000);
  eq("debris removal adjusted", sec("debris_removal")?.adjusted, 320_000);
  eq("gross adjusted", q.grossAdjusted, 12_104_000);
  eq("recommended reserve", q.recommendedReserve, 11_604_000);
  eq("ceiling reserve", q.ceilingReserve, 15_550_000);
  eq("adjuster reserve read", q.adjusterReserve?.value, 12_000_000);

  console.log("\nUnderwriting trigger points");
  const ut = (id: string) => d.triggers.triggers.find((t) => t.id === id);
  eq("UT-1 location on schedule", ut("UT-1")?.status, "CLEAR");
  eq("UT-2 outstanding recommendation", ut("UT-2")?.status, "TRIGGERED");
  check("UT-2 has evidence from both files", (ut("UT-2")?.claimEvidence.length ?? 0) > 0 && (ut("UT-2")?.underwritingEvidence.length ?? 0) > 0);
  eq("UT-3 protection operated", ut("UT-3")?.status, "CLEAR");
  eq("UT-4 under-declared values", ut("UT-4")?.status, "TRIGGERED");
  eq("UT-5 repeat loss", ut("UT-5")?.status, "TRIGGERED");
  check("UT-5 names the 2024 fire", /CLM003/.test(ut("UT-5")?.detail ?? ""));
  eq("UT-6 representation", ut("UT-6")?.status, "TRIGGERED");
  eq("four trigger points fired", d.triggers.triggeredCount, 4);
  eq("underwriting feedback items", d.triggers.underwritingFeedback.length, 4);

  console.log("\nControls, triage, recommendation");
  const ct = (id: string) => d.controls.checks.find((c) => c.id === id);
  eq("CT-1 sanctions clean on the stub register", ct("CT-1")?.status, "PASS");
  eq("CT-2 authority needs review", ct("CT-2")?.status, "REVIEW");
  eq("approval level", d.controls.approvalLevel, "Large Loss Committee");
  eq("CT-3 reinsurance notification", ct("CT-3")?.status, "REVIEW");
  eq("CT-4 not an early loss", ct("CT-4")?.status, "PASS");
  check("CT-5 states the coverage-position date", /1 April 2027/.test(ct("CT-5")?.detail ?? ""), ct("CT-5")?.detail);
  eq("triage band", d.triage.band, "RED");
  eq("recommendation", d.executiveSummary.recommendation.status, "COVERAGE_QUERY");
  check("settlement package lists blockers", settlement.blockers.length > 0);
  check("information request drafted", (d.missingInformation.requestDraft ?? "").includes("fire alarm inspection certificate"));
  check("information request carries no reserve", !/11,604,000|15,550,000|reserve of/i.test(d.missingInformation.requestDraft ?? ""));
  check("baseline labelled as an assumption", d.cycleTime.baseline.isAssumption);

  console.log("\nFraud indicators, market and benchmark");
  const fi = (id: string) => d.fraud.indicators.find((i) => i.id === id)?.status;
  eq("FI-1 duplicate line present", fi("FI-1"), "PRESENT");
  eq("FI-2 not an early loss", fi("FI-2"), "ABSENT");
  eq("FI-3 earlier fire still open", fi("FI-3"), "PRESENT");
  eq("FI-4 loss just after the PC-1 deadline", fi("FI-4"), "PRESENT");
  eq("FI-5 pressure for payment", fi("FI-5"), "PRESENT");
  eq("FI-6 under-declared values", fi("FI-6"), "PRESENT");
  eq("FI-7 documents agree", fi("FI-7"), "ABSENT");
  eq("FI-8 independent record exists", fi("FI-8"), "ABSENT");
  eq("fraud score", d.fraud.score, 55);
  check("SIU decision required", d.fraud.referralRecommended);
  eq("our 40% of the reserve", d.market.ourShare?.recommendedReserve, 4_641_600);
  eq("two follower agreements required", d.market.agreementsRequired.length, 2);
  eq("reinsurance recoverable", d.market.reinsurance?.recoverable, 3_641_600);
  eq("net retained", d.market.reinsurance?.netRetained, 1_000_000);
  check("loss advice drafted, not sent", /Nothing has been sent/.test(d.market.reinsurance?.notificationDraft ?? ""));
  eq("bordereau row carries the UMR", d.market.bordereauRow.find((c) => c.column === "UMR")?.value, "B0000SAMPLE2026001");
  eq("one comparable fire loss on the loss run", d.benchmark.comparables.length, 1);
  eq("comparable is at the same location", d.benchmark.comparables[0]?.sameLocation, true);

  console.log("\nSecond sample: storm at another location");
  const storm = (await loadSampleClaimFiles("CLM-2027-0002").then((files) => runNtsPipeline({ files, claimRef: "CLM-2027-0002", useModel: false, isSamplePack: true, asOf: "2027-09-08", loadRegister: stubRegister }))).dossier;
  eq("matched to LOC002", storm.coverage.location?.ref, "LOC002");
  eq("PC-1 does not apply to another location", storm.coverage.conditions.find((c) => c.conditionId === "PC-1")?.status, "Not applicable");
  eq("PC-2 evidenced by the certificate in the pack", storm.coverage.conditions.find((c) => c.conditionId === "PC-2")?.status, "Evidenced");
  eq("estimate reconciles", storm.validation.findings.find((f) => f.rule_id === "VC006")?.status, "pass");
  eq("validation complete", storm.validation.verdict, "Complete");
  eq("storm reserve", storm.quantum.recommendedReserve, 2_300_000);
  eq("no coverage query", storm.coverage.position, "Cover confirmed on the documents");
  eq("repeat storm loss fires UT-5", storm.triggers.triggers.find((t) => t.id === "UT-5")?.status, "TRIGGERED");
  eq("routes to a person, not to settlement", storm.executiveSummary.recommendation.status, "REFERRED");
  check("no information request is drafted for a complete pack", storm.missingInformation.requestDraft === null);

  console.log("\nSanctions honesty");
  const stale = await run(false, () => {
    throw new SanctionsListStale("UK Sanctions List is 200 days old.");
  });
  eq("a stale register gives NOT_RUN, never PASS", stale.dossier.controls.checks.find((c) => c.id === "CT-1")?.status, "NOT_RUN");
  check("controls flagged incomplete", stale.dossier.controls.incomplete);

  console.log("\nLate arrival: the certificate is received");
  const late = (await run(true)).dossier;
  eq("5 documents", late.documents.length, 5);
  eq("certificate classified by content", late.documents.find((x) => x.fileName.startsWith("05_"))?.kind, "condition_evidence");
  eq("PC-2 now evidenced", late.coverage.conditions.find((c) => c.conditionId === "PC-2")?.status, "Evidenced");
  eq("PC-1 unchanged", late.coverage.conditions.find((c) => c.conditionId === "PC-1")?.status, "Potential breach");
  eq("reserve unchanged", late.quantum.recommendedReserve, 11_604_000);

  console.log("\nOver-broad matching");
  const files = await loadSampleClaimFiles("CLM-2027-0001");
  const pack = await ingestClaimPack(files, config);
  check("a real quotation is verified", verifyQuote(pack, "02_Loss_Adjuster_Preliminary_Report.txt", "The switch room itself is not sprinkler protected.")?.citation === "verified");
  check("a quotation in the wrong document is marked", verifyQuote(pack, "01_FNOL_Notification.txt", "The switch room itself is not sprinkler protected.")?.citation === "found_elsewhere");
  check("an invented quotation is refused", verifyQuote(pack, "02_Loss_Adjuster_Preliminary_Report.txt", "The insured admitted the switchgear was known to be dangerous.") === null);
  check("a three-word quotation is refused", verifyQuote(pack, "02_Loss_Adjuster_Preliminary_Report.txt", "the fire was") === null);
  check("an invented figure is caught", unsupportedFigures("Reserve of USD 9,750,000 recommended.", new Set([11_604_000])).length === 1);

  console.log("\nState machine");
  let threw = false;
  try {
    new ClaimState().transition("SETTLEMENT_READY", "skip everything");
  } catch (err) {
    threw = err instanceof StateMachineError;
  }
  check("NOTIFIED cannot jump to SETTLEMENT_READY", threw);
  const sm = ClaimState.fromHistory(d.stateHistory);
  threw = false;
  try {
    sm.transition("REPUDIATED", "the system decides", "system");
  } catch (err) {
    threw = err instanceof StateMachineError;
  }
  check("the system cannot repudiate", threw);

  console.log("\nHuman-in-the-loop gates");
  const handler = { name: "Asha Rao", role: "Claims handler" };
  const senior = { name: "Tom Okafor", role: "Senior adjuster" };
  const head = { name: "Maria Lindqvist", role: "Head of Property Claims" };
  const committee = { name: "Large Loss Committee (chair: D. Whitfield)", role: "Large Loss Committee" };
  const act = (c: CaseFile, a: CaseAction) => applyAction(c, d, config, a, { loadRegister: stubRegister, now: "2027-03-18T10:00:00.000Z" });
  const refused = (name: string, c: CaseFile, a: CaseAction, expect: RegExp) => {
    try {
      act(c, a);
      check(name, false, "the action was accepted");
    } catch (err) {
      check(name, err instanceof GateRefused && expect.test(err.message), err instanceof Error ? err.message : String(err));
    }
  };

  let c = openCase(d);
  refused("payment refused before any coverage decision", c, { type: "request_payment", actor: senior, kind: "interim", amount: 1_000_000, payee: "ABC Manufacturing Ltd" }, /confirmed cover/);
  refused("confirming cover against the recommendation needs a reason", c, { type: "decide_coverage", actor: senior, decision: "confirm_cover" }, /departs from it/);
  refused("a handler cannot propose repudiation", c, { type: "decide_coverage", actor: handler, decision: "propose_repudiation", reason: "PC-1 was not complied with at the date of loss." }, /Senior adjuster or above/);

  // Path A: rights reserved, then cover confirmed with reasons, reserve, payments, recovery, closure.
  c = act(c, { type: "decide_coverage", actor: senior, decision: "reserve_rights", reason: "PC-1 not complied with; s.11 causation under investigation with counsel." });
  eq("rights reserved → REFERRED", c.state, "REFERRED");
  check("following the recommendation is not an override", c.coverage.override === false);
  c = act(c, { type: "decide_coverage", actor: head, decision: "confirm_cover", reason: "Counsel advises the insurer cannot rely on PC-1; purchase order placed before the due date." });
  check("confirming cover is recorded as an override", c.coverage.override === true);
  refused("payment refused before the reserve is approved", c, { type: "request_payment", actor: senior, kind: "interim", amount: 1_000_000, payee: "ABC Manufacturing Ltd" }, /reserve has been approved/);

  refused("a different reserve needs a reason", c, { type: "propose_reserve", actor: senior, amount: 12_000_000 }, /departs from it/);
  c = act(c, { type: "propose_reserve", actor: senior, amount: 11_604_000 });
  eq("reserve needs the committee", c.reserve.requiredLevel, "Large Loss Committee");
  refused("the proposer cannot approve the reserve", c, { type: "approve_reserve", actor: senior }, /cannot approve it/);
  refused("insufficient authority cannot approve the reserve", c, { type: "approve_reserve", actor: head }, /above the authority/);
  c = act(c, { type: "approve_reserve", actor: committee });
  eq("cover confirmed + reserve approved → SETTLEMENT_READY", c.state, "SETTLEMENT_READY");

  refused("payment held until an SIU decision is recorded", c, { type: "request_payment", actor: senior, kind: "interim", amount: 1_000_000, payee: "ABC Manufacturing Ltd" }, /SIU decision must be recorded/);
  refused("a handler cannot decide not to refer", c, { type: "decide_siu", actor: handler, decision: "not_referred", reason: "Duplicate line is a keying error; no other concern." }, /Senior adjuster or above/);
  c = act(c, { type: "decide_siu", actor: senior, decision: "not_referred", reason: "Indicators explained: keying error, known prior loss, disclosed values." });
  refused("payment held until followers agree", c, { type: "request_payment", actor: senior, kind: "interim", amount: 1_000_000, payee: "ABC Manufacturing Ltd" }, /has not recorded its agreement/);
  refused("an unknown insurer cannot be recorded as agreeing", c, { type: "record_market_agreement", actor: senior, party: "Somebody Else Ltd", agreed: true, reference: "X" }, /not an insurer whose agreement/);
  c = act(c, { type: "record_market_agreement", actor: senior, party: "Sample Syndicate 9001", agreed: true, reference: "ECF-2027-44817" });
  c = act(c, { type: "record_market_agreement", actor: senior, party: "Sample Follow Insurance plc", agreed: false, reference: "EMAIL-18-03" });
  refused("a follower's disagreement holds the payment", c, { type: "request_payment", actor: senior, kind: "interim", amount: 1_000_000, payee: "ABC Manufacturing Ltd" }, /does not agree/);
  c = act(c, { type: "record_market_agreement", actor: senior, party: "Sample Follow Insurance plc", agreed: true, reference: "EMAIL-19-03" });
  refused("payment held until reinsurers are advised", c, { type: "request_payment", actor: senior, kind: "interim", amount: 1_000_000, payee: "ABC Manufacturing Ltd" }, /Loss advice/);
  c = act(c, { type: "record_reinsurer_notification", actor: senior, reference: "RI-LA-2027-0091" });

  refused("interim above the 50% cap refused", c, { type: "request_payment", actor: senior, kind: "interim", amount: 6_000_000, payee: "ABC Manufacturing Ltd" }, /limited to 50%/);
  refused("a sanctioned payee is refused", c, { type: "request_payment", actor: senior, kind: "interim", amount: 500_000, payee: "Blocked Trading Co" }, /Payment refused/);
  try {
    applyAction(c, d, config, { type: "request_payment", actor: senior, kind: "interim", amount: 500_000, payee: "ABC Manufacturing Ltd" }, {
      loadRegister: () => {
        throw new SanctionsListStale("UK Sanctions List is 200 days old.");
      },
    });
    check("an unscreened payee is refused", false, "the action was accepted");
  } catch (err) {
    check("an unscreened payee is refused", err instanceof GateRefused && /could not be screened/.test(err.message));
  }

  c = act(c, { type: "request_payment", actor: senior, kind: "interim", amount: 3_000_000, payee: "ABC Manufacturing Ltd" });
  refused("the requester cannot approve the payment", c, { type: "approve_payment", actor: senior, paymentId: "PAY-001" }, /cannot approve it/);
  refused("a handler cannot approve 3m", c, { type: "approve_payment", actor: handler, paymentId: "PAY-001" }, /above the authority/);
  c = act(c, { type: "approve_payment", actor: head, paymentId: "PAY-001" });
  eq("approved payment is awaiting release, not paid", c.payments[0].status, "approved_awaiting_release");
  refused("paid needs a bank reference", c, { type: "confirm_paid", actor: senior, paymentId: "PAY-001", reference: " " }, /reference/);
  refused("cannot close with a payment in flight", c, { type: "close", actor: head, reason: "Attempting to close early for the test." }, /cannot be closed/);
  c = act(c, { type: "confirm_paid", actor: senior, paymentId: "PAY-001", reference: "BACS-88231907" });
  eq("payment recorded as paid", c.payments[0].status, "paid");

  refused("payments cannot exceed the approved reserve", c, { type: "request_payment", actor: senior, kind: "final", amount: 9_000_000, payee: "ABC Manufacturing Ltd" }, /above the approved reserve/);
  c = act(c, { type: "request_payment", actor: senior, kind: "final", amount: 8_604_000, payee: "ABC Manufacturing Ltd" });
  c = act(c, { type: "approve_payment", actor: committee, paymentId: "PAY-002" });
  c = act(c, { type: "confirm_paid", actor: senior, paymentId: "PAY-002", reference: "BACS-88240112" });
  refused("cannot close with underwriting feedback unreleased", c, { type: "close", actor: head, reason: "Final payment made and confirmed by finance." }, /feedback has not been released/);
  c = act(c, { type: "release_uw_feedback", actor: senior });
  refused("cannot close without a recovery decision", c, { type: "close", actor: head, reason: "Final payment made and confirmed by finance." }, /recovery decision/);
  c = act(c, { type: "decide_recovery", actor: head, pursue: true, reason: "Thermographic testing five weeks before the loss reported no defects." });
  c = act(c, { type: "close", actor: head, reason: "Final payment made; recovery continues against the contractor." });
  check("claim closed", c.closed != null);
  refused("nothing can be recorded on a closed claim", c, { type: "propose_reserve", actor: senior, amount: 11_604_000 }, /closed/);
  check("every action is on the event log with its actor", c.events.length === 18 && c.events.every((e) => e.actor.name.length > 0), `${c.events.length} events`);
  eq("two overrides recorded", c.events.filter((e) => e.override).length, 2);
  eq("reserve history holds the approved movement", c.reserve.history.filter((h) => h.status === "approved").length, 1);
  check("reserve history records proposer and approver", c.reserve.history[0]?.proposedBy.name === "Tom Okafor" && c.reserve.history[0]?.approvedBy?.name === committee.name);

  // Path B: repudiation needs two people.
  let r = openCase(d);
  r = act(r, { type: "decide_coverage", actor: senior, decision: "propose_repudiation", reason: "PC-1 not complied with and the loss originated in the equipment it concerned." });
  eq("proposal alone does not repudiate", r.state, "REFERRED");
  refused("the proposer cannot approve the repudiation", r, { type: "approve_repudiation", actor: senior }, /cannot approve it/);
  refused("another senior adjuster lacks the authority", r, { type: "approve_repudiation", actor: { name: "Lena Fischer", role: "Senior adjuster" } }, /or above/);
  r = act(r, { type: "approve_repudiation", actor: head });
  eq("two signatures → REPUDIATED", r.state, "REPUDIATED");
  refused("no payment after repudiation", r, { type: "request_payment", actor: senior, kind: "interim", amount: 1, payee: "ABC Manufacturing Ltd" }, /repudiated/);

  // ---------------------------------------------------------------------------
  // Everything below uses the case store, in the temporary directory.
  // ---------------------------------------------------------------------------
  const { createCase, addDocuments, actOnCase, viewOf } = await import("@/lib/claim-workbench/nts/case-service");
  const { caseStore, latest } = await import("@/lib/claim-workbench/nts/store");
  const { receiveEmail, openInboxItem, rejectInboxItem, inboxStore } = await import("@/lib/claim-workbench/nts/inbox");
  const { uwFeedbackStore } = await import("@/lib/claim-workbench/nts/uw-feedback");
  const { answerWordingQuestion } = await import("@/lib/claim-workbench/nts/wording");
  const { buildInstructionPack } = await import("@/lib/claim-workbench/nts/instruction-pack");
  const { loadEventFeed, matchEvents, cityState } = await import("@/lib/claim-workbench/nts/early-warning");
  const { buildPortfolio } = await import("@/lib/claim-workbench/nts/portfolio");
  const { loadUnderwritingFile } = await import("@/lib/claim-workbench/nts/underwriting-file");

  console.log("\nLiving case file");
  const first = await createCase({ files, claimRef: "CLM-2027-0001", source: "sample", isSynthetic: true, useModel: false, asOf: "2027-03-17", loadRegister: stubRegister });
  eq("case stored at version 1", first.versions.length, 1);
  check("case survives a reload from disk", (await caseStore.load("CLM-2027-0001"))?.documents.length === 4);
  const gateOpts = { loadRegister: stubRegister, now: "2027-03-18T10:00:00.000Z" };
  await actOnCase("CLM-2027-0001", { type: "decide_coverage", actor: senior, decision: "reserve_rights", reason: "PC-1 not complied with; s.11 causation under investigation with counsel." }, gateOpts);
  await actOnCase("CLM-2027-0001", { type: "propose_reserve", actor: senior, amount: 11_604_000 }, gateOpts);
  await actOnCase("CLM-2027-0001", { type: "approve_reserve", actor: committee }, gateOpts);

  const lateFiles = (await loadSampleClaimFiles("CLM-2027-0001", { includeLateArrival: true })).filter((f) => f.fileName.startsWith("05_"));
  const second = await addDocuments("CLM-2027-0001", lateFiles, { addedBy: "sample", useModel: false, asOf: "2027-03-20", loadRegister: stubRegister });
  const v2 = latest(second);
  eq("a document arriving cuts version 2", v2.version, 2);
  eq("the diff names the document", v2.diff?.documentsAdded[0], "05_Fire_Protection_Inspection_Certificate.txt");
  check("the diff shows PC-2 moving to evidenced", v2.diff?.changes.some((x) => x.item === "PC-2" && x.before === "Not evidenced" && x.after === "Evidenced") === true);
  check("the diff shows the reserve unchanged", v2.diff?.reserveBefore === v2.diff?.reserveAfter);
  eq("the coverage decision survives the new version", second.caseFile.coverage.decision, "reserve_rights");
  eq("the approved reserve survives the new version", second.caseFile.reserve.approved, 11_604_000);
  eq("the case reads the new version", second.caseFile.dossierVersion, 2);
  check("the update is on the decision log", second.caseFile.events.some((e) => /Dossier updated to version 2/.test(e.action)));
  eq("version 1 can still be read", viewOf(second, 1).dossier.coverage.conditions.find((x) => x.conditionId === "PC-2")?.status, "Not evidenced");

  // A corrected estimate moves the reserve, and the approved figure is flagged rather than changed.
  const corrected = Buffer.from((await fsp.readFile(path.join(process.cwd(), "data/claim-workbench/nts/claims/CLM-2027-0001/03_Loss_Estimate.csv"), "utf8")).replace(/^8,Plant and Machinery,.*\r?\n/m, "").replace(/^12,,/m, "12,Business Interruption,").replace("13150000", "13150000"), "utf8");
  const third = await addDocuments("CLM-2027-0001", [{ fileName: "03_Loss_Estimate.csv", buffer: corrected }], { useModel: false, asOf: "2027-03-22", loadRegister: stubRegister });
  const v3 = latest(third);
  eq("a corrected estimate replaces the old one", third.documents.filter((x) => x.fileName === "03_Loss_Estimate.csv").length, 1);
  eq("no duplicates remain", v3.dossier.quantum.totalDuplicates, 0);
  eq("the reserve now includes the allocated line", v3.dossier.quantum.recommendedReserve, 11_789_000);
  eq("the approved reserve is not silently changed", third.caseFile.reserve.approved, 11_604_000);
  check("the case is flagged for reserve review", /11,789,000/.test(third.caseFile.reserve.reviewNeeded ?? ""));

  console.log("\nUnderwriting feedback loop");
  await actOnCase("CLM-2027-0001", { type: "release_uw_feedback", actor: senior, reason: "For the renewal file." }, gateOpts);
  const released = await uwFeedbackStore.list("SUB-2026-0001");
  eq("feedback written against the underwriting submission", released.length, 1);
  eq("it carries the four findings", released[0]?.findings.length, 4);
  check("each finding carries the underwriting rule wording", released[0]?.findings.every((f) => f.rules.length > 0 && f.rules[0].text.length > 10) === true);
  check("the loss is recorded for the loss run", released[0]?.lossRecord.dateOfLoss === "2027-03-09");

  console.log("\nEmail intake");
  const stormFiles = await loadSampleClaimFiles("CLM-2027-0002");
  const stormFnol = stormFiles[0].buffer.toString("utf8");
  const email = {
    provider: "test",
    fromEmail: "jane.miller@samplebroker.com",
    fromName: "Jane Miller",
    toEmail: "property.claims@samplespecialty.co.uk",
    subject: "New Claim Notification - ABC Manufacturing Ltd - POL-2026-0001 - Storm damage at New Orleans",
    messageId: "<verify-1@test.invalid>",
    date: "31 August 2027",
    bodyText: stormFnol.split(/\r?\n\r?\n/).slice(1).join("\n\n"),
    attachments: stormFiles.slice(1).map((f) => ({ name: f.fileName, type: "", buffer: f.buffer })),
  };
  const received = await receiveEmail(email, { isSynthetic: true, loadRegister: stubRegister });
  eq("policy found in the subject line", received.item.detected.policyFoundIn, "the subject line");
  check("policy is on file", received.item.detected.policyOnFile);
  eq("pre-run gives a recommendation before anyone opens it", received.item.prerun?.recommendation, "REFERRED");
  eq("pre-run reserve", received.item.prerun?.recommendedReserve, 2_300_000);
  eq("the email body is read as the notification", received.item.prerun?.documents.find((x) => x.fileName === "00_Notification_Email.txt")?.kind, "fnol");
  eq("acknowledgement due two working days on", received.item.acknowledgement.dueBy, "2027-09-02");
  check("no case exists until a person opens it", (await caseStore.list()).length === 1);
  check("a redelivery is ignored", (await receiveEmail(email, { isSynthetic: true, loadRegister: stubRegister })).duplicate);
  const opened = await openInboxItem(received.item.id, { useModel: false, loadRegister: stubRegister });
  eq("opening it creates a case from the email", opened.record.source, "email");
  check("the case has a generated reference", /^CLM-2027-\d{4}$/.test(opened.record.claimRef));
  const unknown = await receiveEmail({ ...email, messageId: "<verify-2@test.invalid>", subject: "Loss at our premises", bodyText: "We have had a fire. Please call.", attachments: [] }, { loadRegister: stubRegister });
  check("an email with no policy reference is queued, not guessed", unknown.item.prerun === null && /No policy reference/.test(unknown.item.prerunError ?? ""));
  let openFailed = false;
  try {
    await openInboxItem(unknown.item.id, { useModel: false });
  } catch {
    openFailed = true;
  }
  check("it cannot be opened as a claim until the policy is known", openFailed);
  eq("it can be rejected with a reason", (await rejectInboxItem(unknown.item.id, "Not a notification under any policy of ours.")).status, "rejected");
  eq("inbox lists every email", (await inboxStore.list()).length, 2);

  console.log("\nPolicy wording");
  const uwFile = await loadUnderwritingFile("POL-2026-0001");
  const avg = await answerWordingQuestion(uwFile.policy, "How does average apply to contents if the sum insured is below the value at risk?", { useModel: false });
  eq("the average clause is the top hit", avg.clauses[0]?.number, "5.3");
  const s11 = await answerWordingQuestion(uwFile.policy, "What does clause 7.4 say about PC-1?", { useModel: false });
  eq("a clause asked for by number is returned first", s11.clauses[0]?.number, "7.4");
  eq("without a model the clauses are returned and no answer is invented", s11.answer, null);
  eq("an unrelated question finds nothing", (await answerWordingQuestion(uwFile.policy, "Zebra quokka marmalade?", { useModel: false })).clauses.length, 0);

  console.log("\nInstruction packs");
  const engineer = buildInstructionPack(d, "forensic_engineer");
  check("the engineer is not given the reserve", !/11,604,000|15,550,000/.test(engineer.markdown));
  check("the engineer is not given the coverage analysis", !/PC-1|section 11|fair presentation/i.test(engineer.markdown.split("## Deliberately not included")[0]));
  check("the engineer's pack says what was withheld", engineer.excluded.length === 3);
  const counsel = buildInstructionPack(d, "coverage_counsel");
  check("counsel is asked the s.11 question", /section 11 of the Insurance Act 2015/.test(counsel.markdown));
  check("counsel is asked about fair presentation", /Schedule 1/.test(counsel.markdown));
  check("counsel's pack is marked privileged", /PRIVILEGED/.test(counsel.markdown));
  check("the adjuster is asked about the duplicate", /appears to repeat row/.test(buildInstructionPack(d, "loss_adjuster").markdown));

  console.log("\nEarly warning");
  eq("city and state read from a schedule address", cityState("200 Industrial Rd, New Orleans, LA, USA")?.city, "new orleans");
  eq("an address without a street is not guessed", cityState("TX, USA"), null);
  const feed = await loadEventFeed();
  check("the feed is labelled simulated", feed.simulated);
  const allCases = await caseStore.list();
  const { exposures, unmatched } = matchEvents(feed.events, uwFile, allCases, config.causePerils);
  const delta = exposures.find((e) => e.event.id === "EVT-2027-014");
  eq("the hurricane exposes five locations", delta?.exposed.length, 5);
  eq("their insured value", delta?.totalTiv, 117_500_000);
  eq("one already has a claim", delta?.notifiedCount, 1);
  eq("the claim is the one opened from the email", delta?.exposed.find((e) => e.ref === "LOC002")?.claimRef, opened.record.claimRef);
  check("an event with no insured location is not reported", !exposures.some((e) => e.event.id === "EVT-2027-025"));
  eq("the address-less schedule row is listed as unmatched", unmatched.length, 1);

  console.log("\nPortfolio");
  const portfolio = buildPortfolio(allCases, config);
  eq("two open cases", portfolio.counts.open, 2);
  eq("approved reserve", portfolio.totals.approvedReserve, 11_604_000);
  eq("leakage found: average", portfolio.leakage.average, 861_000);
  check("ageing date is explained when cases are dated ahead", portfolio.asOfNote !== null);
  check("each row says who it is waiting on", portfolio.rows.every((r) => r.waitingOn.length > 0));

  await fsp.rm(storeDir, { recursive: true, force: true });

  console.log(`\n${passed} passed, ${failed} failed\n`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
