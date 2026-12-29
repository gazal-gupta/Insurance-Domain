import { runAgent, ImageInput } from "@/lib/claim-workbench/agents/run";
import { evaluateStp } from "@/lib/claim-workbench/agents/stp";
import { checkVulnerability } from "@/lib/claim-workbench/guardrails";
import { loadRuleFile } from "@/lib/claim-workbench/rules";
import { supabaseAdmin } from "@/lib/supabase/server";
import {
  AGENT1_SYSTEM_PROMPT,
  agent1OutputSchema,
  Agent1Output,
} from "@/lib/claim-workbench/prompts/agent1_extraction";
import {
  AGENT1B_SYSTEM_PROMPT,
  agent1bOutputSchema,
  Agent1bOutput,
} from "@/lib/claim-workbench/prompts/agent1b_vision";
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
import {
  AGENT5_SYSTEM_PROMPT,
  agent5OutputSchema,
  Agent5Output,
} from "@/lib/claim-workbench/prompts/agent5_subrogation";
import {
  AGENT6_SYSTEM_PROMPT,
  agent6OutputSchema,
  Agent6Output,
} from "@/lib/claim-workbench/prompts/agent6_reserve";
import { Agent7Output } from "@/lib/claim-workbench/prompts/agent7_stp";
import {
  AGENT8_SYSTEM_PROMPT,
  agent8OutputSchema,
  Agent8Output,
} from "@/lib/claim-workbench/prompts/agent8_routing";
import {
  AGENT9_SYSTEM_PROMPT,
  agent9OutputSchema,
  Agent9Output,
} from "@/lib/claim-workbench/prompts/agent9_communication";

export interface AgentMetric {
  agent: string;
  duration_ms: number;
  tokens: number;
  attempts: number;
}

export interface FullPipelineResult {
  extraction: Agent1Output;
  vision: Agent1bOutput | null;
  coverage: Agent2Output;
  severity: Agent3Output;
  fraud: Agent4Output;
  subrogation: Agent5Output;
  reserve_adequacy: Agent6Output;
  stp: Agent7Output;
  routing: Agent8Output;
  communication: Agent9Output;
  vulnerability_screen: { triggered: boolean; matches: string[] };
  agent_metrics: AgentMetric[];
  total_tokens: number;
}

async function fetchImage(url: string): Promise<ImageInput> {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`Failed to fetch photo ${url}: HTTP ${res.status}`);
  const mimeType = res.headers.get("content-type") ?? "image/jpeg";
  const base64 = Buffer.from(await res.arrayBuffer()).toString("base64");
  return { base64, mimeType };
}

// Portfolio comparables for Agent 6, queried from previously processed claims.
async function portfolioSummary(
  claimId: number,
  claimType: string | null,
  severityBand: string
): Promise<string> {
  const none =
    "PORTFOLIO COMPARABLES: none available (no previously processed claims of this type and severity band).";
  const describe = (n: number, avg: number, min: number, max: number) =>
    `PORTFOLIO COMPARABLES (${n} claims, type=${claimType ?? "any"}, band=${severityBand}): average recommended reserve £${avg.toFixed(0)}, range £${min} to £${max}.`;

  // One aggregate row from the database rather than every comparable reserve.
  const { data: agg, error: aggError } = await supabaseAdmin
    .rpc("fnol_reserve_comparables", {
      p_claim_id: claimId,
      p_severity_band: severityBand,
      p_claim_type: claimType,
    })
    .maybeSingle<{ n: number; avg_reserve: number | null; min_reserve: number | null; max_reserve: number | null }>();
  if (!aggError && agg) {
    const n = Number(agg.n);
    if (n === 0) return none;
    return describe(n, Number(agg.avg_reserve), Number(agg.min_reserve), Number(agg.max_reserve));
  }

  // Fallback when the aggregate function is not deployed: the original
  // row-by-row computation, folded in a loop (spreading a large array into
  // Math.min/Math.max overflows the call stack).
  let query = supabaseAdmin
    .from("fnol_claims")
    .select("reserve_recommended")
    .neq("id", claimId)
    .eq("severity_band", severityBand)
    .not("reserve_recommended", "is", null);
  if (claimType) query = query.eq("claim_type", claimType);
  const { data } = await query;
  const rows = data ?? [];
  if (rows.length === 0) return none;
  let sum = 0;
  let min = Infinity;
  let max = -Infinity;
  for (const r of rows) {
    const v = Number(r.reserve_recommended);
    sum += v;
    if (v < min) min = v;
    if (v > max) max = v;
  }
  return describe(rows.length, sum / rows.length, min, max);
}

// Runs the full Agent 1-9 pipeline for one claim, respecting the dependency
// graph from Claude.md section 4:
//   1 → 1b (photos only) → [2, 3, 4 in parallel] → 7 (rule engine) →
//   [5, 6 in parallel] → 8 → 9
export async function runFullPipeline(
  claimId: number,
  claimRef: string,
  rawFnolText: string,
  photoUrls: string[]
): Promise<FullPipelineResult> {
  const metrics: AgentMetric[] = [];
  const track = <T>(agent: string, r: { output: T; totalTokens: number; durationMs: number; attempts: number }): T => {
    metrics.push({ agent, duration_ms: r.durationMs, tokens: r.totalTokens, attempts: r.attempts });
    return r.output;
  };

  // Agent 1 — FNOL extraction
  const extraction = track(
    "agent1_extraction",
    await runAgent({
      agentName: "agent1_extraction",
      systemPrompt: AGENT1_SYSTEM_PROMPT,
      input: rawFnolText,
      schema: agent1OutputSchema,
      claimId,
    })
  );
  const extractionJson = JSON.stringify(extraction, null, 2);

  const [coverageRules, triageRules, fraudScenarios] = await Promise.all([
    loadRuleFile("coverage_rules.txt"),
    loadRuleFile("triage_rules.txt"),
    loadRuleFile("fraud_scenarios.txt"),
  ]);

  // Agent 1b (vision, only when photos are provided) feeds Agent 3 alone, so
  // the 1b → 3 chain runs alongside Agents 2 and 4 instead of making them
  // wait for a photo assessment neither of them reads.
  const severityChain = (async () => {
    let visionResult: Awaited<ReturnType<typeof runAgent<Agent1bOutput>>> | null = null;
    if (photoUrls.length > 0) {
      const images = await Promise.all(photoUrls.map(fetchImage));
      visionResult = await runAgent({
        agentName: "agent1b_vision",
        systemPrompt: AGENT1B_SYSTEM_PROMPT,
        input: `Assess the damage visible in the attached photo(s). Claim context:\n${extractionJson}`,
        images,
        schema: agent1bOutputSchema,
        claimId,
      });
    }
    const visionJson = visionResult
      ? JSON.stringify(visionResult.output, null, 2)
      : "none provided";
    const severityResult = await runAgent({
      agentName: "agent3_severity",
      systemPrompt: AGENT3_SYSTEM_PROMPT,
      input: `EXTRACTED FNOL FACTS:\n${extractionJson}\n\nPHOTO DAMAGE ASSESSMENT:\n${visionJson}\n\nTRIAGE RULES DOCUMENT:\n${triageRules}`,
      schema: agent3OutputSchema,
      claimId,
    });
    return { visionResult, severityResult };
  })();

  const [r2, { visionResult, severityResult: r3 }, r4] = await Promise.all([
    runAgent({
      agentName: "agent2_coverage",
      systemPrompt: AGENT2_SYSTEM_PROMPT,
      input: `EXTRACTED FNOL FACTS:\n${extractionJson}\n\nCOVERAGE RULES DOCUMENT:\n${coverageRules}`,
      schema: agent2OutputSchema,
      claimId,
    }),
    severityChain,
    runAgent({
      agentName: "agent4_fraud",
      systemPrompt: AGENT4_SYSTEM_PROMPT,
      input: `RAW FNOL TEXT:\n${rawFnolText}\n\nEXTRACTED FNOL FACTS:\n${extractionJson}\n\nFRAUD SCENARIOS DOCUMENT:\n${fraudScenarios}`,
      schema: agent4OutputSchema,
      claimId,
    }),
  ]);
  // Metrics stay in the same order as before (1b, 2, 3, 4).
  const vision: Agent1bOutput | null = visionResult
    ? track("agent1b_vision", visionResult)
    : null;
  const coverage = track("agent2_coverage", r2);
  const severity = track("agent3_severity", r3);
  const fraud = track("agent4_fraud", r4);

  // Agent 7 — deterministic STP rule engine (no LLM)
  const stpStart = Date.now();
  const stp = evaluateStp(extraction, coverage, severity, fraud);
  const stpDuration = Date.now() - stpStart;
  await supabaseAdmin.from("audit_log").insert({
    claim_id: claimId,
    agent_name: "agent7_stp",
    input_summary: "outputs of agents 1-4",
    prompt_sent: "deterministic rule engine (no LLM) — 7 STP criteria",
    model_output: stp,
    guardrail_triggered: false,
    duration_ms: stpDuration,
    tokens: 0,
    cost_usd: 0,
  });
  metrics.push({
    agent: "agent7_stp",
    duration_ms: stpDuration,
    tokens: 0,
    attempts: 1,
  });

  // Agents 5 and 6 — subrogation needs 1+2, reserve adequacy needs 3+portfolio
  const portfolio = await portfolioSummary(
    claimId,
    extraction.claim_type,
    severity.overall_band
  );
  const [r5, r6] = await Promise.all([
    runAgent({
      agentName: "agent5_subrogation",
      systemPrompt: AGENT5_SYSTEM_PROMPT,
      input: `EXTRACTED FNOL FACTS:\n${extractionJson}\n\nCOVERAGE REVIEW:\n${JSON.stringify(coverage, null, 2)}`,
      schema: agent5OutputSchema,
      claimId,
    }),
    runAgent({
      agentName: "agent6_reserve",
      systemPrompt: AGENT6_SYSTEM_PROMPT,
      input: `SEVERITY TRIAGE OUTPUT:\n${JSON.stringify(severity, null, 2)}\n\n${portfolio}`,
      schema: agent6OutputSchema,
      claimId,
    }),
  ]);
  const subrogation = track("agent5_subrogation", r5);
  const reserveAdequacy = track("agent6_reserve", r6);

  const allUpstream = JSON.stringify(
    { extraction, vision, coverage, severity, fraud, subrogation, reserve_adequacy: reserveAdequacy, stp },
    null,
    2
  );

  // Agent 8 — handler routing
  const routingRaw = track(
    "agent8_routing",
    await runAgent({
      agentName: "agent8_routing",
      systemPrompt: AGENT8_SYSTEM_PROMPT,
      input: `ALL UPSTREAM AGENT OUTPUTS:\n${allUpstream}`,
      schema: agent8OutputSchema,
      claimId,
    })
  );

  // Guardrail (Claude.md section 8): vulnerable-customer screener over the
  // raw FNOL text. If triggered, force a human handler team regardless of
  // what the routing agent or STP decided — bereavement/hardship/capacity
  // cases never go to Fast Track.
  const vulnerabilityScreen = checkVulnerability(rawFnolText);
  const routing: Agent8Output = vulnerabilityScreen.triggered
    ? {
        ...routingRaw,
        handler_team:
          routingRaw.handler_team === "Fast Track" ? "Motor Team" : routingRaw.handler_team,
        priority: routingRaw.priority === "P3" ? "P2" : routingRaw.priority,
        briefing: [
          `VULNERABLE CUSTOMER GUARDRAIL: routed to a human handler regardless of STP/AI routing — matched: ${vulnerabilityScreen.matches.join(", ")}`,
          ...routingRaw.briefing,
        ].slice(0, 6) as Agent8Output["briefing"],
      }
    : routingRaw;
  if (vulnerabilityScreen.triggered) {
    await supabaseAdmin.from("audit_log").insert({
      claim_id: claimId,
      agent_name: "guardrail_vulnerability_screen",
      input_summary: rawFnolText.slice(0, 500),
      prompt_sent: "deterministic keyword/pattern screener (no LLM) — Consumer Duty vulnerable-customer check",
      model_output: vulnerabilityScreen,
      guardrail_triggered: true,
    });
  }

  // Agent 9 — customer letter + internal briefing
  const communication = track(
    "agent9_communication",
    await runAgent({
      agentName: "agent9_communication",
      systemPrompt: AGENT9_SYSTEM_PROMPT,
      input: `CLAIM REFERENCE: ${claimRef}\n\nRAW FNOL TEXT:\n${rawFnolText}\n\nALL UPSTREAM AGENT OUTPUTS:\n${allUpstream}\n\nHANDLER ROUTING:\n${JSON.stringify(routing, null, 2)}`,
      schema: agent9OutputSchema,
      claimId,
    })
  );

  return {
    extraction,
    vision,
    coverage,
    severity,
    fraud,
    subrogation,
    reserve_adequacy: reserveAdequacy,
    stp,
    routing,
    communication,
    vulnerability_screen: vulnerabilityScreen,
    agent_metrics: metrics,
    total_tokens: metrics.reduce((a, m) => a + m.tokens, 0),
  };
}
