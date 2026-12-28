import { NextRequest, NextResponse } from "next/server";
import { getLine } from "@/lib/underwriting-workbench/lines/registry";
import { parseGuidelineRules } from "@/lib/underwriting-workbench/utils/parse-guidelines";

// Rule-ID -> exact guideline text lookup for one line, cached for the
// process lifetime (the underlying file is loaded via rules.ts's own
// cache). Lets the UI show the real cited text next to a rule badge
// instead of just the bare ID.
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let line;
  try {
    line = getLine(id);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 404 });
  }

  const text = await line.loadAppetiteGuidelines();
  const rules = parseGuidelineRules(text);
  return NextResponse.json({ line: line.id, rules });
}
