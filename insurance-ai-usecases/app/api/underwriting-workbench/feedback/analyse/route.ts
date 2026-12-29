import { NextRequest, NextResponse } from "next/server";
import {
  computeFeedbackStats,
  runCalibrationAnalysis,
  partitionBySource,
  assessCalibrationReadiness,
  FeedbackRow,
} from "@/lib/underwriting-workbench/agents/feedback-loop";
import { getLine } from "@/lib/underwriting-workbench/lines/registry";
import { providerChainLabel } from "@/lib/underwriting-workbench/llm";
import { supabaseAdmin } from "@/lib/supabase/server";

export const maxDuration = 300;

export async function POST(req: NextRequest) {
  const { line: lineId } = await req.json();

  let line;
  try {
    line = getLine(lineId);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("uw_decision_feedback")
    .select("*")
    .eq("product_line", line.id)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const allRows = (data ?? []) as FeedbackRow[];
  const { real } = partitionBySource(allRows);
  const stats = computeFeedbackStats(real);

  // Gate on real signal only. Seeded rows can satisfy any threshold you like
  // and the analysis would read exactly as authoritative, so the volume test
  // is applied to underwriter-sourced rows before a single token is spent.
  const readiness = assessCalibrationReadiness(allRows, line.label);
  if (!readiness.ready) {
    return NextResponse.json({ stats, analysis: null, readiness, message: readiness.reason });
  }

  const sampleOverrides = real
    .filter((r) => !r.agreed)
    .map((r) => ({
      ai_decision: r.ai_decision,
      underwriter_decision: r.underwriter_decision,
      override_reason: r.override_reason,
      override_category: r.override_category,
      disputed_rules: r.disputed_rules,
    }));

  try {
    const { analysis, tokens } = await runCalibrationAnalysis(line, stats, sampleOverrides);

    await supabaseAdmin.from("uw_audit_log").insert({
      submission_id: null, // book-level analysis, not tied to one submission
      agent_name: "feedback_loop_calibration",
      input_summary: `${stats.total} real underwriter decisions, ${stats.overrideCount} overrides (${line.id}); ${readiness.seededTotal} seeded row(s) excluded`,
      prompt_sent: "feedback loop calibration prompt (stats computed in code)",
      model_output: analysis,
      provider: providerChainLabel(),
      guardrail_triggered: false,
      tokens,
    });

    return NextResponse.json({ stats, analysis, tokens, provider: providerChainLabel() });
  } catch (err) {
    console.error("feedback analyse failed:", err);
    return NextResponse.json({ error: String(err), stats }, { status: 500 });
  }
}
