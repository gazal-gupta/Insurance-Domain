import { NextResponse } from "next/server";
import { runFraudPipeline } from "@/lib/fraud-workbench/agents/pipeline";
import { indexClaimEntities } from "@/lib/fraud-workbench/agents/entity-link";
import { getLine } from "@/lib/fraud-workbench/lines/registry";
import { supabaseAdmin } from "@/lib/supabase/server";

export const maxDuration = 300;

function makeClaimRef(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `FRD-${stamp}-${rand}`;
}

export async function POST(request: Request) {
  let line: string;
  let narrative: string;
  try {
    const body = await request.json();
    line = body.line;
    narrative = body.narrative;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!narrative || typeof narrative !== "string" || narrative.trim().length < 20) {
    return NextResponse.json({ error: "narrative is required (min 20 characters)" }, { status: 400 });
  }
  if (!line || typeof line !== "string") {
    return NextResponse.json({ error: "line is required" }, { status: 400 });
  }

  let lineConfig;
  try {
    lineConfig = getLine(line);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 400 });
  }

  const startedAt = Date.now();

  // One fraud_claims row created first so every fraud_audit_log row and
  // entity-link query written during the pipeline can reference it.
  const { data: claim, error: insertError } = await supabaseAdmin
    .from("fraud_claims")
    .insert({
      product_line: lineConfig.id,
      claim_ref: makeClaimRef(),
      claim_narrative: narrative,
      status: "Open",
    })
    .select("id,claim_ref")
    .single();
  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  try {
    const result = await runFraudPipeline(lineConfig, claim.id, narrative);

    const topMatch = result.matchedScenarios[0] ?? null;
    const processingTimeMs = Date.now() - startedAt;

    const { error: updateError } = await supabaseAdmin
      .from("fraud_claims")
      .update({
        extraction: result.extraction,
        fraud_score: result.fraudScore,
        risk_band: result.riskBand,
        dimension_scores: result.dimensionScores,
        scenario_match: topMatch?.label ?? null,
        scenario_confidence: topMatch?.confidence ?? null,
        matched_scenario_signals: result.matchedScenarios,
        siu_case_file: result.siuCaseFile,
        processing_time_ms: processingTimeMs,
        total_tokens: result.totalTokens,
      })
      .eq("id", claim.id);
    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    // Make this claim linkable by later ones — the indexed equivalent of the
    // extraction having just been saved above.
    await indexClaimEntities(lineConfig.id, claim.id, result.extraction.entities);

    return NextResponse.json({
      claim_id: claim.id,
      claim_ref: claim.claim_ref,
      line: lineConfig.id,
      processing_time_ms: processingTimeMs,
      overall_summary: result.overallSummary,
      ring_detected: result.ringDetected,
      connection_count: result.connectionCount,
      ...result,
    });
  } catch (err) {
    // Agent failures are already audit-logged by runAgent; surface them.
    return NextResponse.json(
      { error: "Pipeline failed", detail: String(err), claim_id: claim.id },
      { status: 502 }
    );
  }
}
