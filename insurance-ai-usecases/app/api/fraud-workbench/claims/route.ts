import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

// Backs the triage worklist (app/(fraud-workbench)/fraud/triage) and the
// live feed replay — all fraud_claims, newest first.
export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("fraud_claims")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ claims: data });
}
