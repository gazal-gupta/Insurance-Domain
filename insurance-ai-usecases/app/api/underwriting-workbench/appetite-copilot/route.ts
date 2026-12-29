import { NextResponse } from "next/server";
import { callLlmChatWithRetry, providerChainLabel } from "@/lib/underwriting-workbench/llm";
import { getLine } from "@/lib/underwriting-workbench/lines/registry";
import { parseGuidelineRules } from "@/lib/underwriting-workbench/utils/parse-guidelines";
import { supabaseAdmin } from "@/lib/supabase/server";

export const maxDuration = 300;

const RULE_ID = /\b([A-Z]{2,4}-\d+)\b/g;

// Appetite Copilot (UC4_SPEC.md section 6 / Commercial Property doc component 3).
//
// Unlike the submission copilot, this needs no submission: it is a standalone
// appetite lookup an underwriter can use *before* committing to process a
// risk — which is the point of the "12 min → 2 min appetite lookup" KPI.
// Answers are grounded strictly in one line's appetite guidelines document.
export async function POST(request: Request) {
  let lineId: string;
  let message: string;
  let history: { role: "user" | "assistant"; content: string }[];
  try {
    const body = await request.json();
    lineId = body.line;
    message = body.message;
    history = Array.isArray(body.history) ? body.history.slice(-10) : [];
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!lineId || !message?.trim()) {
    return NextResponse.json({ error: "line and message are required" }, { status: 400 });
  }
  message = message.trim().slice(0, 4000);

  let line;
  try {
    line = getLine(lineId);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 400 });
  }

  const guidelines = await line.loadAppetiteGuidelines();
  const knownRules = parseGuidelineRules(guidelines);

  const systemPrompt = `You are the Appetite Copilot for the ${line.label} book in an underwriting workbench.

An underwriter is asking whether a risk fits appetite, or what the guidelines say. Answer using ONLY the appetite guidelines document below.

Rules — these are absolute:
1. Every statement about appetite must cite the specific rule ID(s) it comes from (e.g. MC-1, AD-3, CAT-2). Never state an appetite position without a rule ID.
2. Use ONLY the guidelines below. Do not draw on general insurance knowledge, market practice, or what other insurers do — even if you are confident and even if the underwriter asks you to.
3. If the guidelines do not cover what is being asked, say exactly that and direct the underwriter onward: "The current appetite guidelines do not cover this — refer to the underwriting manager." Do not guess, extrapolate, or reason by analogy from an unrelated rule.
4. Never invent a rule ID. Only cite IDs that literally appear in the document below.
5. You do not make coverage, pricing, or binding decisions. You state what the guidelines say; the underwriter decides.
6. Be concise and practical — an underwriter is reading this mid-assessment, not studying it.

## APPETITE GUIDELINES — ${line.label}
${guidelines}`;

  // Retry/model-fallback lives in callLlmChatWithRetry.
  let reply = "";
  try {
    reply = await callLlmChatWithRetry(systemPrompt, [...history, { role: "user", content: message }]);
  } catch (err) {
    return NextResponse.json({ error: "Appetite Copilot unavailable", detail: String(err) }, { status: 502 });
  }
  if (!reply) {
    return NextResponse.json({ error: "Appetite Copilot returned an empty reply" }, { status: 502 });
  }

  // Source-restriction guardrail: a cited rule is only trustworthy if it
  // actually exists in the document. Split what the model cited into real vs
  // invented so the UI can show verified rule text and flag the rest, rather
  // than presenting a confident-sounding fabricated citation as fact.
  const cited = Array.from(new Set(Array.from(reply.matchAll(RULE_ID), (m) => m[1])));
  const citedRules = cited.filter((id) => id in knownRules);
  const unknownRules = cited.filter((id) => !(id in knownRules));

  await supabaseAdmin.from("uw_audit_log").insert({
    submission_id: null, // standalone lookup — not tied to a submission
    agent_name: "appetite_copilot",
    input_summary: message.slice(0, 500),
    prompt_sent: `appetite copilot system prompt (${line.id} guidelines, source-restricted)`,
    model_output: { reply, citedRules, unknownRules },
    provider: providerChainLabel(),
    guardrail_triggered: unknownRules.length > 0,
  });

  return NextResponse.json({
    reply,
    citedRules,
    unknownRules,
    ruleText: Object.fromEntries(citedRules.map((id) => [id, knownRules[id]])),
  });
}
