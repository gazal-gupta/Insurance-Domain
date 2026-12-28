import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

// Review queue for emailed submissions. GET lists them; PATCH updates one's
// triage state (dismiss, or link it to the uw_submissions row it produced
// once the underwriter has actually run the pipeline on it).

export async function GET(req: NextRequest) {
  const status = req.nextUrl.searchParams.get("status") ?? "pending";

  let query = supabaseAdmin
    .from("uw_inbound_submissions")
    .select(
      "id, created_at, from_email, from_name, subject, provider, extracted_text, attachment_names, attachment_errors, suggested_line, status, submission_id, processed_at"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (status !== "all") query = query.eq("status", status);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ items: data ?? [] });
}

export async function PATCH(req: NextRequest) {
  const { id, status, submission_id } = await req.json();

  if (typeof id !== "number") {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }
  if (status && !["pending", "processed", "dismissed"].includes(status)) {
    return NextResponse.json({ error: `invalid status: ${status}` }, { status: 400 });
  }

  const patch: Record<string, unknown> = {};
  if (status) patch.status = status;
  if (typeof submission_id === "number") patch.submission_id = submission_id;
  if (status === "processed" || typeof submission_id === "number") {
    patch.processed_at = new Date().toISOString();
  }
  // Re-queueing clears the completion link, otherwise a row reset to
  // 'pending' keeps pointing at the submission from a previous run and the
  // UI would offer "View result" for work that's being redone.
  if (status === "pending") {
    patch.submission_id = null;
    patch.processed_at = null;
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "nothing to update" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("uw_inbound_submissions")
    .update(patch)
    .eq("id", id)
    .select("id, status, submission_id")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ item: data });
}
