import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

// Single queued email — used by the workbench when opened with
// ?inbound=<id>, so the full extracted text is fetched server-side rather
// than round-tripped through a URL param or client storage.
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isFinite(numericId)) {
    return NextResponse.json({ error: "invalid id" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("uw_inbound_submissions")
    .select(
      "id, created_at, from_email, from_name, subject, provider, extracted_text, attachment_names, attachment_errors, suggested_line, status, submission_id"
    )
    .eq("id", numericId)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 404 });
  return NextResponse.json({ item: data });
}
