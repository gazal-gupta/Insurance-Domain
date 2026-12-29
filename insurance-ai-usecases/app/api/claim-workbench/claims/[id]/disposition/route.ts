import { NextResponse } from "next/server";
import {
  runDispositionPipeline,
  TriageSnapshot,
} from "@/lib/claim-workbench/agents/dispositionPipeline";
import { supabaseAdmin } from "@/lib/supabase/server";

export const maxDuration = 300;

const TRIAGE_FIELDS =
  "claim_ref,raw_fnol_text,claimant_name,claim_type,coverage_status,severity_band,severity_score,reserve_recommended,fraud_risk,fraud_signals,subrogation_potential,recovery_estimate,handler_team,priority";

// GET — the stored disposition for a claim, plus its payment requests.
export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const claimId = Number(params.id);
  if (!Number.isInteger(claimId) || claimId <= 0) {
    return NextResponse.json({ error: "Invalid claim id" }, { status: 400 });
  }

  const [claimRes, paymentsRes] = await Promise.all([
    supabaseAdmin
      .from("fnol_claims")
      .select(
        "id,claim_ref,status,disposition_status,litigation_band,litigation_score,litigation_factors,settlement_recommended,settlement_min,settlement_max,settlement_rationale,reserve_recommended,reserve_revised,reserve_revision_rationale"
      )
      .eq("id", claimId)
      .single(),
    supabaseAdmin
      .from("payment_requests")
      .select("*")
      .eq("claim_id", claimId)
      .order("id", { ascending: false }),
  ]);

  if (claimRes.error) {
    return NextResponse.json({ error: claimRes.error.message }, { status: 500 });
  }
  return NextResponse.json({
    claim: claimRes.data,
    payment_requests: paymentsRes.data ?? [],
  });
}

// POST — run the post-triage disposition phase (agents 10-13).
export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const claimId = Number(params.id);
  if (!Number.isInteger(claimId) || claimId <= 0) {
    return NextResponse.json({ error: "Invalid claim id" }, { status: 400 });
  }

  const { data: claim, error: claimError } = await supabaseAdmin
    .from("fnol_claims")
    .select(`id,status,${TRIAGE_FIELDS}`)
    .eq("id", claimId)
    .single();
  if (claimError || !claim) {
    return NextResponse.json({ error: "Claim not found" }, { status: 404 });
  }
  if (claim.status === "New") {
    return NextResponse.json(
      { error: "Claim must be triaged before the disposition phase can run" },
      { status: 409 }
    );
  }

  const startedAt = Date.now();
  try {
    const result = await runDispositionPipeline(claimId, claim as TriageSnapshot);
    const { litigation, settlement, reserve_review: reserveReview } = result;

    const { error: updateError } = await supabaseAdmin
      .from("fnol_claims")
      .update({
        litigation_band: litigation.litigation_band,
        litigation_score: litigation.litigation_score,
        litigation_factors: litigation.factors,
        settlement_recommended: settlement.settlement_recommended,
        settlement_min: settlement.settlement_min,
        settlement_max: settlement.settlement_max,
        settlement_rationale: settlement.rationale,
        reserve_revised: reserveReview.reserve_revised,
        reserve_revision_rationale: reserveReview.rationale,
        disposition_status: "Complete",
        // A claim with a settlement recommendation is in active negotiation;
        // one without (e.g. coverage unclear) stays where it was.
        ...(settlement.settlement_recommended != null && claim.status === "Triaged"
          ? { status: "Negotiating" }
          : {}),
      })
      .eq("id", claimId);
    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({
      claim_id: claimId,
      processing_time_ms: Date.now() - startedAt,
      ...result,
    });
  } catch (err) {
    // Agent failures are already audit-logged by runAgent; surface them.
    return NextResponse.json(
      { error: "Disposition pipeline failed", detail: String(err), claim_id: claimId },
      { status: 502 }
    );
  }
}
