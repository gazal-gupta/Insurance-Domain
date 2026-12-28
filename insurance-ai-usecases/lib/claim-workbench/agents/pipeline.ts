import { runAgent } from "@/lib/claim-workbench/agents/run";
import { evaluateStp } from "@/lib/claim-workbench/agents/stp";
import { loadRuleFile } from "@/lib/claim-workbench/rules";
import { supabaseAdmin } from "@/lib/supabase/server";
import {
  AGENT1_SYSTEM_PROMPT,
  agent1OutputSchema,
  Agent1Output,
} from "@/lib/claim-workbench/prompts/agent1_extraction";
import {
  AGENT2_SYSTEM_PROMPT,
  agent2OutputSchema,
  Agent2Output,
} from "@/lib/claim-workbench/prompts/agent2_coverage";
import {
  AGENT3_SYSTEM_PROMPT,
  agent3OutputSchema,
  Agent3Output,
} from "@/lib/claim-workbench/prompts/agent3_severity";
import {
  AGENT4_SYSTEM_PROMPT,
  agent4OutputSchema,
  Agent4Output,
} from "@/lib/claim-workbench/prompts/agent4_fraud";
import { Agent7Output } from "@/lib/claim-workbench/prompts/agent7_stp";

export interface PipelineResult {
  extraction: Agent1Output;
  coverage: Agent2Output;
  severity: Agent3Output;
  fraud: Agent4Output;
  stp: Agent7Output;
  totalTokens: number;
}

// Runs Agents 1 → (2, 3, 4 in parallel) → 7 (STP rule engine) for one claim.
export async function runTriagePipeline(
  claimId: number,
  fnolText: string
): Promise<PipelineResult> {
  const a1 = await runAgent({
    agentName: "agent1_extraction",
    systemPrompt: AGENT1_SYSTEM_PROMPT,
    input: fnolText,
    schema: agent1OutputSchema,
    claimId,
  });
  const extractionJson = JSON.stringify(a1.output, null, 2);

  const [coverageRules, triageRules, fraudScenarios] = await Promise.all([
    loadRuleFile("coverage_rules.txt"),
    loadRuleFile("triage_rules.txt"),
    loadRuleFile("fraud_scenarios.txt"),
  ]);

  const [a2, a3, a4] = await Promise.all([
    runAgent({
      agentName: "agent2_coverage",
      systemPrompt: AGENT2_SYSTEM_PROMPT,
      input: `EXTRACTED FNOL FACTS:\n${extractionJson}\n\nCOVERAGE RULES DOCUMENT:\n${coverageRules}`,
      schema: agent2OutputSchema,
      claimId,
    }),
    runAgent({
      agentName: "agent3_severity",
      systemPrompt: AGENT3_SYSTEM_PROMPT,
      input: `EXTRACTED FNOL FACTS:\n${extractionJson}\n\nPHOTO DAMAGE ASSESSMENT: none provided\n\nTRIAGE RULES DOCUMENT:\n${triageRules}`,
      schema: agent3OutputSchema,
      claimId,
    }),
    runAgent({
      agentName: "agent4_fraud",
      systemPrompt: AGENT4_SYSTEM_PROMPT,
      input: `RAW FNOL TEXT:\n${fnolText}\n\nEXTRACTED FNOL FACTS:\n${extractionJson}\n\nFRAUD SCENARIOS DOCUMENT:\n${fraudScenarios}`,
      schema: agent4OutputSchema,
      claimId,
    }),
  ]);

  const stp = evaluateStp(a1.output, a2.output, a3.output, a4.output);
  await supabaseAdmin.from("audit_log").insert({
    claim_id: claimId,
    agent_name: "agent7_stp",
    input_summary: "outputs of agents 1-4",
    prompt_sent: "deterministic rule engine (no LLM) — 7 STP criteria",
    model_output: stp,
    guardrail_triggered: false,
  });

  return {
    extraction: a1.output,
    coverage: a2.output,
    severity: a3.output,
    fraud: a4.output,
    stp,
    totalTokens: a1.totalTokens + a2.totalTokens + a3.totalTokens + a4.totalTokens,
  };
}
