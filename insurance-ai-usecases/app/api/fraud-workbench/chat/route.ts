import { NextResponse } from "next/server";
import { gemini, GEMINI_MODEL_CHAIN } from "@/lib/gemini";
import { supabaseAdmin } from "@/lib/supabase/server";

export const maxDuration = 60;

// Investigator Copilot (UC3_SPEC.md section 6): Q&A grounded strictly in
// one claim's own agent 1-5 outputs and entity connections. Refuses to
// speculate beyond established data. Mirrors
// app/api/claim-workbench/chat/route.ts.

export async function GET(request: Request) {
  const claimId = Number(new URL(request.url).searchParams.get("claimId"));
  if (!Number.isInteger(claimId) || claimId <= 0) {
    return NextResponse.json({ error: "claimId required" }, { status: 400 });
  }
  const { data, error } = await supabaseAdmin
    .from("fraud_chat_messages")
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
    return NextResponse.json({ error: "claimId and message are required" }, { status: 400 });
  }
  message = message.trim().slice(0, 4000);

  const [claimRes, auditRes, connectionsRes, historyRes] = await Promise.all([
    supabaseAdmin.from("fraud_claims").select("*").eq("id", claimId).single(),
    supabaseAdmin
      .from("fraud_audit_log")
      .select("agent_name,model_output")
      .eq("claim_id", claimId)
      .eq("guardrail_triggered", false)
      .order("id"),
    supabaseAdmin.from("fraud_entity_connections").select("entity_type,entity_value,connected_claim_ids,is_ring").eq("claim_id", claimId),
    supabaseAdmin.from("fraud_chat_messages").select("role,content").eq("claim_id", claimId).order("id").limit(20),
  ]);
  if (claimRes.error || !claimRes.data) {
    return NextResponse.json({ error: "Claim not found" }, { status: 404 });
  }

  const agentOutputs = (auditRes.data ?? [])
    .map((r) => `### ${r.agent_name}\n${JSON.stringify(r.model_output, null, 2)}`)
    .join("\n\n");

  const systemPrompt = `You are the Investigator Copilot for fraud claim ${claimRes.data.claim_ref} (${claimRes.data.product_line} line) in an SIU fraud detection workbench.

You may ONLY discuss this specific claim, using nothing but the context below. Rules:
1. Ground every answer in the claim data, agent outputs, or entity connections below. When a question concerns a specific fraud flag or dimension score, answer WITH the exact quoted evidence from the dimension score's "quote" field — never paraphrase away the citation.
2. Never speculate beyond what agents 1-5 established. If the answer isn't in the context, say what's missing and how the analyst could obtain it.
3. If asked about anything unrelated to this claim — other claims in general, news, coding, anything else — reply exactly: "I can only discuss this specific claim's data." and nothing more.
4. This claim's fraud score is supporting evidence only, never a confirmed finding — never state that fraud has been "confirmed" or "proven."
5. Keep answers concise and practical for an SIU analyst.

## CLAIM RECORD
${JSON.stringify(claimRes.data, null, 2)}

## AGENT OUTPUTS
${agentOutputs || "(none)"}

## ENTITY CONNECTIONS
${JSON.stringify(connectionsRes.data ?? [], null, 2)}`;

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
    return NextResponse.json({ error: "Copilot unavailable", detail: String(lastError) }, { status: 502 });
  }

  await supabaseAdmin.from("fraud_chat_messages").insert([
    { claim_id: claimId, role: "user", content: message },
    { claim_id: claimId, role: "assistant", content: reply },
  ]);
  await supabaseAdmin.from("fraud_audit_log").insert({
    claim_id: claimId,
    agent_name: "investigator_copilot_chat",
    input_summary: message.slice(0, 500),
    prompt_sent: "investigator copilot system prompt (claim-scoped grounding)",
    model_output: { reply },
    guardrail_triggered: false,
  });

  return NextResponse.json({ reply });
}
