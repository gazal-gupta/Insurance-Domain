import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

// Summary of one stored survey analysis, used by the workbench to show what
// survey evidence is attached to a pending submission. Findings themselves are
// re-read server-side at process time, so this is display-only.
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "invalid id" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("uw_survey_analyses")
    .select("id,file_name,page_count,scanned,blocked_count,findings,product_line,created_at")
    .eq("id", id)
    .single();

  if (error || !data) return NextResponse.json({ error: "Survey analysis not found" }, { status: 404 });

  const findings = (data.findings ?? []) as { severity: string }[];
  return NextResponse.json({
    analysis: {
      id: data.id,
      file_name: data.file_name,
      page_count: data.page_count,
      scanned: data.scanned,
      blocked_count: data.blocked_count,
      product_line: data.product_line,
      created_at: data.created_at,
      finding_count: findings.length,
      deficiency_count: findings.filter((f) => f.severity === "deficiency").length,
    },
  });
}
