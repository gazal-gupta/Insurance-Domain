import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

// All claims for the portfolio dashboard.
export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("fnol_claims")
    .select(
      "id,created_at,claim_ref,status,claimant_name,claim_type,coverage_status,severity_band,severity_score,reserve_recommended,fraud_risk,stp_eligible,handler_team,priority,processing_time_ms,total_tokens"
    )
    .order("created_at", { ascending: false });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ claims: data });
}
