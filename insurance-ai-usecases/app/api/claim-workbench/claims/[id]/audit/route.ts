import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

// Audit rows for one claim, keyed by agent — feeds the Explain panels.
export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const claimId = Number(params.id);
  if (!Number.isInteger(claimId) || claimId <= 0) {
    return NextResponse.json({ error: "Invalid claim id" }, { status: 400 });
  }

  const [auditRes, claimRes] = await Promise.all([
    supabaseAdmin
      .from("audit_log")
      .select(
        "agent_name,input_summary,prompt_sent,model_output,confidence,guardrail_triggered,duration_ms,tokens,cost_usd,created_at"
      )
      .eq("claim_id", claimId)
      .order("id"),
    supabaseAdmin
      .from("fnol_claims")
      .select("id,claim_ref,status,claimant_name,claim_type,severity_band,fraud_risk,stp_eligible,created_at")
      .eq("id", claimId)
      .single(),
  ]);
  if (auditRes.error) {
    return NextResponse.json({ error: auditRes.error.message }, { status: 500 });
  }
  return NextResponse.json({ audit: auditRes.data, claim: claimRes.data ?? null });
}
