import { randomUUID } from "crypto";
import { runAgent } from "@/lib/underwriting-workbench/agents/run";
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
  dimensionScores: GenericAgent3Output["dimension_scores"];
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
  totalTokens: number;
  processingTimeMs: number;
  agentMetrics: AgentMetric[];
  /** Correlation id for this run's audit rows. */
  runId: string;
}

function computeCompositeAndDecision(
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

  // AD-* triggers and two-or-more MC failures always force Decline,
  // regardless of composite score. This authoritative decision logic lives
  // in code, not the model, so a single bad LLM call can't silently
  // downgrade a Decline case to Accept.
  if (adRules.length > 0 || agent3.triggered_mc_failures.length >= 2) {
    const rules = [...adRules, ...agent3.triggered_mc_failures];
    return {
      compositeScore: composite,
      appetiteDecision: "Decline",
      decisionRationale: `Auto-decline: triggered rule(s) ${rules.join(", ")}. Refer to CUO for exception if this is believed to be in error.`,
      triggeredAdRules: adRules,
    };
  }

  if (composite >= 80) {
    return { compositeScore: composite, appetiteDecision: "Accept", decisionRationale: agent3.overall_rationale, triggeredAdRules: adRules };
  }
  if (composite >= 40) {
    return { compositeScore: composite, appetiteDecision: "Refer", decisionRationale: agent3.overall_rationale, triggeredAdRules: adRules };
  }
  return {
    compositeScore: composite,
    appetiteDecision: "Decline",
    decisionRationale: `Composite score ${composite} is below the Decline threshold. ${agent3.overall_rationale}`,
    triggeredAdRules: adRules,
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
  precomputedExtraction?: ExtractionOutput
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
      systemPrompt: buildAgent3Prompt(line, surveyFindings.length > 0, internalHistory.priorCount > 0),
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
  const agent3 = agent3Result.output as GenericAgent3Output;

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

  let briefing: RoutingOutput["briefing"] = null;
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
    briefing = briefingResult.output;
  } catch (err) {
    // The routing target is already decided and auditable; a failed briefing
    // must not lose it, so the referral stands with the code-derived reasons.
    emit({ type: "stage_error", agent: "agent7_routing", message: `Briefing draft failed: ${String(err)}` });
  }

  const routing: RoutingOutput = { ...routingDecision, briefing };
  emit({
    type: "stage_complete",
    agent: "agent7_routing",
    label: "Agent 7 — Referral Routing",
    message: `Routed to ${routing.targetLabel} (${routing.priority} priority).`,
    data: routing,
  });

  // Agent 5: broker query drafter
  emit({
    type: "stage_start",
    agent: "agent5_broker_query",
    label: "Agent 5 — Broker Query Drafter",
    message: "Drafting a follow-up email requesting any missing underwriting information…",
  });
  let agent5Result;
  try {
    agent5Result = await runAgent({
      agentName: "agent5_broker_query",
      systemPrompt: AGENT5_SYSTEM_PROMPT,
      input: JSON.stringify({ applicant_name: extraction.applicant_name, missing_info: extraction.missing_info }),
      schema: agent5OutputSchema,
      submissionId,
      runId,
    });
  } catch (err) {
    emit({ type: "stage_error", agent: "agent5_broker_query", message: String(err) });
    throw err;
  }
  totalTokens += agent5Result.totalTokens;
  const brokerQuery = agent5Result.output;
  emit({
    type: "stage_complete",
    agent: "agent5_broker_query",
    label: "Agent 5 — Broker Query Drafter",
    message: extraction.missing_info.length > 0 ? "Broker follow-up email drafted." : "No follow-up needed — confirmation email drafted.",
    data: brokerQuery,
  });

  return {
    extraction,
    matchedEvidence,
    // Delta is only computable once this run has a composite to compare.
    internalHistory: withCompositeDelta(internalHistory, compositeScore),
    dimensionScores: agent3.dimension_scores,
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
