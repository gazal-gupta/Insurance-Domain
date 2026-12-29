import { randomUUID } from "crypto";
import { runAgent } from "@/lib/underwriting-workbench/agents/run";
import {
  anchorDimensionScores,
  type AnchorInputs,
  type AnchoringResult,
} from "@/lib/underwriting-workbench/agents/anchored-scores";
import { computePricing } from "@/lib/underwriting-workbench/agents/pricing";
import {
  buildExtractionPrompt,
  buildAgent3Prompt,
  buildAgent3Schema,
  GenericAgent3Output,
  AGENT5_SYSTEM_PROMPT,
  agent5OutputSchema,
  Agent5Output,
} from "@/lib/underwriting-workbench/prompts/generic";
import {
  extractionSchema,
  ExtractionOutput,
  MatchedEvidence,
  PricingOutput,
  LineConfig,
  AppetiteDecision,
  AgentMetric,
} from "@/lib/underwriting-workbench/lines/types";
import { SurveyFinding } from "@/lib/underwriting-workbench/survey/types";
import { loadInternalHistory, withCompositeDelta, InternalHistory } from "@/lib/underwriting-workbench/agents/internal-history";
import { SubmissionIntake } from "@/lib/underwriting-workbench/intake/types";
import {
  UW_MEMO_SYSTEM_PROMPT,
  uwMemoSchema,
  buildMemoInput,
  renderMemoText,
  UwMemoOutput,
} from "@/lib/underwriting-workbench/agents/uw-memo";
import { lossRunForAgents } from "@/lib/underwriting-workbench/intake/loss-run";
import { surveyForAgents } from "@/lib/underwriting-workbench/intake/survey-report";
import { financialsForAgents } from "@/lib/underwriting-workbench/intake/financials";
import { sovForAgents } from "@/lib/underwriting-workbench/intake/sov";
import { evaluateStq } from "@/lib/underwriting-workbench/agents/stq";
import { decideRouting } from "@/lib/underwriting-workbench/agents/routing";
import { Agent6Output, STQ_CRITERIA } from "@/lib/underwriting-workbench/prompts/agent6_stq";
import {
  AGENT7_SYSTEM_PROMPT,
  agent7OutputSchema,
  RoutingOutput,
} from "@/lib/underwriting-workbench/prompts/agent7_routing";

export type ProgressEvent =
  | { type: "stage_start"; agent: string; label: string; message: string }
  | { type: "stage_complete"; agent: string; label: string; message: string; data: unknown }
  | { type: "stage_error"; agent: string; message: string };

export type OnProgress = (event: ProgressEvent) => void;

export interface PipelineResult {
  extraction: ExtractionOutput;
  matchedEvidence: MatchedEvidence[];
  /** Prior submissions from the same applicant — deterministic lookup, not inference. */
  internalHistory: InternalHistory;
  /** Totals from parsed loss runs and schedules, if any were attached. */
  lossSummary: Record<string, unknown> | null;
  exposureSummary: Record<string, unknown> | null;
  dimensionScores: AnchoringResult["scores"];
  /** Which dimension scores are code's, with the arithmetic and the model's own figure beside it. */
  scoreAnchors: Pick<AnchoringResult, "anchored" | "notAnchored">;
  compositeScore: number;
  appetiteDecision: AppetiteDecision;
  decisionRationale: string;
  triggeredAdRules: string[];
  triggeredMcFailures: string[];
  pricing: PricingOutput;
  brokerQuery: Agent5Output;
  stq: Agent6Output;
  routing: RoutingOutput;
  /** Survey findings fed into scoring, echoed back so the UI/DB can show what evidence was used. */
  surveyFindings: SurveyFinding[];
  /** The underwriting file memo, and its rendered plain-text form. */
  memo: UwMemoOutput | null;
  memoText: string | null;
  totalTokens: number;
  processingTimeMs: number;
  agentMetrics: AgentMetric[];
  /** Correlation id for this run's audit rows. */
  runId: string;
}

export function computeCompositeAndDecision(
  line: LineConfig,
  extraction: ExtractionOutput,
  agent3: GenericAgent3Output
): {
  compositeScore: number;
  appetiteDecision: AppetiteDecision;
  decisionRationale: string;
  triggeredAdRules: string[];
} {
  let composite = 0;
  for (const [dim, cfg] of Object.entries(line.dimensions)) {
    const ds = agent3.dimension_scores[dim];
    if (ds) composite += ds.score * cfg.weight;
  }
  composite = Math.round(composite);

  const adRules = line.sanitizeAdRules
    ? line.sanitizeAdRules(extraction, agent3.triggered_ad_rules)
    : agent3.triggered_ad_rules;

  return {
    ...decideFromComposite(composite, adRules, agent3.triggered_mc_failures, agent3.overall_rationale),
    triggeredAdRules: adRules,
  };
}

/**
 * The thresholds, over a composite and a set of rules already established.
 *
 * Split out for the what-if engine, which changes scores and must not re-derive
 * the decline rules: those come from facts in the documents, and a scenario
 * about scores cannot change a fact. Sharing this function means there is one
 * place where 80 and 40 are written down.
 */
export function decideFromComposite(
  composite: number,
  adRules: string[],
  mcFailures: string[],
  overallRationale: string
): { compositeScore: number; appetiteDecision: AppetiteDecision; decisionRationale: string } {

  // AD-* triggers and two-or-more MC failures always force Decline,
  // regardless of composite score. This authoritative decision logic lives
  // in code, not the model, so a single bad LLM call can't silently
  // downgrade a Decline case to Accept.
  if (adRules.length > 0 || mcFailures.length >= 2) {
    const rules = [...adRules, ...mcFailures];
    return {
      compositeScore: composite,
      appetiteDecision: "Decline",
      decisionRationale: `Auto-decline: triggered rule(s) ${rules.join(", ")}. Refer to CUO for exception if this is believed to be in error.`,
    };
  }

  if (composite >= 80) {
    return { compositeScore: composite, appetiteDecision: "Accept", decisionRationale: overallRationale };
  }
  if (composite >= 40) {
    return { compositeScore: composite, appetiteDecision: "Refer", decisionRationale: overallRationale };
  }
  return {
    compositeScore: composite,
    appetiteDecision: "Decline",
    decisionRationale: `Composite score ${composite} is below the Decline threshold. ${overallRationale}`,
  };
}

export async function runSubmissionPipeline(
  line: LineConfig,
  submissionText: string,
  submissionId: number | null,
  onProgress?: OnProgress,
  surveyFindings: SurveyFinding[] = [],
  /**
   * Extraction already produced by the pre-analysis step. Supplying it skips
   * Agent 1 so an authorised run doesn't re-pay for a call the underwriter
   * has already seen and approved.
   */
  precomputedExtraction?: ExtractionOutput,
  /**
   * Structured attachments — loss runs and schedules parsed into records
   * before the pipeline ran. Their figures are computed in code and handed to
   * the agents as totals, so no model is ever asked to add up a loss run.
   */
  intake?: SubmissionIntake,
  /**
   * Figures the anchored dimension scores are computed from. Supplied by a
   * caller that has already analysed the pack (the Submission-to-Quote layer
   * knows the catastrophe regions; this pipeline does not). When absent, the
   * loss and sprinkler anchors are derived from the parsed attachments here
   * and the catastrophe anchor is left to the model.
   */
  anchorInputs?: AnchorInputs
): Promise<PipelineResult> {
  const startedAt = Date.now();
  let totalTokens = 0;
  const emit = onProgress ?? (() => {});
  const runId = randomUUID();

  const guidelines = await line.loadAppetiteGuidelines();
  const corpus = line.loadEvidenceCorpus ? await line.loadEvidenceCorpus() : [];

  // Agent 1: extraction — reused from pre-analysis when the underwriter has
  // already reviewed it, so the approved run doesn't re-extract.
  emit({
    type: "stage_start",
    agent: "agent1_extraction",
    label: "Agent 1 — Submission Extraction",
    message: precomputedExtraction
      ? "Reusing the extraction you reviewed in pre-analysis…"
      : "Reading the raw submission and identifying company facts, key risk factors, and missing information…",
  });
  let extraction: ExtractionOutput;
  let agent1Metric = { durationMs: 0, totalTokens: 0, attempts: 1 };
  if (precomputedExtraction) {
    extraction = precomputedExtraction;
  } else {
    try {
      const agent1Result = await runAgent({
        agentName: "agent1_extraction",
        systemPrompt: buildExtractionPrompt(line),
        input: submissionText,
        schema: extractionSchema,
        submissionId,
        runId,
      });
      extraction = agent1Result.output;
      agent1Metric = {
        durationMs: agent1Result.durationMs,
        totalTokens: agent1Result.totalTokens,
        attempts: agent1Result.attempts,
      };
      totalTokens += agent1Result.totalTokens;
    } catch (err) {
      emit({ type: "stage_error", agent: "agent1_extraction", message: String(err) });
      throw err;
    }
  }
  emit({
    type: "stage_complete",
    agent: "agent1_extraction",
    label: "Agent 1 — Submission Extraction",
    message: precomputedExtraction
      ? `Reused reviewed extraction — ${extraction.key_facts.length} key fact(s), confidence ${extraction.extraction_confidence}/100.`
      : `Extracted ${extraction.key_facts.length} key fact(s), ${extraction.risk_factors_absent.length} risk factor(s) absent — extraction confidence ${extraction.extraction_confidence}/100.`,
    data: extraction,
  });

  // Agent 5 (broker query) depends only on the extraction, so it starts now
  // and runs alongside risk scoring instead of waiting behind four later
  // steps it does not read. It used to sit on the critical path for a full
  // model round trip. The promise is made non-rejecting here so that if Agent
  // 3 fails first, an Agent 5 failure is not left as an unhandled rejection;
  // it is re-thrown at the point the pipeline has always failed on it.
  emit({
    type: "stage_start",
    agent: "agent5_broker_query",
    label: "Agent 5 — Broker Query Drafter",
    message: "Drafting a follow-up email requesting any missing underwriting information…",
  });
  const agent5Settled = runAgent({
    agentName: "agent5_broker_query",
    systemPrompt: AGENT5_SYSTEM_PROMPT,
    input: JSON.stringify({ applicant_name: extraction.applicant_name, missing_info: extraction.missing_info }),
    schema: agent5OutputSchema,
    submissionId,
    runId,
  }).then(
    (result) => ({ ok: true as const, result }),
    (error: unknown) => ({ ok: false as const, error })
  );

  // Internal enrichment — deterministic lookup against our own book. Runs
  // before scoring so prior decisions on the same applicant are context the
  // scorer has, not something discovered afterwards.
  emit({
    type: "stage_start",
    agent: "internal_history",
    label: "Internal history — deterministic lookup",
    message: "Checking our own book for previous submissions from this applicant…",
  });
  const internalHistory = await loadInternalHistory({
    applicantName: extraction.applicant_name,
    productLine: line.id,
    excludeId: submissionId,
  });
  emit({
    type: "stage_complete",
    agent: "internal_history",
    label: "Internal history — deterministic lookup",
    message:
      internalHistory.priorCount === 0
        ? "No previous submissions found for this applicant — treating as new business."
        : `${internalHistory.priorCount} previous submission(s) found${internalHistory.priorDeclineCount > 0 ? `, including ${internalHistory.priorDeclineCount} decline(s)` : ""}.`,
    data: internalHistory,
  });

  // Agent 2: evidence retrieval — deterministic, no LLM call, so a model
  // can never invent an evidence ID (see lines/*.ts matchEvidence).
  emit({
    type: "stage_start",
    agent: "agent2_evidence_retrieval",
    label: `Agent 2 — ${line.evidencePanelLabel}`,
    message: `Matching extracted facts against the reference corpus for ${line.label}…`,
  });
  const matchedEvidence = line.matchEvidence ? line.matchEvidence(extraction, corpus) : [];
  emit({
    type: "stage_complete",
    agent: "agent2_evidence_retrieval",
    label: `Agent 2 — ${line.evidencePanelLabel}`,
    message:
      matchedEvidence.length > 0
        ? `Found ${matchedEvidence.length} relevant evidence match(es).`
        : "No matching evidence entries found in the reference corpus.",
    data: matchedEvidence,
  });

  // Agent 3: risk scoring
  emit({
    type: "stage_start",
    agent: "agent3_risk_scoring",
    label: "Agent 3 — Risk Scoring",
    message:
      surveyFindings.length > 0
        ? `Scoring ${Object.keys(line.dimensions).length} risk dimensions against the appetite guidelines, weighing ${surveyFindings.length} verified survey finding(s) alongside the submission…`
        : `Scoring ${Object.keys(line.dimensions).length} risk dimensions against the appetite guidelines, citing the specific rules that apply…`,
  });
  const lossSummary = intake ? lossRunForAgents(intake.lossRuns) : null;
  const sovSummary = intake ? sovForAgents(intake.schedules) : null;
  // The survey carries the facts the mandatory-control and auto-decline rules
  // actually test — protection, and what the surveyor left outstanding. Handing
  // them over parsed means those rules are applied to read facts rather than to
  // a model's reading of prose.
  const surveySummary = intake ? surveyForAgents(intake.surveyReports) : null;
  const financialSummary = intake ? financialsForAgents(intake.financials) : null;

  const agent3Input = JSON.stringify({
    submission: extraction,
    matched_evidence: matchedEvidence,
    // Only the fields the scorer needs; chunk ids and verification flags are
    // internal plumbing that would just be noise in the prompt.
    // `support` travels with each finding: a claim whose quote only partly
    // backs it must not be weighed as firmly as one the surveyor actually
    // wrote, and the scorer is told so explicitly rather than left to guess.
    survey_findings: surveyFindings.map((f) => ({
      category: f.category,
      finding: f.finding,
      severity: f.severity,
      page: f.citation?.page ?? null,
      section: f.citation?.section ?? null,
      quote: f.citation?.quote ?? null,
      support: f.support ?? "supported",
      support_concerns: f.supportNotes ?? [],
    })),
    // Structured attachments. Every figure here was read from a cell and
    // totalled in code — the model is told the answer, never asked to derive it.
    loss_history: lossSummary,
    exposure_schedule: sovSummary,
    // Read from the surveyor's report. Tri-state: null means the report did not
    // say, which is not the same as "absent" — do not treat silence as a
    // control failure.
    risk_survey: surveySummary,
    financials: financialSummary,
    // Internal enrichment — what our own book already knows about this
    // applicant. Deterministic lookup, so nothing here can be fabricated.
    internal_history:
      internalHistory.priorCount === 0
        ? null
        : {
            prior_submission_count: internalHistory.priorCount,
            prior_decline_count: internalHistory.priorDeclineCount,
            most_recent_same_line: internalHistory.mostRecentSameLine
              ? {
                  decision: internalHistory.mostRecentSameLine.appetite_decision,
                  composite_score: internalHistory.mostRecentSameLine.composite_score,
                  date: internalHistory.mostRecentSameLine.created_at,
                }
              : null,
            notes: internalHistory.notes,
          },
    appetite_guidelines: guidelines,
  });
  let agent3Result;
  try {
    agent3Result = await runAgent({
      agentName: "agent3_risk_scoring",
      systemPrompt: buildAgent3Prompt(line, surveyFindings.length > 0, internalHistory.priorCount > 0, {
        hasLossHistory: lossSummary != null,
        hasExposureSchedule: sovSummary != null,
        hasRiskSurvey: surveySummary != null,
        hasFinancials: financialSummary != null,
      }),
      input: agent3Input,
      schema: buildAgent3Schema(line),
      submissionId,
      runId,
    });
  } catch (err) {
    emit({ type: "stage_error", agent: "agent3_risk_scoring", message: String(err) });
    throw err;
  }
  totalTokens += agent3Result.totalTokens;
  const agent3Raw = agent3Result.output as GenericAgent3Output;

  // The scores that feed the price are set by code where a spreadsheet can
  // answer them. Done here, before the composite, pricing, memo or routing
  // read a single score, so nothing downstream can see the model's figure for
  // an anchored dimension. See anchored-scores.ts for the £34,000 reason.
  const anchoring = anchorDimensionScores(
    line,
    agent3Raw.dimension_scores,
    anchorInputs ?? anchorInputsFromIntake(intake)
  );
  const agent3: GenericAgent3Output = { ...agent3Raw, dimension_scores: anchoring.scores };
  if (anchoring.anchored.length > 0) {
    emit({
      type: "stage_complete",
      agent: "agent3_risk_scoring",
      label: "Agent 3 — Risk Scoring",
      message: `${anchoring.anchored.length} dimension score(s) set by code from parsed figures: ${anchoring.anchored
        .map((a) => `${a.dimension} ${a.modelScore}→${a.score}`)
        .join(", ")}.`,
      data: { anchored: anchoring.anchored, notAnchored: anchoring.notAnchored },
    });
  }

  const { compositeScore, appetiteDecision, decisionRationale, triggeredAdRules } = computeCompositeAndDecision(
    line,
    extraction,
    agent3
  );
  emit({
    type: "stage_complete",
    agent: "agent3_risk_scoring",
    label: "Agent 3 — Risk Scoring",
    message: `Composite score ${compositeScore}/100 → ${appetiteDecision}.`,
    data: { dimension_scores: agent3.dimension_scores, compositeScore, appetiteDecision, decisionRationale, triggeredAdRules, triggeredMcFailures: agent3.triggered_mc_failures },
  });

  // Agent 4: pricing — deterministic, no LLM call
  emit({
    type: "stage_start",
    agent: "agent4_pricing",
    label: "Agent 4 — Pricing Indicator",
    message: "Computing an indicative premium build-up from the base rate and dimension multipliers…",
  });
  const pricing = computePricing(line, extraction, agent3.dimension_scores);
  emit({
    type: "stage_complete",
    agent: "agent4_pricing",
    label: "Agent 4 — Pricing Indicator",
    message: `Indicative premium: ${pricing.suggested_premium_expected.toLocaleString()} (range ${pricing.suggested_premium_min.toLocaleString()}–${pricing.suggested_premium_max.toLocaleString()}).`,
    data: pricing,
  });

  // Agent 6: straight-through-quote eligibility — deterministic rule engine,
  // no LLM, so eligibility is reproducible and every failure is attributable.
  emit({
    type: "stage_start",
    agent: "agent6_stq",
    label: "Agent 6 — Straight-Through-Quote Decision",
    message: `Testing ${STQ_CRITERIA.length} auto-quote criteria against the upstream agent outputs…`,
  });
  const stq = evaluateStq({
    line,
    extraction,
    matchedEvidence,
    agent3,
    compositeScore,
    appetiteDecision,
    triggeredAdRules,
    pricing,
    surveyFindings,
  });
  emit({
    type: "stage_complete",
    agent: "agent6_stq",
    label: "Agent 6 — Straight-Through-Quote Decision",
    message: stq.stq_eligible
      ? "All criteria passed — eligible for straight-through quoting."
      : `Not eligible — ${stq.failed_criteria.length} criteri${stq.failed_criteria.length === 1 ? "on" : "a"} failed (${stq.failed_criteria.map((c) => c.code).join(", ")}).`,
    data: stq,
  });

  // Agent 5 was started straight after extraction and has been running
  // alongside risk scoring; it is almost always finished by now. It is awaited
  // here — before routing — so a failure stops the pipeline at exactly the
  // point it always has, and nothing downstream runs on a failed run.
  const agent5Outcome = await agent5Settled;
  if (!agent5Outcome.ok) {
    emit({ type: "stage_error", agent: "agent5_broker_query", message: String(agent5Outcome.error) });
    throw agent5Outcome.error;
  }
  const agent5Result = agent5Outcome.result;
  totalTokens += agent5Result.totalTokens;
  const brokerQuery = agent5Result.output;
  emit({
    type: "stage_complete",
    agent: "agent5_broker_query",
    label: "Agent 5 — Broker Query Drafter",
    message: extraction.missing_info.length > 0 ? "Broker follow-up email drafted." : "No follow-up needed — confirmation email drafted.",
    data: brokerQuery,
  });

  // Agent 7: referral routing — target chosen in code (authority levels are a
  // control, not a judgement call); the model only drafts the handover note.
  emit({
    type: "stage_start",
    agent: "agent7_routing",
    label: "Agent 7 — Referral Routing",
    message: "Determining which desk this submission belongs on and drafting the handover briefing…",
  });
  const routingDecision = decideRouting({
    appetiteDecision,
    triggeredAdRules,
    triggeredMcFailures: agent3.triggered_mc_failures,
    stq,
    pricing,
    matchedEvidence,
    surveyFindings,
  });

  // Agent 9: the underwriting memo. It narrates the assessment, and every
  // figure it uses — including the routing *decision* — is fixed by now. It
  // does not read Agent 7's drafted briefing, so the two model calls run
  // concurrently rather than one after the other. Both are fail-soft, and
  // each has its own try/catch, so one failing cannot take the other down.
  emit({
    type: "stage_start",
    agent: "agent9_uw_memo",
    label: "Agent 9 — Underwriting Memo",
    message: "Drafting the file memo: exposure, loss record, appetite position, pricing and subjectivities…",
  });

  const briefingTask = (async (): Promise<RoutingOutput["briefing"]> => {
    try {
      const briefingResult = await runAgent({
        agentName: "agent7_routing",
        systemPrompt: AGENT7_SYSTEM_PROMPT,
        input: JSON.stringify({
          routing_target: routingDecision.targetLabel,
          priority: routingDecision.priority,
          routing_reasons: routingDecision.routingReasons,
          applicant: extraction.applicant_name,
          industry: extraction.industry,
          appetite_decision: appetiteDecision,
          composite_score: compositeScore,
          triggered_ad_rules: triggeredAdRules,
          triggered_mc_failures: agent3.triggered_mc_failures,
          missing_info: extraction.missing_info,
          indicative_premium: pricing.suggested_premium_expected,
          // Fully supported deficiencies only. A referral briefing that leads
          // with an over-read finding sends an underwriter to argue a point the
          // surveyor never made.
          survey_deficiencies: surveyFindings
            .filter((f) => f.severity === "deficiency" && (f.support ?? "supported") === "supported")
            .map((f) => ({ finding: f.finding, page: f.citation?.page ?? null, section: f.citation?.section ?? null })),
        }),
        schema: agent7OutputSchema,
        submissionId,
        runId,
      });
      totalTokens += briefingResult.totalTokens;
      return briefingResult.output;
    } catch (err) {
      // The routing target is already decided and auditable; a failed briefing
      // must not lose it, so the referral stands with the code-derived reasons.
      emit({ type: "stage_error", agent: "agent7_routing", message: `Briefing draft failed: ${String(err)}` });
      return null;
    }
  })();

  const memoTask = (async (): Promise<{ memo: UwMemoOutput; memoText: string } | null> => {
    try {
      const memoResult = await runAgent({
        agentName: "agent9_uw_memo",
        systemPrompt: UW_MEMO_SYSTEM_PROMPT,
        input: buildMemoInput({
          line,
          extraction,
          dimensionScores: agent3.dimension_scores,
          compositeScore,
          appetiteDecision,
          decisionRationale,
          triggeredAdRules,
          triggeredMcFailures: agent3.triggered_mc_failures,
          pricing,
          stq,
          routing: { target: routingDecision.targetLabel, priority: routingDecision.priority, reasons: routingDecision.routingReasons },
          surveyFindings: surveyFindings.map((f) => ({
            finding: f.finding,
            severity: f.severity,
            support: f.support,
            page: f.citation?.page ?? null,
          })),
          lossSummary,
          exposureSummary: sovSummary,
          internalHistoryNotes: internalHistory.notes,
          guidelines,
        }),
        schema: uwMemoSchema,
        submissionId,
        runId,
      });
      totalTokens += memoResult.totalTokens;
      const drafted = memoResult.output;
      return {
        memo: drafted,
        memoText: renderMemoText(drafted, {
          applicantName: extraction.applicant_name,
          lineLabel: line.label,
          decision: appetiteDecision,
          composite: compositeScore,
          submissionId,
        }),
      };
    } catch (err) {
      // A failed memo must not lose the assessment: everything that matters is
      // already computed, and the memo is a rendering of it.
      emit({
        type: "stage_error",
        agent: "agent9_uw_memo",
        message: `Memo could not be drafted (${String(err)}) — the assessment itself is unaffected.`,
      });
      return null;
    }
  })();

  // Neither task can reject — each catches its own failure — so Promise.all
  // here only waits; it cannot turn a soft failure into a hard one.
  const [briefing, memoDraft] = await Promise.all([briefingTask, memoTask]);

  const routing: RoutingOutput = { ...routingDecision, briefing };
  emit({
    type: "stage_complete",
    agent: "agent7_routing",
    label: "Agent 7 — Referral Routing",
    message: `Routed to ${routing.targetLabel} (${routing.priority} priority).`,
    data: routing,
  });

  const memo: UwMemoOutput | null = memoDraft?.memo ?? null;
  const memoText: string | null = memoDraft?.memoText ?? null;
  if (memo) {
    emit({
      type: "stage_complete",
      agent: "agent9_uw_memo",
      label: "Agent 9 — Underwriting Memo",
      message: `Memo drafted — ${memo.subjectivities.length} subjectivity(ies), ${memo.information_still_required.length} outstanding item(s).`,
      data: memo,
    });
  }

  return {
    extraction,
    matchedEvidence,
    // Delta is only computable once this run has a composite to compare.
    internalHistory: withCompositeDelta(internalHistory, compositeScore),
    lossSummary,
    exposureSummary: sovSummary,
    dimensionScores: anchoring.scores,
    scoreAnchors: { anchored: anchoring.anchored, notAnchored: anchoring.notAnchored },
    compositeScore,
    appetiteDecision,
    decisionRationale,
    triggeredAdRules,
    triggeredMcFailures: agent3.triggered_mc_failures,
    pricing,
    brokerQuery,
    stq,
    routing,
    surveyFindings,
    memo,
    memoText,
    totalTokens,
    processingTimeMs: Date.now() - startedAt,
    runId,
    agentMetrics: [
      { agent: "agent1_extraction", duration_ms: agent1Metric.durationMs, tokens: agent1Metric.totalTokens, attempts: agent1Metric.attempts },
      { agent: "agent2_evidence_retrieval", duration_ms: 0, tokens: 0, attempts: 1 },
      { agent: "agent3_risk_scoring", duration_ms: agent3Result.durationMs, tokens: agent3Result.totalTokens, attempts: agent3Result.attempts },
      { agent: "agent4_pricing", duration_ms: 0, tokens: 0, attempts: 1 },
      { agent: "agent5_broker_query", duration_ms: agent5Result.durationMs, tokens: agent5Result.totalTokens, attempts: agent5Result.attempts },
      { agent: "agent6_stq", duration_ms: 0, tokens: 0, attempts: 1 },
      { agent: "agent7_routing", duration_ms: 0, tokens: 0, attempts: 1 },
    ],
  };
}

/**
 * Anchor inputs from the parsed attachments alone. The catastrophe anchor
 * needs the line's region list, which only the Submission-to-Quote layer has,
 * so it is not derived here — that dimension keeps the model's score on this
 * path and is reported as not anchored.
 */
function anchorInputsFromIntake(intake?: SubmissionIntake): AnchorInputs {
  if (!intake) return {};
  const inputs: AnchorInputs = {};

  const loss = lossRunForAgents(intake.lossRuns) as {
    claimCount?: number;
    years?: number[];
    frequencyPerYear?: number | null;
    totalIncurred?: number;
    largestLoss?: { amount: number } | null;
    openCount?: number;
  } | null;
  const sov = sovForAgents(intake.schedules) as {
    locationCount?: number;
    totalTiv?: number;
    sprinkleredCount?: number;
    unsprinkleredCount?: number;
    sprinklerUnknownCount?: number;
  } | null;

  if (loss && typeof loss.claimCount === "number") {
    const total = loss.totalIncurred ?? 0;
    inputs.loss = {
      claimCount: loss.claimCount,
      yearsCovered: Math.max(1, loss.years?.length ?? 1),
      frequencyPerYear: loss.frequencyPerYear ?? null,
      totalIncurred: total,
      tiv: sov?.totalTiv ?? null,
      largestLossSharePct:
        loss.largestLoss && total > 0 ? (loss.largestLoss.amount / total) * 100 : null,
      openCount: loss.openCount ?? 0,
      trend: "insufficient_data",
    };
  }
  if (intake.schedules.length > 0) {
    inputs.schedule = {
      locations: intake.schedules.flatMap((sch) =>
        sch.locations.map((l) => ({ construction: l.construction, occupancy: l.occupancy, tiv: l.tiv }))
      ),
    };
  }
  if (sov && typeof sov.locationCount === "number") {
    inputs.protection = {
      locationCount: sov.locationCount,
      sprinkleredCount: sov.sprinkleredCount ?? 0,
      unsprinkleredCount: sov.unsprinkleredCount ?? 0,
      sprinklerUnknownCount: sov.sprinklerUnknownCount ?? 0,
    };
  }
  return inputs;
}
