import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

// Article 22 guardrail (Claude.md section 8): any STP=YES (or otherwise
// automated) decision must have a visible, working "Request human review"
// action. Writes a human_review_requests row and flips the claim to
// "In Review".
export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const claimId = Number(params.id);
  if (!Number.isInteger(claimId) || claimId <= 0) {
    return NextResponse.json({ error: "Invalid claim id" }, { status: 400 });
  }

  let reason = "Handler requested human review of an automated STP decision";
  let requestedBy = "handler";
  try {
    const body = await request.json();
    if (typeof body.reason === "string" && body.reason.trim()) {
      reason = body.reason.trim().slice(0, 1000);
    }
    if (typeof body.requestedBy === "string" && body.requestedBy.trim()) {
      requestedBy = body.requestedBy.trim().slice(0, 200);
    }
  } catch {
    // no body is fine — defaults apply
  }

  const { data: reviewRow, error: insertError } = await supabaseAdmin
    .from("human_review_requests")
    .insert({ claim_id: claimId, reason, requested_by: requestedBy, status: "Open" })
    .select("id,created_at")
    .single();
  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  const { error: updateError } = await supabaseAdmin
    .from("fnol_claims")
    .update({ status: "In Review" })
    .eq("id", claimId);
  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  await supabaseAdmin.from("audit_log").insert({
    claim_id: claimId,
    agent_name: "guardrail_human_review_request",
    input_summary: reason,
    prompt_sent: "Article 22 guardrail — handler-triggered human review request (no LLM)",
    model_output: { human_review_request_id: reviewRow.id, status: "In Review" },
    guardrail_triggered: true,
  });

  return NextResponse.json({
    request_id: reviewRow.id,
    status: "In Review",
    created_at: reviewRow.created_at,
  });
}
