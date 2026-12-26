import { runAgent } from "@/lib/fraud-workbench/agents/run";
import { runEntityLink, EntityConnectionRow } from "@/lib/fraud-workbench/agents/entity-link";
import {
  buildExtractionPrompt,
  buildAgent2Prompt,
  buildAgent2Schema,
  GenericAgent2Output,
  buildSiuCaseFilePrompt,
  siuCaseFileSchema,
  SiuCaseFile,
} from "@/lib/fraud-workbench/prompts/generic";
import { extractionSchema, ExtractionOutput, FraudLineConfig, AgentMetric, MatchedScenario, RiskBand } from "@/lib/fraud-workbench/lines/types";
import { supabaseAdmin } from "@/lib/supabase/server";

export interface PipelineResult {
  extraction: ExtractionOutput;
  dimensionScores: GenericAgent2Output["dimension_scores"];
  fraudScore: number;
  riskBand: RiskBand;
  overallSummary: string;
  matchedScenarios: MatchedScenario[];
  entityConnections: EntityConnectionRow[];
  ringDetected: boolean;
  connectionCount: number;
  siuCaseFile: SiuCaseFile | null;
  totalTokens: number;
  processingTimeMs: number;
  agentMetrics: AgentMetric[];
}

export function computeRiskBand(fraudScore: number): RiskBand {
  if (fraudScore >= 75) return "CRITICAL";
  if (fraudScore >= 50) return "HIGH";
  if (fraudScore >= 25) return "MEDIUM";
  return "LOW";
}

// Orchestrates the 5-agent fraud pipeline against a FraudLineConfig, per
// UC3_SPEC.md section 4 and UC3_BUILD_PROMPTS.md Phase 3: Agent 1 (LLM) →
// Agent 2 (LLM) → [Agent 3, Agent 4 — both deterministic, no LLM] → Agent 5
// (LLM, only if risk_band >= MEDIUM). claimId must already exist (the
// caller inserts a placeholder fraud_claims row first) so every
// fraud_audit_log row and entity-link query can reference the real id from
// the start — see app/api/fraud-workbench/process-claim/route.ts.
export async function runFraudPipeline(
  line: FraudLineConfig,
  claimId: number,
  narrative: string
): Promise<PipelineResult> {
  const startedAt = Date.now();
  let totalTokens = 0;

  // Agent 1: extraction
  const agent1Result = await runAgent({
    agentName: "agent1_extraction",
    systemPrompt: buildExtractionPrompt(line),
    input: narrative,
    schema: extractionSchema,
    claimId,
  });
  totalTokens += agent1Result.totalTokens;
  const extraction = agent1Result.output;

  // Agent 2: dimension scoring (every dimension carries a required quote —
  // see lines/types.ts dimensionScoreSchema)
  const agent2Result = await runAgent({
    agentName: "agent2_dimension_scorer",
    systemPrompt: buildAgent2Prompt(line),
    input: JSON.stringify({ narrative, extraction }),
    schema: buildAgent2Schema(line),
    claimId,
  });
  totalTokens += agent2Result.totalTokens;
  const agent2 = agent2Result.output as GenericAgent2Output;

  let fraudScore = 0;
  for (const [dim, cfg] of Object.entries(line.dimensions)) {
    const ds = agent2.dimension_scores[dim];
    if (ds) fraudScore += ds.score * cfg.weight;
  }
  fraudScore = Math.round(fraudScore);
  const riskBand = computeRiskBand(fraudScore);

  // Agent 3: entity link — deterministic, no LLM call
  const entityLinkResult = await runEntityLink(line.id, claimId, extraction.entities);
  if (entityLinkResult.connections.length > 0) {
    await supabaseAdmin.from("fraud_entity_connections").insert(
      entityLinkResult.connections.map((c) => ({
        claim_id: claimId,
        entity_type: c.entity_type,
        entity_value: c.entity_value,
        connected_claim_ids: c.connected_claim_ids,
        is_ring: c.is_ring,
      }))
    );
  }

  // Agent 4: scenario matcher — deterministic, no LLM call
  const archetypes = await line.loadScenarioLibrary();
  const matchedScenarios = line.matchScenarios(extraction.entities, narrative, archetypes);

  // Agent 5: SIU case file — only if risk_band >= MEDIUM (spec section 4)
  let siuCaseFile: SiuCaseFile | null = null;
  let agent5Metric: AgentMetric | null = null;
  if (riskBand !== "LOW") {
    const agent5Input = JSON.stringify({
      narrative,
      extraction,
      dimension_scores: agent2.dimension_scores,
      fraud_score: fraudScore,
      risk_band: riskBand,
      entity_connections: entityLinkResult.connections,
      ring_detected: entityLinkResult.ringDetected,
      matched_scenarios: matchedScenarios,
    });
    const agent5Result = await runAgent({
      agentName: "agent5_siu_case_file",
      systemPrompt: buildSiuCaseFilePrompt(line),
      input: agent5Input,
      schema: siuCaseFileSchema,
      claimId,
    });
    totalTokens += agent5Result.totalTokens;
    siuCaseFile = agent5Result.output;
    agent5Metric = { agent: "agent5_siu_case_file", duration_ms: agent5Result.durationMs, tokens: agent5Result.totalTokens, attempts: agent5Result.attempts };
  }

  return {
    extraction,
    dimensionScores: agent2.dimension_scores,
    fraudScore,
    riskBand,
    overallSummary: agent2.overall_summary,
    matchedScenarios,
    entityConnections: entityLinkResult.connections,
    ringDetected: entityLinkResult.ringDetected,
    connectionCount: entityLinkResult.connectionCount,
    siuCaseFile,
    totalTokens,
    processingTimeMs: Date.now() - startedAt,
    agentMetrics: [
      { agent: "agent1_extraction", duration_ms: agent1Result.durationMs, tokens: agent1Result.totalTokens, attempts: agent1Result.attempts },
      { agent: "agent2_dimension_scorer", duration_ms: agent2Result.durationMs, tokens: agent2Result.totalTokens, attempts: agent2Result.attempts },
      { agent: "agent3_entity_link", duration_ms: 0, tokens: 0, attempts: 1 },
      { agent: "agent4_scenario_matcher", duration_ms: 0, tokens: 0, attempts: 1 },
      ...(agent5Metric ? [agent5Metric] : []),
    ],
  };
}

// Lightweight scoring path used by the backtest panel (UC3_SPEC.md section
// 7): runs only Agent 1 + Agent 2 — the two agents that determine
// risk_band — against a gold-set narrative with claimId null, so backtest
// runs never write fraud_entity_connections rows or pollute a line's real
// claim history with fictional entity overlaps.
export async function runBacktestScore(
  line: FraudLineConfig,
  narrative: string
): Promise<{ fraudScore: number; riskBand: RiskBand }> {
  const agent1Result = await runAgent({
    agentName: "agent1_extraction",
    systemPrompt: buildExtractionPrompt(line),
    input: narrative,
    schema: extractionSchema,
    claimId: null,
  });
  const extraction = agent1Result.output;

  const agent2Result = await runAgent({
    agentName: "agent2_dimension_scorer",
    systemPrompt: buildAgent2Prompt(line),
    input: JSON.stringify({ narrative, extraction }),
    schema: buildAgent2Schema(line),
    claimId: null,
  });
  const agent2 = agent2Result.output as GenericAgent2Output;

  let fraudScore = 0;
  for (const [dim, cfg] of Object.entries(line.dimensions)) {
    const ds = agent2.dimension_scores[dim];
    if (ds) fraudScore += ds.score * cfg.weight;
  }
  fraudScore = Math.round(fraudScore);

  return { fraudScore, riskBand: computeRiskBand(fraudScore) };
}
