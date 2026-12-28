import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

// UC3_SPEC.md section 10 guardrail: the UI never exposes a one-click
// "confirm fraud" action. This endpoint only accepts the single transition
// an analyst can trigger from the workbench/triage UI — assigning a claim
// to a human investigator. Confirmed/Cleared remain valid status values
// (needed for backtest ground-truth-style review elsewhere) but are not
// reachable through this route, so no client can wire a "confirm fraud"
// button to it.
export async function POST(request: Request, { params }: { params: { id: string } }) {
  const claimId = Number(params.id);
  if (!Number.isInteger(claimId) || claimId <= 0) {
    return NextResponse.json({ error: "invalid claim id" }, { status: 400 });
  }

  const { error } = await supabaseAdmin
    .from("fraud_claims")
    .update({ status: "Investigating" })
    .eq("id", claimId)
    .eq("status", "Open");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ claim_id: claimId, status: "Investigating" });
}
