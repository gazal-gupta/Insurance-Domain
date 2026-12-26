import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

// Backs each AgentCard's Explain panel — the exact prompt sent and
// validated output for every LLM agent call on this claim.
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const claimId = Number(params.id);
  if (!Number.isInteger(claimId) || claimId <= 0) {
    return NextResponse.json({ error: "invalid claim id" }, { status: 400 });
  }
  const { data, error } = await supabaseAdmin
    .from("fraud_audit_log")
    .select("agent_name,prompt_sent,model_output,guardrail_triggered,duration_ms,tokens")
    .eq("claim_id", claimId)
    .order("id");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ audit: data });
}
