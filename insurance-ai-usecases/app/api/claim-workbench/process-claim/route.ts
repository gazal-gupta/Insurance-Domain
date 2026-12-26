import { NextResponse } from "next/server";
import { runFullPipeline } from "@/lib/claim-workbench/agents/fullPipeline";
import { checkAdviceLanguage } from "@/lib/claim-workbench/guardrails";
import { supabaseAdmin } from "@/lib/supabase/server";

export const maxDuration = 300;

function makeClaimRef(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `CLM-${stamp}-${rand}`;
}

export async function POST(request: Request) {
  let rawFnolText: string;
  let photoUrls: string[];
  try {
    const body = await request.json();
    rawFnolText = body.rawFnolText;
    photoUrls = body.photoUrls ?? [];
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (
    !rawFnolText ||
    typeof rawFnolText !== "string" ||
    rawFnolText.trim().length < 20
  ) {
    return NextResponse.json(
      { error: "rawFnolText is required (min 20 characters)" },
      { status: 400 }
    );
  }
  if (
    !Array.isArray(photoUrls) ||
    photoUrls.some((u) => typeof u !== "string" || !/^https?:\/\//.test(u))
  ) {
    return NextResponse.json(
      { error: "photoUrls must be an array of http(s) URLs" },
      { status: 400 }
    );
  }

  const startedAt = Date.now();

  // One fnol_claims row per request, created first so every audit_log row
  // written during the pipeline can reference it.
  const { data: claim, error: insertError } = await supabaseAdmin
    .from("fnol_claims")
    .insert({
      claim_ref: makeClaimRef(),
      status: "New",
      raw_fnol_text: rawFnolText,
    })
    .select("id,claim_ref")
    .single();
  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  try {
    const result = await runFullPipeline(
      claim.id,
      claim.claim_ref,
      rawFnolText,
      photoUrls
    );
    const { extraction, vision, coverage, severity, fraud, subrogation, stp, routing } =
      result;

    if (vision) {
      await supabaseAdmin.from("fnol_photos").insert(
        photoUrls.map((url) => ({
          claim_id: claim.id,
          storage_path: url,
          damage_severity_band: vision.damage_severity_band,
          damage_description: vision.visible_damage_description,
          estimated_repair_bracket: vision.estimated_repair_cost_bracket,
          confidence: vision.confidence,
        }))
      );
    }

    const severityScore =
      (severity.financial_exposure.score +
        severity.injury_severity.score +
        severity.complexity.score +
        severity.reputational.score) /
      4;

    const processingTimeMs = Date.now() - startedAt;
    const { error: updateError } = await supabaseAdmin
      .from("fnol_claims")
      .update({
        claimant_name: extraction.claimant_name,
        policy_number: extraction.policy_number,
        claim_type: extraction.claim_type,
        incident_date: extraction.incident_date,
        coverage_status: coverage.coverage_status,
        severity_band: severity.overall_band,
        severity_score: severityScore,
        reserve_min: severity.reserve_min,
        reserve_recommended: severity.reserve_recommended,
        reserve_max: severity.reserve_max,
        fraud_risk: fraud.fraud_risk,
        fraud_signals: fraud.signals,
        subrogation_potential: subrogation.subrogation_potential,
        recovery_estimate: subrogation.recovery_estimate,
        stp_eligible: stp.stp_eligible,
        stp_failed_criteria: stp.failed_criteria,
        handler_team: routing.handler_team,
        priority: routing.priority,
        reinsurance_required: severity.overall_band === "LARGE LOSS",
        status: "Triaged",
        processing_time_ms: processingTimeMs,
        total_tokens: result.total_tokens,
        total_cost_usd: 0, // Gemini free tier
      })
      .eq("id", claim.id);
    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    // FSMA advice-language guardrail: the letter must inform, not advise or
    // pre-judge coverage/settlement — flag before it's shown as ready to send.
    const adviceCheck = checkAdviceLanguage(result.communication.customer_letter);
    if (adviceCheck.triggered) {
      await supabaseAdmin.from("audit_log").insert({
        claim_id: claim.id,
        agent_name: "guardrail_advice_language",
        input_summary: result.communication.customer_letter.slice(0, 500),
        prompt_sent: "deterministic keyword/pattern screener (no LLM) — FSMA advice-language check",
        model_output: adviceCheck,
        guardrail_triggered: true,
      });
    }

    return NextResponse.json({
      claim_id: claim.id,
      claim_ref: claim.claim_ref,
      status: "Triaged",
      processing_time_ms: processingTimeMs,
      advice_language_check: adviceCheck,
      ...result,
    });
  } catch (err) {
    // Agent failures are already audit-logged by runAgent; surface them.
    return NextResponse.json(
      {
        error: "Pipeline failed",
        detail: String(err),
        claim_id: claim.id,
      },
      { status: 502 }
    );
  }
}
