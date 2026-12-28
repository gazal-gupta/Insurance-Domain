import { NextResponse } from "next/server";
import { runTriagePipeline } from "@/lib/claim-workbench/agents/pipeline";
import { supabaseAdmin } from "@/lib/supabase/server";

export const maxDuration = 120;

function makeClaimRef(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `CLM-${stamp}-${rand}`;
}

export async function POST(request: Request) {
  let fnolText: string;
  try {
    const body = await request.json();
    fnolText = body.fnolText;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!fnolText || typeof fnolText !== "string" || fnolText.trim().length < 20) {
    return NextResponse.json(
      { error: "fnolText is required (min 20 characters)" },
      { status: 400 }
    );
  }

  const startedAt = Date.now();

  // Create the claim row first so audit_log entries can reference it.
  const { data: claim, error: insertError } = await supabaseAdmin
    .from("fnol_claims")
    .insert({
      claim_ref: makeClaimRef(),
      status: "New",
      raw_fnol_text: fnolText,
    })
    .select("id,claim_ref")
    .single();
  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  try {
    const result = await runTriagePipeline(claim.id, fnolText);
    const { extraction, coverage, severity, fraud, stp } = result;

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
        stp_eligible: stp.stp_eligible,
        stp_failed_criteria: stp.failed_criteria,
        status: "Triaged",
        processing_time_ms: processingTimeMs,
        total_tokens: result.totalTokens,
        total_cost_usd: 0, // Gemini free tier
      })
      .eq("id", claim.id);
    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({
      claim_id: claim.id,
      claim_ref: claim.claim_ref,
      status: "Triaged",
      processing_time_ms: processingTimeMs,
      total_tokens: result.totalTokens,
      extraction,
      coverage,
      severity,
      fraud,
      stp,
    });
  } catch (err) {
    // Agent failures are already audit-logged by runAgent; surface them.
    return NextResponse.json(
      { error: "Triage pipeline failed", detail: String(err), claim_id: claim.id },
      { status: 502 }
    );
  }
}
