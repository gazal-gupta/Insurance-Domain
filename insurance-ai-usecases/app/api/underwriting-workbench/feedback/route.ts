import { NextRequest, NextResponse } from "next/server";
import {
  computeFeedbackStats,
  partitionBySource,
  FeedbackRow,
} from "@/lib/underwriting-workbench/agents/feedback-loop";
import { supabaseAdmin } from "@/lib/supabase/server";

const DECISIONS = ["Accept", "Refer", "Decline"];

// GET: feedback rows + computed stats for a line (or all lines).
export async function GET(request: Request) {
  const productLine = new URL(request.url).searchParams.get("line");

  let query = supabaseAdmin.from("uw_decision_feedback").select("*").order("created_at", { ascending: false });
  if (productLine) query = query.eq("product_line", productLine);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Statistics are computed over real underwriter decisions only. Seeded rows
  // are returned and counted separately so the page can say what is being
  // excluded rather than quietly dropping it.
  const rows = (data ?? []) as FeedbackRow[];
  const { real, seeded } = partitionBySource(rows);

  return NextResponse.json({
    rows: real,
    seededRows: seeded,
    stats: computeFeedbackStats(real),
    seedCount: seeded.length,
    seedStats: seeded.length > 0 ? computeFeedbackStats(seeded) : null,
  });
}

// POST: record what the underwriter actually decided for one submission.
export async function POST(req: NextRequest) {
  const body = await req.json();
  const submissionId = Number(body.submission_id);
  const underwriterDecision = body.underwriter_decision;

  if (!Number.isInteger(submissionId) || submissionId <= 0) {
    return NextResponse.json({ error: "submission_id is required" }, { status: 400 });
  }
  if (!DECISIONS.includes(underwriterDecision)) {
    return NextResponse.json({ error: `underwriter_decision must be one of ${DECISIONS.join(", ")}` }, { status: 400 });
  }

  // The AI side of the comparison is read from the stored submission rather
  // than accepted from the client, so the recorded "what the AI said" cannot
  // drift from what it actually said.
  const { data: submission, error: subError } = await supabaseAdmin
    .from("uw_submissions")
    .select(
      "id,product_line,appetite_decision,composite_score,triggered_ad_rules,triggered_mc_failures,routing_target,stq_eligible"
    )
    .eq("id", submissionId)
    .single();

  if (subError || !submission) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }

  const agreed = submission.appetite_decision === underwriterDecision;
  if (!agreed && !body.override_reason?.trim()) {
    return NextResponse.json(
      { error: "override_reason is required when overriding the recommendation" },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from("uw_decision_feedback")
    .insert({
      submission_id: submissionId,
      product_line: submission.product_line,
      ai_decision: submission.appetite_decision,
      ai_composite_score: submission.composite_score,
      ai_triggered_ad_rules: submission.triggered_ad_rules,
      ai_triggered_mc_failures: submission.triggered_mc_failures,
      ai_routing_target: submission.routing_target ?? null,
      ai_stq_eligible: submission.stq_eligible ?? null,
      underwriter_decision: underwriterDecision,
      agreed,
      override_reason: agreed ? null : body.override_reason.trim(),
      override_category: agreed ? null : (body.override_category ?? null),
      disputed_rules: agreed ? null : (body.disputed_rules ?? null),
      underwriter_name: body.underwriter_name ?? null,
      outcome: body.outcome ?? null,
      // Anything written through this route is a real decision unless the
      // caller explicitly declares it test data. Test fixtures must opt in;
      // real capture must never have to remember to.
      source: body.source === "seed" ? "seed" : "underwriter",
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Stamp the submission as decided so the worklist can find open work with an
  // indexed predicate instead of joining against this table. Only a real
  // decision counts — seeded rows must never mark work as handled.
  //
  // Not fatal if it fails: the decision itself is recorded above, and the
  // worklist reconciles any open row that turns out to have a real decision.
  if (data?.source === "underwriter") {
    const { error: stampError } = await supabaseAdmin
      .from("uw_submissions")
      .update({ decided_at: new Date().toISOString() })
      .eq("id", submissionId)
      .is("decided_at", null);
    if (stampError) console.warn("[uc4] could not stamp decided_at:", stampError.message);
  }

  return NextResponse.json({ feedback: data, agreed });
}
