import { NextResponse } from "next/server";
import { gemini, GEMINI_MODEL_CHAIN } from "@/lib/gemini";
import { loadRuleFile } from "@/lib/claim-workbench/rules";
import { supabaseAdmin } from "@/lib/supabase/server";

export const maxDuration = 60;

// Handler Copilot (Claude.md section 5): Q&A grounded strictly in one
// claim's own agent outputs plus the three rule documents. Refuses
// anything outside that scope.

export async function GET(request: Request) {
  const claimId = Number(new URL(request.url).searchParams.get("claimId"));
  if (!Number.isInteger(claimId) || claimId <= 0) {
    return NextResponse.json({ error: "claimId required" }, { status: 400 });
  }
  const { data, error } = await supabaseAdmin
    .from("chat_messages")
    .select("role,content,created_at")
    .eq("claim_id", claimId)
    .order("id");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ messages: data });
}

export async function POST(request: Request) {
  let claimId: number;
  let message: string;
  try {
    const body = await request.json();
    claimId = Number(body.claimId);
    message = body.message;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!Number.isInteger(claimId) || claimId <= 0 || !message?.trim()) {
    return NextResponse.json(
      { error: "claimId and message are required" },
      { status: 400 }
    );
  }
  message = message.trim().slice(0, 4000);

  // Gather the grounding context: this claim, its agent outputs, the rules.
  const [claimRes, auditRes, historyRes, coverageRules, triageRules, fraudScenarios] =
    await Promise.all([
      supabaseAdmin.from("fnol_claims").select("*").eq("id", claimId).single(),
      supabaseAdmin
        .from("audit_log")
        .select("agent_name,model_output")
        .eq("claim_id", claimId)
        .eq("guardrail_triggered", false)
        .order("id"),
      supabaseAdmin
        .from("chat_messages")
        .select("role,content")
        .eq("claim_id", claimId)
        .order("id")
        .limit(20),
      loadRuleFile("coverage_rules.txt"),
      loadRuleFile("triage_rules.txt"),
      loadRuleFile("fraud_scenarios.txt"),
    ]);
  if (claimRes.error || !claimRes.data) {
    return NextResponse.json({ error: "Claim not found" }, { status: 404 });
  }

  const agentOutputs = (auditRes.data ?? [])
    .map((r) => `### ${r.agent_name}\n${JSON.stringify(r.model_output, null, 2)}`)
    .join("\n\n");

  const systemPrompt = `You are the Handler Copilot for claim ${claimRes.data.claim_ref} in a UK claims triage workbench.

You may ONLY discuss this specific claim, using nothing but the context below. Rules:
1. Ground every answer in the claim data, agent outputs, or rule documents below. Cite rule IDs (e.g. T-04, C-07, F-20) when they justify a point.
2. If asked about anything unrelated to this claim — other claims, general knowledge, news, coding, anything else — reply exactly: "I can only discuss this specific claim's data." and nothing more.
3. Never invent facts not present in the context. If the answer isn't in the context, say what's missing and how the handler could obtain it.
4. You may draft claim-related text (follow-up emails, questions for the claimant) when asked, grounded in this claim's facts.
5. Keep answers concise and practical for a claims handler.

## CLAIM RECORD
${JSON.stringify(claimRes.data, null, 2)}

## AGENT OUTPUTS
${agentOutputs || "(none)"}

## COVERAGE RULES
${coverageRules}

## TRIAGE RULES
${triageRules}

## FRAUD SCENARIOS
${fraudScenarios}`;

  const history = (historyRes.data ?? []).map((m) => ({
    role: m.role === "assistant" ? ("model" as const) : ("user" as const),
    parts: [{ text: m.content }],
  }));

  let reply = "";
  let lastError: unknown;
  for (let i = 0; i < GEMINI_MODEL_CHAIN.length; i++) {
    try {
      const response = await gemini.models.generateContent({
        model: GEMINI_MODEL_CHAIN[i],
        contents: [...history, { role: "user", parts: [{ text: message }] }],
        config: { systemInstruction: systemPrompt, temperature: 0.2 },
      });
      reply = response.text ?? "";
      break;
    } catch (err) {
      lastError = err;
      if (!/\b(429|503|UNAVAILABLE|RESOURCE_EXHAUSTED)\b/i.test(String(err))) break;
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  if (!reply) {
    return NextResponse.json(
      { error: "Copilot unavailable", detail: String(lastError) },
      { status: 502 }
    );
  }

  await supabaseAdmin.from("chat_messages").insert([
    { claim_id: claimId, role: "user", content: message },
    { claim_id: claimId, role: "assistant", content: reply },
  ]);
  await supabaseAdmin.from("audit_log").insert({
    claim_id: claimId,
    agent_name: "copilot_chat",
    input_summary: message.slice(0, 500),
    prompt_sent: "handler copilot system prompt (claim-scoped grounding)",
    model_output: { reply },
    guardrail_triggered: false,
  });

  return NextResponse.json({ reply });
}
