import { NextResponse } from "next/server";
import { callLlmChatWithRetry } from "@/lib/underwriting-workbench/llm";
import { getLine } from "@/lib/underwriting-workbench/lines/registry";
import { supabaseAdmin } from "@/lib/supabase/server";

export const maxDuration = 300;

// Underwriter Copilot (UC4_SPEC.md section 6): Q&A grounded strictly in one
// submission's own extracted data, matched evidence, decision, and that
// line's appetite guidelines. Refuses anything outside that scope.

export async function GET(request: Request) {
  const submissionId = Number(new URL(request.url).searchParams.get("submissionId"));
  if (!Number.isInteger(submissionId) || submissionId <= 0) {
    return NextResponse.json({ error: "submissionId required" }, { status: 400 });
  }
  const { data, error } = await supabaseAdmin
    .from("uw_chat_messages")
    .select("role,content,created_at")
    .eq("submission_id", submissionId)
    .order("id");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ messages: data });
}

export async function POST(request: Request) {
  let submissionId: number;
  let message: string;
  try {
    const body = await request.json();
    submissionId = Number(body.submissionId);
    message = body.message;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!Number.isInteger(submissionId) || submissionId <= 0 || !message?.trim()) {
    return NextResponse.json({ error: "submissionId and message are required" }, { status: 400 });
  }
  message = message.trim().slice(0, 4000);

  const [submissionRes, historyRes] = await Promise.all([
    supabaseAdmin.from("uw_submissions").select("*").eq("id", submissionId).single(),
    supabaseAdmin
      .from("uw_chat_messages")
      .select("role,content")
      .eq("submission_id", submissionId)
      .order("id")
      .limit(20),
  ]);
  if (submissionRes.error || !submissionRes.data) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }
  const submission = submissionRes.data;

  let line;
  try {
    line = getLine(submission.product_line);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
  const guidelines = await line.loadAppetiteGuidelines();

  const systemPrompt = `You are the Underwriter Copilot for a ${line.label} submission from ${submission.applicant_name ?? "this applicant"} in an underwriting workbench.

You may ONLY discuss this specific submission, using nothing but the context below. Rules:
1. Ground every answer in the submission data, matched evidence, or appetite guidelines below. Cite rule IDs (e.g. MC-1, AD-3) or evidence IDs (e.g. a CVE or hazard zone code) when they justify a point.
2. If asked about anything unrelated to this submission — other submissions, general knowledge, news, coding, anything else — reply exactly: "I can only discuss this specific submission's data." and nothing more.
3. Never invent facts, rule IDs, or evidence IDs not present in the context. If the answer isn't in the context, say what's missing and how the underwriter could obtain it.
4. You may draft submission-related text (broker follow-up emails, questions) when asked, grounded in this submission's facts.
5. Keep answers concise and practical for an underwriter.

## SUBMISSION RECORD
${JSON.stringify(submission, null, 2)}

## APPETITE GUIDELINES (${line.label})
${guidelines}`;

  const history = (historyRes.data ?? []).map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content as string,
  }));

  // Retry/model-fallback lives in callLlmChatWithRetry.
  let reply = "";
  try {
    reply = await callLlmChatWithRetry(systemPrompt, [...history, { role: "user", content: message }]);
  } catch (err) {
    return NextResponse.json({ error: "Copilot unavailable", detail: String(err) }, { status: 502 });
  }
  if (!reply) {
    return NextResponse.json({ error: "Copilot returned an empty reply" }, { status: 502 });
  }

  await supabaseAdmin.from("uw_chat_messages").insert([
    { submission_id: submissionId, role: "user", content: message },
    { submission_id: submissionId, role: "assistant", content: reply },
  ]);
  await supabaseAdmin.from("uw_audit_log").insert({
    submission_id: submissionId,
    agent_name: "underwriter_copilot",
    input_summary: message.slice(0, 500),
    prompt_sent: "underwriter copilot system prompt (submission-scoped grounding)",
    model_output: { reply },
    guardrail_triggered: false,
  });

  return NextResponse.json({ reply });
}
