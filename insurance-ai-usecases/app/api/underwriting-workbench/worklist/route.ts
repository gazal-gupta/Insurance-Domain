import { NextResponse } from "next/server";
import {
  rankWorklist,
  summariseWorklist,
  WorklistRow,
} from "@/lib/underwriting-workbench/agents/worklist";
import { supabaseAdmin } from "@/lib/supabase/server";

// The ranked queue. Ordering is computed in code from fields the pipeline
// already produced — routing priority, appetite decision, auto-quote
// eligibility, indicative premium and age — so a submission's position in the
// queue is explainable and reproducible, not a model's opinion.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const productLine = url.searchParams.get("line");
  const includeActioned = url.searchParams.get("includeActioned") === "true";

  let query = supabaseAdmin
    .from("uw_submissions")
    .select(
      "id,created_at,product_line,applicant_name,industry,appetite_decision,composite_score,suggested_premium_expected,routing_priority,routing_target,stq_eligible"
    )
    .order("created_at", { ascending: false })
    .limit(300);

  if (productLine) query = query.eq("product_line", productLine);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // A submission counts as actioned once an underwriter has recorded a real
  // decision against it. Seeded feedback rows are excluded for the same reason
  // they are excluded from the calibration statistics — they are not signal,
  // and treating them as "handled" would hide open work.
  const { data: feedback } = await supabaseAdmin
    .from("uw_decision_feedback")
    .select("submission_id,source");

  const actionedIds = new Set(
    (feedback ?? []).filter((f) => f.source === "underwriter").map((f) => f.submission_id)
  );

  const rows: WorklistRow[] = (data ?? []).map((r) => ({
    ...r,
    actioned: actionedIds.has(r.id),
  }));

  const ranked = rankWorklist(rows);
  const visible = includeActioned ? ranked : ranked.filter((r) => !r.actioned);

  return NextResponse.json({
    worklist: visible,
    summary: summariseWorklist(ranked),
    totalActioned: ranked.length - ranked.filter((r) => !r.actioned).length,
  });
}
