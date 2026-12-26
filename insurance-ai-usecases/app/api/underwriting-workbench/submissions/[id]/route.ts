import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "invalid id" }, { status: 400 });
  }
  const { data, error } = await supabaseAdmin.from("uw_submissions").select("*").eq("id", id).single();
  if (error || !data) return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  return NextResponse.json({ submission: data });
}

// Sets prior_submission_id on `id`, linking it as this year's renewal of an
// earlier submission — lets the comparison view find a company's history
// automatically.
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "invalid id" }, { status: 400 });
  }
  const { prior_submission_id } = await req.json();
  if (!Number.isInteger(prior_submission_id)) {
    return NextResponse.json({ error: "prior_submission_id (integer) is required" }, { status: 400 });
  }
  if (prior_submission_id === id) {
    return NextResponse.json({ error: "a submission cannot be its own renewal" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("uw_submissions")
    .update({ prior_submission_id })
    .eq("id", id)
    .select()
    .single();
  if (error || !data) return NextResponse.json({ error: error?.message ?? "not found" }, { status: 404 });
  return NextResponse.json({ submission: data });
}
