import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

// Human approval gate for a recommended payment. No agent can reach this
// route's effects — an agent only ever creates a 'Pending Approval' row.
//
// Allowed transitions:
//   Pending Approval -> Approved | Rejected
//   Approved         -> Paid      (manual confirmation that a transfer was
//                                  made in the finance system — this app
//                                  never moves money itself)
const ALLOWED: Record<string, string[]> = {
  "Pending Approval": ["Approved", "Rejected"],
  Approved: ["Paid"],
  Rejected: [],
  Paid: [],
};

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const paymentId = Number(params.id);
  if (!Number.isInteger(paymentId) || paymentId <= 0) {
    return NextResponse.json({ error: "Invalid payment id" }, { status: 400 });
  }

  let action: string;
  let approvedBy: string;
  let rejectionReason: string | null = null;
  try {
    const body = await request.json();
    action = body.action;
    approvedBy = typeof body.approvedBy === "string" && body.approvedBy.trim()
      ? body.approvedBy.trim().slice(0, 200)
      : "handler";
    if (typeof body.rejectionReason === "string" && body.rejectionReason.trim()) {
      rejectionReason = body.rejectionReason.trim().slice(0, 1000);
    }
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!["Approved", "Rejected", "Paid"].includes(action)) {
    return NextResponse.json(
      { error: "action must be one of: Approved, Rejected, Paid" },
      { status: 400 }
    );
  }

  const { data: existing, error: readError } = await supabaseAdmin
    .from("payment_requests")
    .select("id,claim_id,status,amount,payee,payment_type")
    .eq("id", paymentId)
    .single();
  if (readError || !existing) {
    return NextResponse.json({ error: "Payment request not found" }, { status: 404 });
  }

  const allowedNext = ALLOWED[existing.status] ?? [];
  if (!allowedNext.includes(action)) {
    return NextResponse.json(
      {
        error: `Cannot move a payment from '${existing.status}' to '${action}'`,
        allowed_transitions: allowedNext,
      },
      { status: 409 }
    );
  }

  const { data: updated, error: updateError } = await supabaseAdmin
    .from("payment_requests")
    .update({
      status: action,
      approved_by: approvedBy,
      approved_at: new Date().toISOString(),
      rejection_reason: action === "Rejected" ? rejectionReason : null,
    })
    .eq("id", paymentId)
    .select()
    .single();
  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  // A paid claim moves to Settled — the claim lifecycle's terminal-ish
  // state before Closed.
  if (action === "Paid" && existing.claim_id) {
    await supabaseAdmin
      .from("fnol_claims")
      .update({ status: "Settled" })
      .eq("id", existing.claim_id);
  }

  // Every approval decision is audit-logged with who made it — the payment
  // equivalent of the Article 22 human-review trail.
  await supabaseAdmin.from("audit_log").insert({
    claim_id: existing.claim_id,
    agent_name: "human_payment_decision",
    input_summary: `payment_request ${paymentId}: ${existing.status} -> ${action} (${existing.payment_type} £${existing.amount} to ${existing.payee})`,
    prompt_sent: "human decision (no LLM) — payment approval gate",
    model_output: {
      payment_request_id: paymentId,
      from_status: existing.status,
      to_status: action,
      decided_by: approvedBy,
      rejection_reason: rejectionReason,
    },
    guardrail_triggered: false,
  });

  return NextResponse.json({ payment_request: updated });
}
