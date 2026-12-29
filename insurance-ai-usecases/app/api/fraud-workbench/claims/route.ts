import { NextResponse } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";

// Exactly the columns the triage worklist and live feed render. The heavy
// per-claim JSON (extraction, dimension scores, matched signals, the SIU case
// file) is fetched per claim by the views that show it, not for every row of
// a list.
const LIST_COLUMNS =
  "id,created_at,product_line,claim_ref,claim_narrative,fraud_score,risk_band,scenario_match,scenario_confidence,status";

// Backs the triage worklist (app/(fraud-workbench)/fraud/triage) and the
// live feed replay — all fraud_claims, newest first.
export const dynamic = "force-dynamic";

export async function GET() {
  // Returned before the query is built: constructing one touches the Supabase
  // client, which throws without credentials — and Next.js collects every
  // route at build time, so one unguarded route fails the whole build.
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ claims: [], unavailable: "No database is configured, so no claims are saved." });
  }

  const { data, error } = await supabaseAdmin
    .from("fraud_claims")
    .select(LIST_COLUMNS)
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ claims: data });
}
