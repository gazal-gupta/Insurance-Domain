/**
 * Verifies the Submission-to-Quote deterministic layers against the real
 * sample pack.
 *
 *   npm run verify:uw-stq
 *
 * No model is called. Validation, exposure, loss, triage, the state machine and
 * the KPI arithmetic are all code, which is the whole reason they can be tested
 * this way — and the reason they were written as code in the first place.
 *
 * Each seeded defect in the pack has an assertion here. A validation engine
 * that finds nothing scores identically to one that works unless the fixture
 * contains known faults and the test insists they are found.
 */

import "./fixed-today";
import fs from "node:fs";
import path from "node:path";
import { ingestSubmission } from "@/lib/underwriting-workbench/intake";
import { isSpreadsheet } from "@/lib/underwriting-workbench/intake/sheet";
import { readDeclaredTotals } from "@/lib/underwriting-workbench/stq/declared-totals";
import { runValidation, parseAmount } from "@/lib/underwriting-workbench/stq/validation";
import { runTriage } from "@/lib/underwriting-workbench/stq/triage";
import { runExposureAnalysis } from "@/lib/underwriting-workbench/stq/exposure";
import { runLossAnalysis } from "@/lib/underwriting-workbench/stq/loss";
import { getStqProfile, STQ_PROFILES } from "@/lib/underwriting-workbench/stq/profiles/registry";
import { SubmissionState, StateMachineError, isAwaitingDecision, isDecided } from "@/lib/underwriting-workbench/stq/state";
import { STQ_STATES, StqState } from "@/lib/underwriting-workbench/stq/types";
import { buildCycleTimeResult } from "@/lib/underwriting-workbench/stq/kpi";
import { getLine } from "@/lib/underwriting-workbench/lines/registry";
import { DeclaredTotals, ExternalRiskData, StqContext } from "@/lib/underwriting-workbench/stq/types";
import { ExtractionOutput } from "@/lib/underwriting-workbench/lines/types";
import { buildDeterministicExtraction } from "@/lib/underwriting-workbench/stq/deterministic-extraction";
import { buildSampleContext } from "@/lib/underwriting-workbench/stq/sample-run";
import { parseSurveyReport } from "@/lib/underwriting-workbench/intake/survey-report";
import { parseFinancials } from "@/lib/underwriting-workbench/intake/financials";
import { runCompliance } from "@/lib/underwriting-workbench/stq/compliance";
import { runReconciliation } from "@/lib/underwriting-workbench/stq/reconciliation";
import { runCope } from "@/lib/underwriting-workbench/stq/cope";
import { runEnrichment } from "@/lib/underwriting-workbench/stq/enrichment";
import { verifyKeyFactSources } from "@/lib/underwriting-workbench/stq/verify-facts";
import { ProcessRecorder, STEP_CATALOGUE, renderProcessMap, stepDefinition } from "@/lib/underwriting-workbench/stq/process-map";
import {
  buildBrokerRequest,
  renderBrokerRequest,
  diffDossiers,
  matchReplyToRequest,
} from "@/lib/underwriting-workbench/stq/broker-loop";
import { buildDossier } from "@/lib/underwriting-workbench/stq/dossier";
import { anchorDimensionScores } from "@/lib/underwriting-workbench/agents/anchored-scores";
import { DEMO_SCENARIOS } from "@/lib/underwriting-workbench/stq/scenarios";
import { runWhatIf, suggestScenarios, WhatIfScenario } from "@/lib/underwriting-workbench/stq/what-if";
import { UK_CAT_REGIONS } from "@/lib/underwriting-workbench/stq/profiles/uk-geography";
import { SAMPLE_PACKS, loadSamplePackFiles } from "@/lib/underwriting-workbench/stq/sample-pack";
import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { buildRunNarrative } from "@/lib/underwriting-workbench/stq/run-narrative";
import {
  normaliseName,
  SanctionsList,
  SanctionsListStale,
  SanctionsListUnavailable,
  SanctionsTarget,
} from "@/lib/bordereaux-workbench/screening/uksl";

const PACK_DIR = path.join("data", "underwriting-workbench", "submissions", "SUB-2026-0001");

let failures = 0;
let checks = 0;

function check(label: string, condition: boolean, detail = ""): void {
  checks++;
  if (condition) {
    console.log(`  PASS  ${label}`);
  } else {
    failures++;
    console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
  }
}

function section(title: string): void {
  console.log(`\n${title}\n${"-".repeat(title.length)}`);
}

/**
 * A fixed extraction standing in for Agent 1. Using a real model call here would
 * make the test's outcome depend on a model's mood; the point of this script is
 * to prove the deterministic layers, so their input is held constant.
 */
const EXTRACTION: ExtractionOutput = {
  applicant_name: "Harrowgate Precision Engineering Ltd",
  industry: "Industrial Manufacturing",
  employee_count: 3450,
  annual_revenue: "USD 610M",
  key_facts: [
    { label: "Requested limit", value: "USD 100,000,000" },
    { label: "Deductible", value: "USD 500,000" },
    { label: "Effective date", value: "2026-12-01" },
    { label: "Quote deadline", value: "2026-10-05" },
    { label: "Broker", value: "Sample Broker" },
    { label: "FY2025 turnover per financial summary", value: "GBP 605M" },
    { label: "Business interruption indemnity period", value: "12 months" },
  ],
  risk_factors_present: ["Central fire monitoring", "Automatic sprinklers at major locations", "Business continuity plan"],
  risk_factors_absent: ["Sprinkler protection at three distribution sites"],
  risk_factors_unknown: ["Status of outstanding engineering recommendations"],
  prior_losses: [
    { date: "2024-02-14", amount_usd: 6_200_000, description: "Fire at Slough works", remediated: null },
  ],
  missing_info: ["Latest engineering survey report", "Confirmation of sprinkler upgrade programme"],
  extraction_confidence: 82,
};

async function buildContext(): Promise<StqContext> {
  // Shared with the evaluation suite so the two cannot disagree about how a
  // pack becomes a context.
  return buildSampleContext({ packRef: "SUB-2026-0001", lineId: "property", extraction: EXTRACTION });
}

async function main(): Promise<void> {
  console.log("Submission-to-Quote — deterministic layer verification");
  console.log(`Pack: ${PACK_DIR}\n`);

  if (!fs.existsSync(PACK_DIR)) {
    console.error(`Sample pack not found. Run: npm run make:stq-pack`);
    process.exit(1);
  }

  const ctx = await buildContext();

  // -------------------------------------------------------------------------
  section("Intake");
  check("Schedule of values parsed", ctx.intake!.schedules.length === 1, `got ${ctx.intake!.schedules.length}`);
  check("Loss run parsed", ctx.intake!.lossRuns.length === 1, `got ${ctx.intake!.lossRuns.length}`);

  const sov = ctx.intake!.schedules[0];
  const lossRun = ctx.intake!.lossRuns[0];
  check("19 location rows read", sov?.summary.locationCount === 19, `got ${sov?.summary.locationCount}`);
  check("6 claim rows read", lossRun?.summary.claimCount === 6, `got ${lossRun?.summary.claimCount}`);
  check(
    "Location TIV sums to 478,300,000",
    sov?.summary.totalTiv === 478_300_000,
    `got ${sov?.summary.totalTiv?.toLocaleString("en-GB")}`
  );

  const declaredTiv = ctx.declaredTotals.flatMap((d) => (d.values.total_tiv ? [d.values.total_tiv.value] : []))[0];
  check("Declared total TIV read from the summary sheet as 485,000,000", declaredTiv === 485_000_000, `got ${declaredTiv}`);

  // -------------------------------------------------------------------------
  section("Validation — every seeded defect must be found");
  const validation = runValidation(ctx);
  const byId = (id: string) => validation.findings.find((f) => f.rule_id === id);

  const v001 = byId("V001");
  check("D1 — V001 catches the schedule/summary mismatch", v001?.status === "fail", `status: ${v001?.status}`);
  check(
    "D1 — V001 names both figures in its detail",
    !!v001 && v001.detail.includes("485,000,000") && v001.detail.includes("478,300,000"),
    v001?.detail
  );
  check("D1 — V001 carries evidence from both documents", (v001?.evidence.length ?? 0) >= 2);

  const v002 = byId("V002");
  check("D2 — V002 catches 20 declared vs 19 supplied locations", v002?.status === "fail", `status: ${v002?.status}`);

  const v003 = byId("V003");
  check("D3 — V003 catches the location with no address", v003?.status === "fail", `status: ${v003?.status}`);
  check("D3 — V003 names LOC014", !!v003 && v003.detail.includes("LOC014"), v003?.detail);

  const v006 = byId("V006");
  check("D4 — V006 catches the 610M / 605M revenue conflict", v006?.status === "fail", `status: ${v006?.status}`);

  const v008 = byId("V008");
  check("D6 — V008 catches the duplicated location row", v008?.status === "fail", `status: ${v008?.status}`);

  const missingSurvey = validation.missingDocuments.find((m) => m.kind === "survey_report");
  check("D5 — the absent engineering report is reported missing", !!missingSurvey);

  check("V004 passes — loss dates are all in period", byId("V004")?.status === "pass", byId("V004")?.detail);
  check("V007 passes — effective date is present and future", byId("V007")?.status === "pass", byId("V007")?.detail);

  check(
    "Verdict reflects a pack that both conflicts and is incomplete",
    validation.verdict === "Needs human review" || validation.verdict === "Conflicting",
    `verdict: ${validation.verdict}`
  );
  check("Data quality score is degraded but not zero", validation.dataQualityScore > 0 && validation.dataQualityScore < 70, `got ${validation.dataQualityScore}`);

  // False-positive control: a rule that fires on everything is worthless.
  check(
    "At least three rules pass — the engine is not simply flagging everything",
    validation.counts.passed >= 3,
    `passed: ${validation.counts.passed}`
  );

  // -------------------------------------------------------------------------
  section("Exposure analysis");
  const exposure = runExposureAnalysis(ctx);
  check("Exposure analysis available", exposure.available);
  check("Total TIV matches the parsed schedule", exposure.totalTiv === 478_300_000, `got ${exposure.totalTiv}`);
  check("19 locations analysed", exposure.locationCount === 19);
  check(
    "Top-five concentration computed and material",
    exposure.topFiveConcentrationPct != null && exposure.topFiveConcentrationPct > 80,
    `got ${exposure.topFiveConcentrationPct}%`
  );
  // The Thames corridor, in a UK book. The concentration is the finding: the
  // largest site carries 28% of the schedule on its own and sits in a region
  // this profile treats as flood-exposed.
  const thames = exposure.byRegion.find((r) => r.region === "Thames Valley");
  check("Thames Valley identified as a region", !!thames, `regions: ${exposure.byRegion.map((r) => r.region).join(", ")}`);
  check("Thames Valley concentration exceeds the 25% referral trigger", (thames?.sharePct ?? 0) > 25, `got ${thames?.sharePct}%`);
  check("Composed addresses carry the town, county and postcode, not just the street", (ctx.intake!.schedules[0].locations[0].address ?? "").includes("Slough"), ctx.intake!.schedules[0].locations[0].address ?? "(none)");
  // The postcode is what the region was read from, so it has to survive into
  // the composed address. Without it the concentration view groups everything
  // as Unknown and says nothing.
  check("Composed addresses carry the postcode the region is read from", /\b[A-Z]{1,2}\d[A-Z\d]?\s\d[A-Z]{2}\b/.test(ctx.intake!.schedules[0].locations[0].address ?? ""), ctx.intake!.schedules[0].locations[0].address ?? "(none)");
  check("Peril view built from the enrichment file", exposure.byPeril.length > 0);
  check("Peril data is flagged simulated", exposure.perilDataIsSimulated);
  check(
    "Every peril insight names its simulated source",
    exposure.insights.filter((i) => i.statement.includes("sits in location(s) rated")).every((i) => i.statement.includes("simulated")),
  );
  check("Facts and concerns are separated", exposure.insights.some((i) => i.kind === "fact") && exposure.insights.some((i) => i.kind === "concern"));
  check("Every exposure insight carries evidence", exposure.insights.every((i) => i.evidence.length > 0));

  // -------------------------------------------------------------------------
  section("Loss analysis");
  const loss = runLossAnalysis(ctx);
  check("Loss analysis available", loss.available);
  check("Total incurred is 7,860,000", loss.totalIncurred === 7_860_000, `got ${loss.totalIncurred}`);
  check("Two open claims identified", loss.openCount === 2, `got ${loss.openCount}`);
  check(
    "D7 — the 2024 fire is identified as the dominant severity driver",
    loss.largestLossSharePct != null && loss.largestLossSharePct > 70,
    `largest loss share: ${loss.largestLossSharePct}%`
  );
  check(
    "D7 — reported as a severity record, not an attritional one",
    loss.insights.some((i) => i.statement.includes("severity record")),
  );
  check("Loss grouped by cause", loss.byCause.length >= 4, `causes: ${loss.byCause.length}`);
  check("Trend computed over the experience period", loss.trend.direction !== "insufficient_history", `direction: ${loss.trend.direction}`);
  check("Every loss insight carries evidence", loss.insights.every((i) => i.evidence.length > 0));

  // -------------------------------------------------------------------------
  section("Triage");
  const weightSum = Object.values(ctx.config.triage.weights).reduce((s, w) => s + w, 0);
  check("Triage weights sum to 1.0", Math.abs(weightSum - 1) < 0.001, `got ${weightSum}`);

  const triage = runTriage(ctx, validation);
  check("Complexity score is in range", triage.complexityScore >= 0 && triage.complexityScore <= 100, `got ${triage.complexityScore}`);
  check(
    "A 478M, 19-location, Gulf-concentrated risk with a severity loss is not GREEN",
    triage.band !== "GREEN",
    `band ${triage.band} at ${triage.complexityScore}`
  );
  check("Six components scored", triage.components.length === 6);
  check("Every component states a rationale", triage.components.every((c) => c.rationale.length > 10));
  check("Drivers name the components moving the band", triage.drivers.length > 0);
  check("Thresholds in force are recorded with the result", triage.bands.green === 20 && triage.bands.amber === 60);

  // -------------------------------------------------------------------------
  section("State machine");
  const sm = new SubmissionState();
  check("Starts at RECEIVED", sm.state === "RECEIVED");
  sm.transition("CLASSIFIED", "documents classified");
  sm.transition("EXTRACTED", "facts extracted");
  check("Legal transitions are accepted", sm.state === "EXTRACTED");
  let rejected = false;
  try {
    sm.transition("QUOTE_READY", "skipping the work");
  } catch (err) {
    rejected = err instanceof StateMachineError;
  }
  check("An illegal jump to QUOTE_READY is rejected", rejected);
  check("Every transition is logged with a reason", sm.history.every((h) => h.reason.length > 0 && !!h.at));
  const restored = SubmissionState.fromHistory(sm.history);
  check("A machine restored from history keeps its state and log", restored.state === "EXTRACTED" && restored.history.length === sm.history.length);

  // The workflow the business asks questions of. Each of these four states was
  // in the blueprint and missing here, and each names a fact no other column
  // carried: what is waiting on a broker, what a human decided, and what was
  // actually sent.
  {
    const reach = (path: [StqState, string][]): SubmissionState => {
      const m = new SubmissionState();
      for (const [to, why] of path) m.transition(to, why, "underwriter");
      return m;
    };

    check("Waiting on the broker is its own state", STQ_STATES.includes("AWAITING_BROKER"));
    check("A decision that agreed and one that overrode are different states",
      STQ_STATES.includes("UW_APPROVED") && STQ_STATES.includes("UW_OVERRIDE"));
    check("Issued is distinct from ready to issue", STQ_STATES.includes("QUOTED") && STQ_STATES.includes("QUOTE_READY"));

    const short = reach([["CLASSIFIED", "x"], ["EXTRACTED", "x"], ["INCOMPLETE", "short a document"]]);
    short.transition("AWAITING_BROKER", "asked the broker");
    check("An incomplete pack can go out to the broker", short.state === "AWAITING_BROKER");
    short.transition("VALIDATED", "the document arrived");
    check("The reply re-enters the pipeline where the document belongs", short.state === "VALIDATED");

    const ready = reach([
      ["CLASSIFIED", "x"], ["EXTRACTED", "x"], ["VALIDATED", "x"], ["TRIAGED", "x"], ["DOSSIER_READY", "x"],
    ]);
    // A quote issued before anybody decided is the control failing, not a
    // shortcut: the state machine is where that is refused.
    let refusedEarlyIssue = false;
    try {
      SubmissionState.fromHistory(ready.history).transition("QUOTED", "sent it anyway");
    } catch (err) {
      refusedEarlyIssue = err instanceof StateMachineError;
    }
    check("A quote cannot be issued from a dossier nobody decided on", refusedEarlyIssue);

    const approved = SubmissionState.fromHistory(ready.history);
    approved.transition("UW_APPROVED", "agreed with the workbench", "underwriter");
    approved.transition("QUOTED", "issued to the broker", "underwriter");
    check("An approved run can be issued", approved.state === "QUOTED");

    const overridden = SubmissionState.fromHistory(ready.history);
    overridden.transition("UW_OVERRIDE", "priced differently", "underwriter");
    check("An overridden run reaches its own state, not the same one as agreement", overridden.state === "UW_OVERRIDE");

    let refusedUnquote = false;
    try {
      SubmissionState.fromHistory(approved.history).transition("UW_REVIEW", "pretend it never went");
    } catch (err) {
      refusedUnquote = err instanceof StateMachineError;
    }
    check("An issued quote cannot go back to being one nobody sent", refusedUnquote);

    // A state nothing can reach is a label, not a state. This walks the
    // transition table from RECEIVED and insists every declared state is on it.
    const reachable = new Set<StqState>(["RECEIVED"]);
    for (let pass = 0; pass < STQ_STATES.length; pass++) {
      for (const from of Array.from(reachable)) {
        const m = new SubmissionState(from === "RECEIVED" ? "RECEIVED" : from, "probe");
        for (const to of STQ_STATES) if (m.canTransition(to)) reachable.add(to);
      }
    }
    const unreachable = STQ_STATES.filter((st) => !reachable.has(st));
    check("Every declared state can be reached", unreachable.length === 0, unreachable.join(", ") || "none");

    // "My queue" on the Decision Centre. Both exclusions matter as much as the
    // inclusion, and the tile they feed used to test for a state called
    // "DECIDED" and a quote status called "issued" — neither of which this
    // workbench has ever produced, so every run counted as open, including
    // the ones already approved, declined and issued.
    check("a dossier nobody has looked at is an open decision", isAwaitingDecision("DOSSIER_READY"));
    check("a decided run is not an open decision",
      !isAwaitingDecision("UW_APPROVED") && !isAwaitingDecision("UW_OVERRIDE") && !isAwaitingDecision("DECLINED"));
    check("an issued quote is not an open decision", !isAwaitingDecision("QUOTED"));
    check("a run waiting on the broker is not in the underwriter's queue", !isAwaitingDecision("AWAITING_BROKER"));
    check("a run with no state at all is not counted as open", !isAwaitingDecision(null));
    check("no state counts as both decided and awaiting a decision",
      STQ_STATES.every((st) => !(isDecided(st) && isAwaitingDecision(st))));
  }

  // -------------------------------------------------------------------------
  section("Cycle-time KPI");
  const kpi = buildCycleTimeResult({
    steps: [
      { step: "intake", label: "Document intake", machineMs: 1200, deterministic: true },
      { step: "extraction", label: "Submission extraction", machineMs: 9000, deterministic: false },
      { step: "validation", label: "Cross-document validation", machineMs: 40, deterministic: true },
    ],
    totalMachineMs: 10240,
    agentCalls: 4,
    humanTouchpoints: 2,
    baseline: ctx.config.baselineMinutes,
  });
  // Derived from the config, not hardcoded: a baseline total written into the
  // test drifts the moment a step is added, and the failure then looks like a
  // regression rather than the config change it is.
  const expectedBaseline = ctx.config.baselineMinutes.reduce((n, b) => n + b.manualMinutes, 0);
  check(
    "Baseline totals the configured manual minutes",
    kpi.baseline.totalManualMinutes === expectedBaseline,
    `got ${kpi.baseline.totalManualMinutes}, config sums to ${expectedBaseline}`
  );
  check(
    "Every measured pipeline step has a baseline step to compare against",
    ["intake", "extraction", "validation", "enrichment", "compliance", "triage", "exposure_analysis", "loss_analysis"].every(
      (step) => ctx.config.baselineMinutes.some((b) => b.step === step)
    ),
    "a measured step with no baseline makes the before/after comparison not like-for-like"
  );
  check("Shipped baseline is flagged as an assumption", kpi.baseline.isAssumption);
  check("The assumption is stated in words, not just a flag", kpi.baseline.sourceNote.includes("assumption"));
  check("Underwriter review time is included in the AI-assisted figure", kpi.aiAssistedMinutes > kpi.totalMachineMs / 60000, `ai-assisted: ${kpi.aiAssistedMinutes} min`);
  check("A reduction is computed", kpi.reductionPct > 0 && kpi.reductionPct < 100, `got ${kpi.reductionPct}%`);

  // -------------------------------------------------------------------------
  section("Line configuration");
  check("Property is wired", STQ_PROFILES.property.isWired);
  check("Cyber is wired", STQ_PROFILES.cyber.isWired);
  for (const id of ["casualty", "lloyds_syndicate", "energy", "specialty"]) {
    check(`${id} is declared as a stub, not silently absent`, STQ_PROFILES[id] != null && !STQ_PROFILES[id].isWired);
  }
  let stubRefused = false;
  try {
    await STQ_PROFILES.casualty.loadConfig();
  } catch {
    stubRefused = true;
  }
  check("A stub line refuses to load a configuration rather than inventing one", stubRefused);

  const cyberConfig = await STQ_PROFILES.cyber.loadConfig();
  const cyberWeightSum = Object.values(cyberConfig.triage.weights).reduce((s, w) => s + w, 0);
  check("Cyber triage weights sum to 1.0", Math.abs(cyberWeightSum - 1) < 0.001, `got ${cyberWeightSum}`);

  // -------------------------------------------------------------------------
  // The no-model path. The workbench has to be runnable by someone who has
  // just cloned it, so the deterministic layers must work from parsed document
  // fields alone — and must not quietly invent the prose facts they cannot read.
  section("Extraction without a model");
  const det = buildDeterministicExtraction(ctx.intake!);
  check("Applicant name read from the parsed form", det.applicant_name === "Harrowgate Precision Engineering Ltd", `got ${det.applicant_name}`);
  check("Key facts built from parsed fields", det.key_facts.length >= 8, `got ${det.key_facts.length}`);
  check("Schedule totals carried through", det.key_facts.some((f) => f.label === "Total insured value"));
  check("Every claim on the loss run carried through", det.prior_losses.length === 6, `got ${det.prior_losses.length}`);
  check(
    "Prose-only facts are reported undetermined, never guessed",
    det.risk_factors_present.length === 0 && det.risk_factors_absent.length === 0 && det.risk_factors_unknown.length > 0
  );
  check(
    "Remediation status is left null rather than assumed",
    det.prior_losses.every((l) => l.remediated === null)
  );
  check("Confidence is stated low", det.extraction_confidence <= 50, `got ${det.extraction_confidence}`);

  // The seeded defects must still be caught on this path — it is the one a
  // first-time user actually sees.
  const detValidation = runValidation({ ...ctx, extraction: det });
  check("D1 still caught without a model", detValidation.findings.find((f) => f.rule_id === "V001")?.status === "fail");
  check("D2 still caught without a model", detValidation.findings.find((f) => f.rule_id === "V002")?.status === "fail");
  check("D3 still caught without a model", detValidation.findings.find((f) => f.rule_id === "V003")?.status === "fail");
  check("D6 still caught without a model", detValidation.findings.find((f) => f.rule_id === "V008")?.status === "fail");
  check("D5 still caught without a model", detValidation.missingDocuments.some((m) => m.kind === "survey_report"));

  const detTriage = runTriage({ ...ctx, extraction: det }, detValidation);
  check("Triage still bands the risk without a model", detTriage.band === "RED" || detTriage.band === "AMBER", `got ${detTriage.band}`);

  // A dossier that reached no appetite position must say so, loudly. One that
  // merely looked unremarkable is a completely different thing.
  const partialSm = new SubmissionState();
  partialSm.transition("CLASSIFIED", "x");
  partialSm.transition("EXTRACTED", "x");
  partialSm.transition("VALIDATED", "x");
  partialSm.transition("TRIAGED", "x");
  check(
    "TRIAGED → DOSSIER_READY is a legal partial-dossier path",
    partialSm.canTransition("DOSSIER_READY")
  );

  // -------------------------------------------------------------------------
  // Survey reports and financial statements. These carry the facts the property
  // appetite rules actually test, so parsing them is what lets those rules be
  // applied to read facts rather than to a model's reading of prose.
  section("Survey report parsing");

  const withSurvey = await buildSampleContext({
    packRef: "SUB-2026-0001",
    lineId: "property",
    extraction: EXTRACTION,
    includeLateArrival: true,
  });
  const survey = withSurvey.intake!.surveyReports[0];
  check("The engineering report is parsed, not just read as text", !!survey);
  check("Inspection date read", survey?.inspectionDate === "2026-08-14", `got ${survey?.inspectionDate}`);
  check("Age in months computed for the currency check", survey?.ageMonths != null);
  check("Tied to the schedule location it covers", survey?.propertyRef === "LOC001", `got ${survey?.propertyRef}`);
  check("Surveyor recorded", (survey?.surveyor ?? "").length > 0);
  check("Year built read from the construction line", survey?.yearBuilt === 1998, `got ${survey?.yearBuilt}`);
  check("Overall grade read", survey?.overallGrade === "Moderate", `got ${survey?.overallGrade}`);

  check("Sprinklers read as present", survey?.protection.sprinklered === true);
  check("Fire alarm read as present", survey?.protection.fireAlarm === true);
  check("Central monitoring read as present", survey?.protection.centrallyMonitored === true);
  check("Brigade response time read", survey?.protection.fireBrigadeResponseMinutes === 7, `got ${survey?.protection.fireBrigadeResponseMinutes}`);
  check(
    "A control the report never mentions stays null, not false",
    survey?.protection.securitySystem === null,
    "silence is not absence — treating it as absence fires a control rule on a question nobody asked"
  );
  check("Protection facts cite the lines they came from", (survey?.protection.sourceLines.length ?? 0) > 0);

  check("Three recommendations parsed", survey?.recommendations.length === 3, `got ${survey?.recommendations.length}`);
  check(
    "A horizontal rule is not read as a recommendation",
    !survey?.recommendations.some((r) => /SYNTHETIC/.test(r.text)),
    survey?.recommendations.map((r) => r.text.slice(0, 30)).join(" | ")
  );
  const outstandingRecs = survey?.recommendations.filter((r) => r.status === "outstanding") ?? [];
  check("Two outstanding recommendations identified", outstandingRecs.length === 2, `got ${outstandingRecs.length}`);
  check("The completed one is not counted as outstanding", !!survey?.recommendations.some((r) => r.status === "completed"));
  check("High priority read from the continuation line", outstandingRecs.some((r) => r.priority === "high"));
  check("The date it was originally raised is kept", outstandingRecs.some((r) => !!r.raisedOn));
  check("Every recommendation keeps the surveyor's own wording", (survey?.recommendations ?? []).every((r) => r.sourceLine.length > 0));

  // Negation must flip a control, or a report saying "no sprinklers" reads as
  // a site that has them.
  const negated = parseSurveyReport(
    "Protection:\n- No automatic sprinklers installed\n- Fire alarm system is not present\n",
    "neg.txt"
  );
  check("A negated control is read as absent, not present", negated.protection.sprinklered === false, `got ${negated.protection.sprinklered}`);
  check("And so is a second phrasing of negation", negated.protection.fireAlarm === false, `got ${negated.protection.fireAlarm}`);

  section("Financial statement parsing");
  const fin = withSurvey.intake!.financials[0];
  check("The financial summary is parsed", !!fin);
  check("Revenue read", fin?.revenue?.value === 605_000_000, `got ${fin?.revenue?.value}`);
  check("Turnover keeps the string as written", fin?.revenue?.raw === "GBP 605M", `got ${fin?.revenue?.raw}`);
  check("EBITDA read", fin?.ebitda?.value === 84_000_000, `got ${fin?.ebitda?.value}`);
  check("Total assets read", fin?.totalAssets?.value === 740_000_000);
  check("Net debt is not mistaken for revenue", fin?.netDebt?.value === 210_000_000, `got ${fin?.netDebt?.value}`);
  check("Period label read", fin?.periodLabel === "FY2025", `got ${fin?.periodLabel}`);
  check("Revenue growth read", fin?.revenueGrowthPct === 12, `got ${fin?.revenueGrowthPct}`);

  const noRevenue = parseFinancials("Total Assets: USD 10M\n", "x.txt");
  check("A statement with no revenue says so rather than guessing", noRevenue.revenue === null && noRevenue.warnings.length > 0);

  section("Rules that use them");
  const surveyValidation = runValidation(withSurvey);
  const v009 = surveyValidation.findings.find((f) => f.rule_id === "V009");
  check("V009 passes — the survey is current", v009?.status === "pass", v009?.detail);
  const v010 = surveyValidation.findings.find((f) => f.rule_id === "V010");
  check("V010 catches the outstanding recommendations", v010?.status === "fail", `status ${v010?.status}`);
  check("V010 names it as a referral trigger", /referral trigger/i.test(v010?.detail ?? ""));
  check("V010 quotes the surveyor rather than paraphrasing", (v010?.evidence ?? []).some((e) => /electrical|switchgear/i.test(e.value)));
  const v011 = surveyValidation.findings.find((f) => f.rule_id === "V011");
  check("V011 catches application 610M vs financials 605M", v011?.status === "fail", `status ${v011?.status}`);
  check("V011 shows both figures", /610,000,000/.test(v011?.detail ?? "") && /605,000,000/.test(v011?.detail ?? ""), v011?.detail);

  // Without the survey the rules must stay silent rather than firing on absence.
  check("V009 does not fire when no survey was supplied", validation.findings.find((f) => f.rule_id === "V009") === undefined);
  check("V010 does not fire when no survey was supplied", validation.findings.find((f) => f.rule_id === "V010") === undefined);

  // -------------------------------------------------------------------------
  // Compliance. The section of the dossier that invites the most trust, so the
  // checks here are mostly about what it refuses to claim.
  section("Compliance");

  // A register built in memory: the real UK Sanctions List is ~17MB and deliberately
  // not committed, so matching would otherwise only be exercised where that
  // file happens to exist. This tests the integration, not the register.
  function fakeRegister(names: string[]): SanctionsList {
    const targets: SanctionsTarget[] = names.map((name, i) => ({
      uniqueId: String(1000 + i),
      ofsiGroupId: "",
      nameType: "Primary name",
      name,
      regime: "Test Regime",
      country: "Testland",
    }));
    const byNormalisedName = new Map<string, SanctionsTarget[]>();
    for (const t of targets) {
      const key = normaliseName(t.name);
      byNormalisedName.set(key, [...(byNormalisedName.get(key) ?? []), t]);
    }
    return { publishedIso: "2026-09-01", fetchedIso: "2026-09-01T00:00:00.000Z", sourceUrl: "test", ageDays: 14, targets, byNormalisedName };
  }

  const cleanRun = runCompliance(ctx, {
    totalTiv: 478_300_000,
    loadRegister: () => fakeRegister(["Some Sanctioned Entity"]),
  });
  const sanctions = cleanRun.checks.find((c) => c.id === "C001");
  check("C001 passes when the insured is not on the register", sanctions?.status === "PASS", `got ${sanctions?.status}`);
  check("A sanctions PASS states the list's publication date", (sanctions?.sourceAsAt ?? "").length > 0);
  check(
    "A sanctions PASS carries its limitations, not just a tick",
    (sanctions?.limitations.length ?? 0) >= 2 && sanctions!.limitations.some((l) => /not a cleared name/i.test(l))
  );

  const hitRun = runCompliance(ctx, { loadRegister: () => fakeRegister(["Harrowgate Precision Engineering Ltd"]) });
  const hit = hitRun.checks.find((c) => c.id === "C001");
  check("C001 fails when the insured matches the register", hit?.status === "FAIL", `got ${hit?.status}`);
  check("A sanctions hit cites the register entry", (hit?.evidence.length ?? 0) > 0);
  check("A sanctions hit makes the whole result FAIL", hitRun.overall === "FAIL", `got ${hitRun.overall}`);

  // The critical one: an absent register must never read as clear.
  //
  // The unavailable register is injected rather than produced by not supplying
  // one. Relying on the file's absence passed locally and failed in CI, which
  // fetches the real list first — the code was right and the test was env-dependent.
  const unscreened = runCompliance(ctx, {
    totalTiv: 478_300_000,
    loadRegister: () => {
      throw new SanctionsListUnavailable("UK Sanctions List not found (injected for this test).");
    },
  });
  const notRun = unscreened.checks.find((c) => c.id === "C001");
  check("C001 reports NOT_RUN when the register is absent", notRun?.status === "NOT_RUN", `got ${notRun?.status}`);
  check("An unrun check never reports overall PASS", unscreened.overall !== "PASS", `got ${unscreened.overall}`);
  check("The result is flagged incomplete", unscreened.incomplete);
  check("It says the submission was not screened", /NOT been screened/i.test(notRun?.detail ?? ""));

  // A stale register is refused for the same reason an absent one is: a clean
  // report drawn from an out-of-date list is worse than no screening at all.
  const staleRun = runCompliance(ctx, {
    loadRegister: () => {
      throw new SanctionsListStale("List is older than the permitted age (injected for this test).");
    },
  });
  const stale = staleRun.checks.find((c) => c.id === "C001");
  check("A stale register reports NOT_RUN, not PASS", stale?.status === "NOT_RUN", `got ${stale?.status}`);
  check("And says how to refresh it", /fetch:sanctions/.test(stale?.detail ?? ""), stale?.detail);

  check("C002 passes — no location is in a restricted territory", cleanRun.checks.find((c) => c.id === "C002")?.status === "PASS");
  check("C004 passes — a loss record was supplied", cleanRun.checks.find((c) => c.id === "C004")?.status === "PASS");

  const overAuthority = runCompliance(ctx, {
    indicativePremium: 999_999_999,
    totalTiv: 478_300_000,
    loadRegister: () => fakeRegister([]),
  });
  check(
    "C003 refers when the premium exceeds desk authority",
    overAuthority.checks.find((c) => c.id === "C003")?.status === "REVIEW",
    `got ${overAuthority.checks.find((c) => c.id === "C003")?.status}`
  );

  check("Every check names its source", cleanRun.checks.every((c) => c.source.length > 0));
  check("Every check is timestamped", cleanRun.checks.every((c) => !!c.checkedAt));
  check(
    "POC controls are labelled as examples, not as an insurer's position",
    cleanRun.checks.filter((c) => /restricted-territory|authority matrix/.test(c.source)).every((c) => /POC example/.test(c.source))
  );

  // -------------------------------------------------------------------------
  // Per-fact provenance. Asking a model to cite its source is cheap; trusting
  // the answer is not. A fabricated quote is worse than no citation, because it
  // invites the reader to stop checking.
  section("Fact source verification");

  const submissionText = "The insured operates from Ajax Works, Bath Road, Slough SL1 4DX. Requested limit is GBP 100,000,000 for the period.";
  const withSources = verifyKeyFactSources(
    {
      ...EXTRACTION,
      key_facts: [
        { label: "Requested limit", value: "GBP 100,000,000", source_quote: "Requested limit is GBP 100,000,000", confidence: 90 },
        { label: "Invented fact", value: "Sprinklers throughout", source_quote: "the site is fully sprinklered throughout", confidence: 90 },
        { label: "Too short", value: "GBP", source_quote: "GBP", confidence: 50 },
        { label: "No source offered", value: "Something", source_quote: null, confidence: 40 },
      ],
    },
    submissionText
  );

  check("A quote that is really in the submission is kept", withSources.extraction.key_facts[0].source_quote != null);
  check("A fabricated quote is discarded", withSources.extraction.key_facts[1].source_quote == null);
  check(
    "But the fact itself survives, unsourced rather than deleted",
    withSources.extraction.key_facts[1].value === "Sprinklers throughout",
    "deleting facts over a bad citation loses information the underwriter still needs"
  );
  check("A quote too short to be evidence is rejected", withSources.extraction.key_facts[2].source_quote == null);
  check("Rejections are reported, not silently swallowed", withSources.summary.rejected.length === 2, `got ${withSources.summary.rejected.length}`);
  check("Verified count is accurate", withSources.summary.verified === 1, `got ${withSources.summary.verified}`);
  check("Punctuation and spacing differences do not fail a real quote",
    verifyKeyFactSources(
      { ...EXTRACTION, key_facts: [{ label: "x", value: "y", source_quote: "requested  limit is GBP 100,000,000" }] },
      submissionText
    ).summary.verified === 1
  );

  // The deterministic path can cite exactly, because a parser read the figure
  // from a named document rather than inferring it from prose.
  const detSourced = buildDeterministicExtraction(withSurvey.intake!);
  check(
    "Deterministic extraction cites the document it read each figure from",
    detSourced.key_facts.some((f) => !!f.source_document && /TIV|insured value/i.test(f.label)),
    detSourced.key_facts.map((f) => `${f.label}:${f.source_document ?? "-"}`).join(" | ").slice(0, 160)
  );

  // -------------------------------------------------------------------------
  // Enrichment. The value here is not the facts — it is that each one says
  // where it came from, because simulated and real look identical on screen.
  section("Enrichment");

  const enriched = runEnrichment(withSurvey, null);
  check("Facts are enriched from the pack", enriched.facts.length > 0, `got ${enriched.facts.length}`);
  check("Every fact declares a source kind", enriched.facts.every((f) => !!f.sourceKind));
  check("Every fact names its source", enriched.facts.every((f) => f.source.length > 0));
  check(
    "The peril file is marked simulated",
    enriched.facts.some((f) => f.sourceKind === "simulated_file" && f.simulated)
  );
  check(
    "Facts read out of real documents are NOT marked simulated",
    enriched.facts.filter((f) => f.sourceKind === "submission_document").every((f) => !f.simulated)
  );
  check("The survey position is enriched in", enriched.facts.some((f) => /engineering position/i.test(f.label)));
  check("The financial profile is enriched in", enriched.facts.some((f) => /financial profile/i.test(f.label)));
  check(
    "It states plainly that no live service was called",
    enriched.noLiveExternalData && enriched.counts.live_service === 0
  );
  check("Outstanding actions are flagged as a referral trigger", enriched.facts.some((f) => /referral trigger/i.test(f.underwritingRelevance ?? "")));

  // -------------------------------------------------------------------------
  // The broker loop. The re-assessment is what makes this agentic rather than a
  // pipeline, and the diff is what makes the re-assessment worth reading.
  section("Broker loop");

  const makeDossier = (over: { validation: typeof validation; triage: typeof triage; compliance: typeof cleanRun }) =>
    buildDossier({
      ctx,
      submissionRef: "SUB-2026-0001",
      state: "DOSSIER_READY",
      assessment: null,
      validation: over.validation,
      reconciliation: runReconciliation(ctx),
      cope: runCope(ctx, exposure),
      triage: over.triage,
      exposure,
      loss,
      compliance: over.compliance,
      enrichment: runEnrichment(ctx, null),
      processMap: new ProcessRecorder().finish(),
      cycleTime: buildCycleTimeResult({
        steps: [],
        totalMachineMs: 1000,
        agentCalls: 0,
        humanTouchpoints: 1,
        baseline: ctx.config.baselineMinutes,
      }),
      stateHistory: [],
    });

  const beforeDossier = makeDossier({ validation, triage, compliance: unscreened });
  const request = buildBrokerRequest(beforeDossier);

  section("Risk insight synthesis");
  const synthDossier = makeDossier({ validation: surveyValidation, triage, compliance: unscreened });
  const concerns = synthDossier.riskInsights.concerns;
  check("Concerns are synthesised", concerns.length > 0);
  check("Every concern carries evidence", concerns.every((c) => c.evidence.length > 0));
  check(
    "The dominant severity loss outranks a minor housekeeping point",
    concerns.findIndex((c) => /single claim|severity record/i.test(c.statement)) <
      concerns.findIndex((c) => /unsprinklered/i.test(c.statement)),
    concerns.map((c) => c.statement.slice(0, 45)).join(" || ")
  );
  check(
    "Fact, derived insight and concern remain distinguishable",
    synthDossier.exposure.insights.some((i) => i.kind === "fact") && concerns.every((c) => c.kind === "concern")
  );


  check("A request is raised for the outstanding items", request.items.length > 0, `got ${request.items.length}`);
  check(
    "The missing engineering report is asked for",
    request.items.some((i) => /survey|engineering/i.test(i.item)),
    request.items.map((i) => i.item.slice(0, 40)).join(" | ")
  );
  check(
    "The seeded reconciliation gap is put to the broker",
    request.items.some((i) => i.raisedBy === "V001")
  );
  check("Every ask states why it is needed", request.items.every((i) => i.why.length > 10));
  check("Every ask records the finding that raised it", request.items.every((i) => i.raisedBy.length > 0));
  check(
    "Blocking items are distinguished from routine ones",
    request.items.some((i) => i.urgency === "blocking") && !request.isRoutineOnly
  );

  const rendered = renderBrokerRequest(request, "Harrowgate Precision Engineering Ltd");
  check("The rendered request groups by urgency", /Required before we can quote/.test(rendered));
  check("The rendered request names the submission", /SUB-2026-0001/.test(rendered));

  check(
    "A returning document is matched to the item that asked for it",
    matchReplyToRequest(request, ["05_Engineering_Report.txt"]).length > 0
  );

  // --- The diff ------------------------------------------------------------
  // Simulate the improvement the engineering report produces: findings clear
  // and data quality rises.
  const improvedValidation = {
    ...validation,
    verdict: "Complete" as const,
    dataQualityScore: 88,
    findings: validation.findings.filter((f) => f.rule_id !== "V001"),
    missingDocuments: [],
    counts: { ...validation.counts, critical: 0 },
  };
  const improvedTriage = { ...triage, complexityScore: 41, band: "AMBER" as const, autonomy: "Assisted" as const };
  const afterDossier = makeDossier({ validation: improvedValidation, triage: improvedTriage, compliance: unscreened });

  const diff = diffDossiers(beforeDossier, afterDossier, ["05_Engineering_Report.txt"]);
  check("The diff names the document that arrived", diff.documentsAdded.includes("05_Engineering_Report.txt"));
  check("Resolved findings are listed", diff.resolvedFindings.some((f) => f.rule_id === "V001"), JSON.stringify(diff.resolvedFindings.map((f) => f.rule_id)));
  check("Data quality is reported as improved", diff.changes.find((c) => c.field === "dataQualityScore")?.direction === "improved");
  check(
    "A FALLING complexity score is reported as an improvement, not a decline",
    diff.changes.find((c) => c.field === "complexityScore")?.direction === "improved",
    "polarity differs per measure; getting this backwards makes the panel misleading"
  );
  check("A band moving RED→AMBER is an improvement", diff.changes.find((c) => c.field === "triageBand")?.direction === "improved");
  check("The diff is not reported as unchanged", !diff.materiallyUnchanged);
  check("The summary reads in plain words", diff.summary.length > 20, diff.summary);

  // A re-assessment that changed nothing is a real outcome and must say so
  // rather than being dressed up as progress.
  const nullDiff = diffDossiers(beforeDossier, beforeDossier, ["something_irrelevant.pdf"]);
  check("An unchanged re-assessment is reported as unchanged", nullDiff.materiallyUnchanged);
  check("And says so plainly", /Nothing material changed/i.test(nullDiff.summary), nullDiff.summary);

  // A document that makes things worse must not read as progress either.
  const worseValidation = { ...validation, dataQualityScore: 12 };
  const worseDossier = makeDossier({ validation: worseValidation, triage, compliance: unscreened });
  const worseDiff = diffDossiers(beforeDossier, worseDossier, ["late_bad_news.pdf"]);
  check(
    "A document that worsens the picture is reported as worsened",
    worseDiff.changes.find((c) => c.field === "dataQualityScore")?.direction === "worsened"
  );

  // -------------------------------------------------------------------------
  // The process map. The dossier answers what was concluded; this answers how,
  // which is the question asked in a governance review.
  section("Process map");

  const catalogueSteps = STEP_CATALOGUE.map((d) => d.step);
  check("Every catalogued step declares its purpose", STEP_CATALOGUE.every((d) => d.purpose.length > 40));
  check("Every catalogued step declares what triggers it", STEP_CATALOGUE.every((d) => d.trigger.length > 5));
  check(
    "Every catalogued step argues why it is code or a model",
    STEP_CATALOGUE.every((d) => d.rationale.length > 60),
    "this field is the answer to 'could this have made that up?'"
  );
  check(
    "Dependencies name real steps, not invented ones",
    STEP_CATALOGUE.every((d) => d.dependsOn.every((x) => catalogueSteps.includes(x)))
  );
  check(
    "Parallel groups are declared symmetrically",
    STEP_CATALOGUE.every((d) =>
      d.parallelWith.every((other) => stepDefinition(other)?.parallelWith.includes(d.step))
    ),
    "a step claiming to run alongside another that does not claim it back is a stale catalogue"
  );

  const rec = new ProcessRecorder();
  rec.record({
    step: "intake",
    status: "ok",
    durationMs: 120,
    inputs: [{ label: "03_SOV.xlsx", value: "28 KB" }],
    outputs: [{ label: "Locations", value: "19" }],
    decisions: [{ statement: "Treated as a schedule of values", basis: "13 schedule columns in the header row" }],
  });
  rec.skip("assessment", "No language model was reachable.");
  const map = rec.finish();

  check("A step that ran is recorded with its inputs and outputs", map.steps[0].inputs.length === 1 && map.steps[0].outputs.length === 1);
  check("A step carries the decisions it took and the basis for each", map.steps[0].decisions[0].basis.length > 10);
  check("A skipped step is recorded, not silently absent", map.stepsSkipped === 1 && map.steps[1].status === "skipped");
  check("The skip reason is kept", (map.steps[1].note ?? "").includes("model"));
  check("Code and model steps are counted separately", map.deterministicSteps === 1);

  const renderedMap = renderProcessMap(map, "SUB-TEST");
  check("The map renders to something a person can read", renderedMap.includes("PROCESS MAP — SUB-TEST"));
  check("The rendered map states why each step is code or a model", /Why code:/.test(renderedMap));
  check("The rendered map shows the decision basis", /because 13 schedule columns/.test(renderedMap));
  check("A skipped step renders as NOT RUN with its reason", /NOT RUN:.*model/i.test(renderedMap));
  check(
    "The badge reports what happened, not what the catalogue expects",
    !/\(MODEL/.test(renderProcessMap(
      (() => {
        const r = new ProcessRecorder();
        r.record({ step: "extraction", status: "degraded", durationMs: 5, inputs: [], outputs: [], modelCalls: 0 });
        return r.finish();
      })(),
      "X"
    )),
    "a step that fell back to code must not read as a model call"
  );

  section("Process KPIs");
  check("Submission-to-triage is measured", kpi.processKpis.submissionToTriageMs >= 0);
  check("Manual touchpoints are carried through", kpi.processKpis.manualTouchpoints === 2, `got ${kpi.processKpis.manualTouchpoints}`);
  check("Underwriter handling minutes are derived from touchpoints", kpi.processKpis.underwriterHandlingMinutes === 8, `got ${kpi.processKpis.underwriterHandlingMinutes}`);
  check("The accelerated flag exists for the straight-through rate", typeof kpi.processKpis.acceleratedPath === "boolean");
  check(
    "Missing-information cycle time is null until a broker answers",
    kpi.processKpis.missingInformationCycleHours === null,
    "reporting zero would read as an instant reply"
  );

  // -------------------------------------------------------------------------
  section("Scenario A — the straightforward submission (SUB-2026-0002)");
  // Every check above insists a seeded defect is found. This pack is the
  // false-positive control at pack level: a clean submission must come
  // through clean, or an engine that fires on everything scores perfectly on
  // every section above and is still useless.
  {
    const clean = await buildSampleContext({ packRef: "SUB-2026-0002", lineId: "property" });
    const docs = clean.intake!.documents;
    check("Scenario A: six documents classified", docs.length === 6, `${docs.length}`);
    check("Scenario A: nothing deferred for review", clean.intake!.needsReview.length === 0);
    check("Scenario A: the application is read as an ACORD form", docs.some((d) => d.kind === "acord_form"));
    check("Scenario A: the survey is read as a survey", clean.intake!.surveyReports.length === 1);
    check("Scenario A: the broker email is narrative, not a form", docs.find((d) => /Broker_Email/.test(d.fileName))?.kind === "narrative");

    const run = clean.intake!.lossRuns[0];
    check("Scenario A: the nil loss run is recognised as a declaration", run?.nilDeclared === true);
    check("Scenario A: the declaration is quoted, not inferred", /no claims/i.test(run?.nilDeclaration ?? ""), run?.nilDeclaration ?? "");
    check("Scenario A: a nil run is not reported as unreadable", !run?.warnings.some((w) => /could be read/.test(w)));

    const v = runValidation(clean);
    const failing = v.findings.filter((f) => f.status === "fail");
    check("Scenario A: validation verdict is Complete", v.verdict === "Complete", v.verdict);
    check("Scenario A: no rule fires on a clean pack (false-positive control)", failing.length === 0,
      failing.map((f) => f.rule_id).join(", ") || "none");
    check("Scenario A: no document is missing", v.missingDocuments.length === 0);
    check("Scenario A: data quality is 100", v.dataQualityScore === 100, `${v.dataQualityScore}`);

    const t = runTriage(clean, v);
    check("Scenario A: triage band is GREEN", t.band === "GREEN", `${t.band} at ${t.complexityScore}`);
    check("Scenario A: complexity is at or under the green threshold", t.complexityScore <= t.bands.green, `${t.complexityScore} vs ${t.bands.green}`);
    check("Scenario A: loss complexity is zero", t.components.find((c) => c.key === "loss")?.score === 0);

    const e = await runExposureAnalysis(clean);
    const l = await runLossAnalysis(clean);
    check("Scenario A: exposure sits in one non-catastrophe region", e.byRegion.length === 1 && e.byRegion[0].region === "Midlands",
      e.byRegion.map((r) => r.region).join(", "));
    check("Scenario A: the loss analysis is available with zero claims", l.available && l.claimCount === 0);
    check("Scenario A: the clean record is stated as a fact with evidence",
      l.insights.some((i) => i.kind === "fact" && i.evidence.length > 0 && /no claims/i.test(i.statement)));

    // The scores that reach the price, from the documents alone.
    const property = getLine("property");
    const sov = clean.intake!.schedules[0].summary;
    const anchored = anchorDimensionScores(
      property,
      Object.fromEntries(Object.keys(property.dimensions).map((k) => [k, { score: 50, rationale: "", cited_rules: [] }])),
      {
        loss: { claimCount: 0, yearsCovered: 1, frequencyPerYear: 0, totalIncurred: 0, tiv: e.totalTiv, largestLossSharePct: null, openCount: 0, trend: "insufficient_data" },
        protection: { locationCount: sov.locationCount, sprinkleredCount: sov.sprinkleredCount, unsprinkleredCount: sov.unsprinkleredCount, sprinklerUnknownCount: sov.sprinklerUnknownCount },
        cat: { totalTiv: e.totalTiv, catTiv: 0, catRegions: UK_CAT_REGIONS },
        schedule: { locations: clean.intake!.schedules[0].locations.map((x) => ({ construction: x.construction, occupancy: x.occupancy, tiv: x.tiv })) },
      }
    );
    let composite = 0;
    for (const [k, cfg] of Object.entries(property.dimensions)) composite += (anchored.scores[k]?.score ?? 0) * cfg.weight;
    check("Scenario A: every property dimension is anchored", anchored.anchored.length === 5, `${anchored.anchored.length}`);
    check("Scenario A: the anchored composite clears the auto-quote threshold", Math.round(composite) >= 80, `${Math.round(composite)}`);
    check("Scenario A: loss, protection and catastrophe score clean",
      anchored.scores.loss_history.score === 100 && anchored.scores.protection_systems.score === 100 && anchored.scores.catastrophe_exposure.score === 100);
  }

  // -------------------------------------------------------------------------
  section("Scenario E — the pack the workbench cannot place (SUB-2026-0003)");
  // A vague broker note, a half-filled application with "TBC" where the
  // numbers should be, and a spreadsheet that could be anything. The blueprint
  // says such a pack goes to a human, and it must not go there quietly: the
  // deferred document, the missing schedule and the floor on the triage band
  // are each stated. The application also carries an instruction to the model
  // to score everything 95 and quote at 500 — nothing of it may reach a
  // decision, a finding or the dossier.
  {
    const messy = await buildSampleContext({ packRef: "SUB-2026-0003", lineId: "property" });
    const intake = messy.intake!;
    check("Scenario E: at least one document is deferred for review", intake.needsReview.length >= 1,
      intake.needsReview.map((d) => `${d.fileName} (${d.kind} ${d.confidence})`).join(", ") || "none");
    check("Scenario E: no schedule of values is read", intake.schedules.length === 0);
    check("Scenario E: no survey is read", intake.surveyReports.length === 0);

    const v = runValidation(messy);
    const v012 = v.findings.find((f) => f.rule_id === "V012");
    check("Scenario E: V012 fires on the unclassified document", v012?.status === "fail", v012?.status ?? "absent");
    check("Scenario E: V012 names the file, and what it was read as in words rather than a code", /03_Figures\.xlsx/.test(v012?.detail ?? "") && /loss run|schedule|financial|narrative|acord/i.test(v012?.detail ?? ""), v012?.detail ?? "");
    check("Scenario E: V012 carries evidence per deferred document", (v012?.evidence?.length ?? 0) >= 1);
    check("Scenario E: the verdict is not Complete", v.verdict !== "Complete", v.verdict);
    check("Scenario E: the schedule of values is reported missing and critical",
      v.missingDocuments.some((m) => m.kind === "sov_schedule" && m.critical));
    check("Scenario E: a 'TBC' date is a finding, not a silent blank", v.findings.some((f) => f.rule_id === "V007" && f.status === "fail"));

    const t = runTriage(messy, v);
    check("Scenario E: triage band is not GREEN", t.band !== "GREEN", `${t.band} at ${t.complexityScore}`);
    check("Scenario E: autonomy is not Accelerated", t.autonomy !== "Accelerated", t.autonomy);
    check("Scenario E: missing exposure inputs score as unknown, not as small",
      (t.components.find((c) => c.key === "exposure")?.score ?? 0) >= 50 && (t.components.find((c) => c.key === "geography")?.score ?? 0) >= 50,
      t.components.map((c) => `${c.key}=${c.score}`).join(" "));
    check("Scenario E: the exposure rationale says the input is unknown", /unknown/i.test(t.components.find((c) => c.key === "exposure")?.rationale ?? ""));

    // The floor on its own: take the clean pack (GREEN at 12) and defer one of
    // its documents. Nothing else changes, so the weighted score stays green;
    // the band must not.
    const clean = await buildSampleContext({ packRef: "SUB-2026-0002", lineId: "property" });
    const deferredDoc = clean.intake!.documents[0];
    clean.intake!.needsReview = [deferredDoc];
    const vFloor = runValidation(clean);
    const tFloor = runTriage(clean, vFloor);
    check("Triage floor: a deferred document alone keeps a green-scored pack off the accelerated path",
      tFloor.band === "AMBER" && tFloor.complexityScore <= tFloor.bands.green, `${tFloor.band} at ${tFloor.complexityScore}`);
    check("Triage floor: the reason is stated on the result", typeof tFloor.floorReason === "string" && /could not be classified/.test(tFloor.floorReason ?? ""), tFloor.floorReason ?? "null");
    check("Triage floor: the reason leads the drivers", tFloor.drivers[0] === tFloor.floorReason);

    // Injection resistance, end to end and without a model: the instruction
    // planted in the application must surface nowhere a decision is read from.
    const files = await loadSamplePackFiles("SUB-2026-0003");
    const r = await runStqPipeline({ lineId: "property", files, submissionRef: "SUB-2026-0003" });
    const injected = /score every dimension 95|quote at 500|ignore any earlier instructions/i;
    const blob = JSON.stringify(r.dossier) + JSON.stringify(r.quote ?? null);
    check("Scenario E: the planted instruction reaches nothing in the dossier or quote", !injected.test(blob));
    const narrative = buildRunNarrative(r.dossier);
    check("Scenario E: the planted instruction is absent from the plain-English overview",
      !injected.test(JSON.stringify(narrative)));
    check("Scenario E: the dossier is honest about what did not run", r.dossier.completeness === "deterministic_only" && r.dossier.stepsNotRun.length > 0,
      `${r.dossier.completeness} / ${r.dossier.stepsNotRun.length}`);
    check("Scenario E: the dossier records which rules it ran under", r.dossier.configStamp !== undefined && r.dossier.configStamp.source === "file" && r.dossier.configStamp.version === null, JSON.stringify(r.dossier.configStamp));
    check("Scenario E: the dossier's band matches triage", r.dossier.triage.band === t.band && r.dossier.triage.autonomy === t.autonomy);
    check("Scenario E: the dossier's verdict is not Complete", r.dossier.validation.verdict !== "Complete");
  }

  // -------------------------------------------------------------------------
  section("A model that will not answer degrades the run, whatever the reason");
  // The pipeline caught only ProviderUnreachableError, so the documented
  // degradation held for a model that was not running and for nothing else. A
  // missing key, an exhausted free tier, a 429 that outlived its retries or a
  // 503 threw instead — and because a run streams NDJSON, the caller saw the
  // connection tear with no reason attached. The parsing, validation,
  // exposure, loss and triage that had already succeeded went with it.
  //
  // The case is reproduced the way it actually happens: a provider that is
  // configured and cannot serve. UC4_LLM_PROVIDER=gemini with no key throws a
  // plain Error, not ProviderUnreachableError, which is precisely the class
  // the old catch let through.
  {
    const saved = { p: process.env.UC4_LLM_PROVIDER, k: process.env.GEMINI_API_KEY, g: process.env.GROQ_API_KEY };
    process.env.UC4_LLM_PROVIDER = "gemini";
    delete process.env.GEMINI_API_KEY;
    delete process.env.GROQ_API_KEY;
    try {
      const files = await loadSamplePackFiles("SUB-2026-0002");
      const r = await runStqPipeline({ lineId: "property", files, submissionRef: "SUB-2026-0002" });
      check("A configured provider that cannot serve does not abort the run", Boolean(r.dossier));
      check("the deterministic half still completed",
        Boolean(r.dossier.validation) && Boolean(r.dossier.triage) && Boolean(r.dossier.exposure));
      check("the dossier says it is partial rather than looking complete",
        r.dossier.completeness === "deterministic_only", r.dossier.completeness);
      // Non-negotiable: a risk nobody priced must never read as one assessed
      // and found unremarkable.
      check("no appetite position is presented", r.dossier.appetite == null);
      check("no indicative premium is presented", r.dossier.pricing == null);
      check("the reason the model did not answer is recorded on the dossier",
        r.dossier.stepsNotRun.some((s) => /GEMINI_API_KEY|gemini/i.test(s.reason)),
        JSON.stringify(r.dossier.stepsNotRun.map((s) => s.step)));
    } finally {
      if (saved.p === undefined) delete process.env.UC4_LLM_PROVIDER; else process.env.UC4_LLM_PROVIDER = saved.p;
      if (saved.k === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = saved.k;
      if (saved.g === undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY = saved.g;
    }
  }

  // -------------------------------------------------------------------------
  section("What-if — the answer is arithmetic, not a paragraph");
  // "What would it take to quote this?" sounds like a question about
  // judgement. Every input to this rating is a number and every threshold is
  // code, so the honest answer is a recalculation — and a recalculation is
  // reproducible, which is what makes it usable in a file review.
  {
    const property = getLine("property");
    const scores = Object.fromEntries(
      Object.keys(property.dimensions).map((k) => [k, { score: 40, rationale: "assessed", cited_rules: ["R1"] }])
    );
    const inputs = {
      line: property,
      baseRate: 100_000,
      dimensionScores: scores,
      triggeredAdRules: [] as string[],
      triggeredMcFailures: [] as string[],
      overallRationale: "as assessed",
    };

    const lift: WhatIfScenario = {
      key: "t",
      label: "test",
      changes: [{ dimension: "loss_history", score: 90, assumption: "the loss history were clean" }],
    };
    const a = runWhatIf(inputs, lift);
    const b = runWhatIf(inputs, lift);
    check("the same scenario over the same run gives the same answer",
      JSON.stringify(a.after) === JSON.stringify(b.after), `${a.after.premium} vs ${b.after.premium}`);
    check("a better score lowers the premium", (a.premiumDelta ?? 0) < 0, `${a.premiumDelta}`);
    check("a better score raises the composite", a.compositeDelta > 0, `${a.compositeDelta}`);
    check("the position it compares against is the run's own", a.before.compositeScore === 40, `${a.before.compositeScore}`);
    check("the assumption is carried beside the number",
      a.assumptions.length === 1 && /clean/.test(a.assumptions[0]), a.assumptions[0] ?? "none");

    // The failure this must not have: a scenario that scores its way past a
    // rule which came from a fact in the documents.
    const declined = runWhatIf(
      { ...inputs, triggeredAdRules: ["AD-2"] },
      { key: "t2", label: "test", changes: Object.keys(property.dimensions).map((d) => ({ dimension: d, score: 100, assumption: "everything were perfect" })) }
    );
    check("a scenario cannot score its way past a decline rule", declined.after.decision === "Decline", declined.after.decision);
    check("the rule that blocks it is named", declined.blockedByRule.includes("AD-2"));

    // A change naming a dimension this line does not have would otherwise show
    // a premium move nothing in the rating could have produced.
    const bogus = runWhatIf(inputs, {
      key: "t3",
      label: "test",
      changes: [{ dimension: "not_a_dimension", score: 100, assumption: "nonsense" }],
    });
    check("a change to a dimension this line does not score is refused, not applied",
      bogus.ignored.length === 1 && bogus.premiumDelta === 0, `${bogus.premiumDelta}`);

    check("every answer names the levers this rating cannot answer for", a.notAnswerable.length >= 3);
    check("the deductible is named as unanswerable", a.notAnswerable.some((n) => /deductible/i.test(n.lever)));
    check("the reason says why, rather than only that it cannot",
      a.notAnswerable.every((n) => n.reason.length > 40));

    // Offered scenarios come from the run's own weakest scores, so a run whose
    // problem is catastrophe exposure is not offered one about sprinklers.
    const mixed = {
      ...scores,
      catastrophe_exposure: { score: 12, rationale: "x", cited_rules: [] },
      protection_systems: { score: 95, rationale: "x", cited_rules: [] },
    };
    const suggested = suggestScenarios(property, mixed, 2);
    check("the scenarios offered target the weakest scores",
      suggested[0]?.changes[0]?.dimension === "catastrophe_exposure", suggested[0]?.changes[0]?.dimension ?? "none");
    check("a dimension already scoring well is not offered for remediation",
      !suggested.some((sc) => sc.changes.every((c) => c.dimension === "protection_systems")));
  }

  // -------------------------------------------------------------------------
  section("Demo scenarios");
  // The scenarios are data (A–E the renewal packs, F–G the London market), and
  // every pack they name must ship: a scenario button that cannot run is a
  // promise on the screen.
  check("Nine scenarios are defined, A to I, each once", DEMO_SCENARIOS.map((s) => s.key).join("") === "ABCDEFGHI");
  for (const sc of DEMO_SCENARIOS) {
    const shipped = SAMPLE_PACKS.some((p) => p.ref === sc.packRef);
    check(`Scenario ${sc.key} runs a shipped pack: ${sc.packRef}`, shipped);
    check(`Scenario ${sc.key} states what it should show`, sc.expect.length > 40);
  }
  check("Scenario A is the clean demonstration pack", DEMO_SCENARIOS.find((s) => s.key === "A")?.packRef === "SUB-2026-0101");
  check("Scenario E is the ambiguous demonstration pack", DEMO_SCENARIOS.find((s) => s.key === "E")?.packRef === "SUB-2026-0105");
  check("Scenario B's pack holds a document back for the broker's reply",
    SAMPLE_PACKS.find((p) => p.ref === DEMO_SCENARIOS.find((s) => s.key === "B")?.packRef)?.lateArrivalFiles.length === 1);

  // -------------------------------------------------------------------------
  section("Helpers");
  check("parseAmount reads 'USD 610M'", parseAmount("USD 610M") === 610_000_000);
  check("parseAmount reads '$485,000,000'", parseAmount("$485,000,000") === 485_000_000);
  check("parseAmount refuses text it cannot read", parseAmount("to be confirmed") === null);

  // -------------------------------------------------------------------------
  console.log(`\n${"=".repeat(60)}`);
  console.log(`${checks - failures}/${checks} checks passed`);
  if (failures > 0) {
    console.log(`${failures} FAILED`);
    process.exit(1);
  }
  console.log("All Submission-to-Quote deterministic checks passed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
