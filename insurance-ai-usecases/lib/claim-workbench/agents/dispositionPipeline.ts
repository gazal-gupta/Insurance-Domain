import { runAgent } from "@/lib/claim-workbench/agents/run";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { AgentMetric } from "@/lib/claim-workbench/agents/fullPipeline";
import {
  AGENT10_SYSTEM_PROMPT,
  agent10OutputSchema,
  Agent10Output,
} from "@/lib/claim-workbench/prompts/agent10_litigation";
import {
  AGENT11_SYSTEM_PROMPT,
  agent11OutputSchema,
  Agent11Output,
} from "@/lib/claim-workbench/prompts/agent11_settlement";
import {
  AGENT12_SYSTEM_PROMPT,
  agent12OutputSchema,
  Agent12Output,
} from "@/lib/claim-workbench/prompts/agent12_reserve_review";
import {
  AGENT13_SYSTEM_PROMPT,
  agent13OutputSchema,
  Agent13Output,
} from "@/lib/claim-workbench/prompts/agent13_payment";

export interface DispositionResult {
  litigation: Agent10Output;
  settlement: Agent11Output;
  reserve_review: Agent12Output;
  payment: Agent13Output;
  payment_request_id: number | null;
  agent_metrics: AgentMetric[];
  total_tokens: number;
}

// The triage snapshot the disposition phase reasons over. Read back from
// fnol_claims rather than re-run, so disposition can be triggered days
// after triage without re-processing the FNOL.
export interface TriageSnapshot {
  claim_ref: string;
  raw_fnol_text: string | null;
  claimant_name: string | null;
  claim_type: string | null;
  coverage_status: string | null;
  severity_band: string | null;
  severity_score: number | null;
  reserve_recommended: number | null;
  fraud_risk: string | null;
  fraud_signals: unknown;
  subrogation_potential: string | null;
  recovery_estimate: number | null;
  handler_team: string | null;
  priority: string | null;
}

// Post-triage disposition phase (agents 10-13). Runs sequentially because
// each stage genuinely depends on the previous one: litigation risk widens
// the settlement range, settlement drives the reserve revision, and the
// payment recommendation needs all three plus coverage/fraud. A handler
// triggers this later in the claim lifecycle, not at FNOL.
export async function runDispositionPipeline(
  claimId: number,
  triage: TriageSnapshot
): Promise<DispositionResult> {
  const metrics: AgentMetric[] = [];
  const track = <T>(
    agent: string,
    r: { output: T; totalTokens: number; durationMs: number; attempts: number }
  ): T => {
    metrics.push({
      agent,
      duration_ms: r.durationMs,
      tokens: r.totalTokens,
      attempts: r.attempts,
    });
    return r.output;
  };

  const triageJson = JSON.stringify(triage, null, 2);

  // Agent 10 — litigation propensity
  const litigation = track(
    "agent10_litigation",
    await runAgent({
      agentName: "agent10_litigation",
      systemPrompt: AGENT10_SYSTEM_PROMPT,
      input: `RAW FNOL TEXT:\n${triage.raw_fnol_text ?? "(not available)"}\n\nTRIAGE OUTPUTS:\n${triageJson}`,
      schema: agent10OutputSchema,
      claimId,
    })
  );

  // Agent 11 — settlement recommendation (internal only; deliberately
  // never fed into Agent 9's customer letter)
  const settlement = track(
    "agent11_settlement",
    await runAgent({
      agentName: "agent11_settlement",
      systemPrompt: AGENT11_SYSTEM_PROMPT,
      input: `TRIAGE OUTPUTS:\n${triageJson}\n\nLITIGATION PROPENSITY:\n${JSON.stringify(litigation, null, 2)}`,
      schema: agent11OutputSchema,
      claimId,
    })
  );

  // Agent 12 — reserve review in light of litigation + settlement
  const reserveReview = track(
    "agent12_reserve_review",
    await runAgent({
      agentName: "agent12_reserve_review",
      systemPrompt: AGENT12_SYSTEM_PROMPT,
      input: `TRIAGE OUTPUTS:\n${triageJson}\n\nLITIGATION PROPENSITY:\n${JSON.stringify(litigation, null, 2)}\n\nSETTLEMENT RECOMMENDATION:\n${JSON.stringify(settlement, null, 2)}`,
      schema: agent12OutputSchema,
      claimId,
    })
  );

  // Agent 13 — payment recommendation (never an authorisation)
  const payment = track(
    "agent13_payment",
    await runAgent({
      agentName: "agent13_payment",
      systemPrompt: AGENT13_SYSTEM_PROMPT,
      input: `TRIAGE OUTPUTS:\n${triageJson}\n\nLITIGATION PROPENSITY:\n${JSON.stringify(litigation, null, 2)}\n\nSETTLEMENT RECOMMENDATION:\n${JSON.stringify(settlement, null, 2)}\n\nREVISED RESERVE:\n${JSON.stringify(reserveReview, null, 2)}`,
      schema: agent13OutputSchema,
      claimId,
    })
  );

  // Guardrail enforced in code, not left to the model: a payment request is
  // only ever created when coverage is confirmed, fraud risk is LOW, and a
  // settlement figure exists — and it always lands as 'Pending Approval'.
  const eligibleForPayment =
    payment.recommend_payment &&
    triage.coverage_status === "covered" &&
    triage.fraud_risk === "LOW" &&
    settlement.settlement_recommended != null &&
    payment.amount != null &&
    payment.amount > 0 &&
    !!payment.payee;

  let paymentRequestId: number | null = null;
  if (eligibleForPayment) {
    const { data } = await supabaseAdmin
      .from("payment_requests")
      .insert({
        claim_id: claimId,
        amount: payment.amount,
        payee: payment.payee,
        payment_type: payment.payment_type,
        reason: payment.reason,
        status: "Pending Approval",
      })
      .select("id")
      .single();
    paymentRequestId = data?.id ?? null;
  } else if (payment.recommend_payment) {
    // The model recommended a payment the code-level guardrail refused.
    // Log it as a guardrail event so the disagreement is visible in audit.
    await supabaseAdmin.from("audit_log").insert({
      claim_id: claimId,
      agent_name: "guardrail_payment_eligibility",
      input_summary: `coverage=${triage.coverage_status} fraud=${triage.fraud_risk} settlement=${settlement.settlement_recommended} amount=${payment.amount} payee=${payment.payee}`,
      prompt_sent:
        "deterministic payment eligibility gate (no LLM) — coverage must be 'covered', fraud_risk 'LOW', settlement figure and payee present",
      model_output: {
        blocked: true,
        agent_recommendation: payment,
      },
      guardrail_triggered: true,
    });
  }

  return {
    litigation,
    settlement,
    reserve_review: reserveReview,
    payment,
    payment_request_id: paymentRequestId,
    agent_metrics: metrics,
    total_tokens: metrics.reduce((a, m) => a + m.tokens, 0),
  };
}
