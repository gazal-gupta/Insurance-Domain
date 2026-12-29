import { NextRequest, NextResponse } from "next/server";
import { runPreAnalysis } from "@/lib/underwriting-workbench/agents/pre-analysis";
import { getLine } from "@/lib/underwriting-workbench/lines/registry";
import { providerChainLabel } from "@/lib/underwriting-workbench/llm";

export const maxDuration = 300;

// Extraction-only first pass. Nothing is written to uw_submissions here: a
// pre-analysis is a look, not a decision, and only an authorised full run
// should create a submission record.
export async function POST(req: NextRequest) {
  const { line: lineId, submission_text } = await req.json();

  if (!submission_text || typeof submission_text !== "string") {
    return NextResponse.json({ error: "submission_text is required" }, { status: 400 });
  }
  if (!lineId || typeof lineId !== "string") {
    return NextResponse.json({ error: "line is required" }, { status: 400 });
  }

  let line;
  try {
    line = getLine(lineId);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 400 });
  }

  try {
    const result = await runPreAnalysis(line, submission_text);
    return NextResponse.json({
      line: line.id,
      provider: providerChainLabel(),
      summary: result.summary,
      extraction: result.extraction,
      // What our own book already knows about this applicant, shown at the
      // gate — a prior decline is a reason to stop before authorising the
      // rest of the pipeline, not something to discover after paying for it.
      history: result.history,
      tokens: result.tokens,
      durationMs: result.durationMs,
    });
  } catch (err) {
    console.error("pre-analyse failed:", err);
    const detail =
      err instanceof Error ? err.message : typeof err === "object" && err !== null ? JSON.stringify(err) : String(err);
    return NextResponse.json({ error: detail }, { status: 500 });
  }
}
