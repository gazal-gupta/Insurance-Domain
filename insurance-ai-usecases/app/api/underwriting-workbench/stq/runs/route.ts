import { NextRequest } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** The Submission-to-Quote worklist: one row per run, newest first. */
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const line = params.get("line");
  const includeSynthetic = params.get("include_synthetic") !== "false";
  const limit = Math.min(Number(params.get("limit") ?? 50), 200);

  // Returned before the query is built: constructing it touches the Supabase
  // client, which an unconfigured environment cannot do.
  if (!isSupabaseConfigured()) {
    return Response.json({ runs: [], unavailable: "No database is configured, so no run history is kept." });
  }

  let query = supabaseAdmin
    .from("uw_stq_runs")
    .select(
      "id, created_at, submission_ref, product_line, state, validation_verdict, data_quality_score, complexity_score, triage_band, appetite_decision, composite_score, quote_status, ai_assisted_minutes, baseline_manual_minutes, reduction_pct, is_synthetic"
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  if (line) query = query.eq("product_line", line);
  if (!includeSynthetic) query = query.eq("is_synthetic", false);

  const { data, error } = await query;
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ runs: data ?? [] });
}
