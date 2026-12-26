import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

// Trimmed list for the portfolio table and the comparison view's pickers —
// full submission rows (including submission_text and audit-heavy fields)
// aren't needed here.
export async function GET(request: Request) {
  const productLine = new URL(request.url).searchParams.get("line");

  let query = supabaseAdmin
    .from("uw_submissions")
    .select(
      "id,created_at,product_line,applicant_name,industry,appetite_decision,composite_score,suggested_premium_expected,prior_submission_id"
    )
    .order("created_at", { ascending: false })
    .limit(200);

  if (productLine) query = query.eq("product_line", productLine);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ submissions: data });
}
