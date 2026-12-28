import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

// Full audit trace for one submission: every agent call in order, with the
// exact prompt sent, the validated output, and the cost/latency of each.
// This is the record a compliance reviewer reconstructs a decision from.
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "invalid id" }, { status: 400 });
  }

  const [submissionRes, auditRes] = await Promise.all([
    supabaseAdmin
      .from("uw_submissions")
      .select(
        "id,created_at,product_line,applicant_name,appetite_decision,composite_score,decision_rationale,triggered_ad_rules,triggered_mc_failures,stq_eligible,stq_failed_criteria,routing_target,routing_priority,routing_reasons,suggested_premium_expected,base_rate,total_tokens,processing_time_ms,submission_text"
      )
      .eq("id", id)
      .single(),
    supabaseAdmin
      .from("uw_audit_log")
      .select("id,agent_name,input_summary,prompt_sent,model_output,provider,duration_ms,tokens,guardrail_triggered,created_at,run_id")
      .eq("submission_id", id)
      .order("id"),
  ]);

  if (submissionRes.error || !submissionRes.data) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }

  return NextResponse.json({
    submission: submissionRes.data,
    trace: auditRes.data ?? [],
    // Deterministic agents make no model call, so they leave no audit row.
    // Their outputs live on the submission record itself — flagged here so a
    // reader doesn't mistake the absence of a row for a step that didn't run.
    deterministicSteps: [
      { agent: "agent2_evidence_retrieval", storedOn: "uw_submissions.matched_evidence" },
      { agent: "appetite_decision", storedOn: "uw_submissions.appetite_decision + triggered_*" },
      { agent: "agent4_pricing", storedOn: "uw_submissions.base_rate + dimension_multipliers" },
      { agent: "agent6_stq", storedOn: "uw_submissions.stq_eligible + stq_failed_criteria" },
      { agent: "agent7_routing_decision", storedOn: "uw_submissions.routing_target + routing_reasons" },
    ],
  });
}
