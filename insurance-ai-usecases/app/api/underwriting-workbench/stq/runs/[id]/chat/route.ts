import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { getLine } from "@/lib/underwriting-workbench/lines/registry";
import { callLlmChatWithRetry } from "@/lib/underwriting-workbench/llm";
import { RiskDossier, QuotePackage } from "@/lib/underwriting-workbench/stq/types";

export const dynamic = "force-dynamic";

/**
 * The underwriter copilot, grounded in one Submission-to-Quote dossier.
 *
 * The existing copilot answers over a uw_submissions row and cannot see an STQ
 * run at all, so the question the whole dossier exists to answer — "why was
 * this referred?" — could not be asked of it.
 *
 * Grounding is the dossier itself rather than the source documents. Everything
 * in it already carries the document and row each finding came from, so the
 * copilot can cite evidence that was verified upstream instead of re-reading
 * the pack and producing citations nobody checked.
 */
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return NextResponse.json({ error: "Invalid run id." }, { status: 400 });
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "A database is required: the copilot answers over a saved run." },
      { status: 503 }
    );
  }

  let message = "";
  try {
    const body = await req.json();
    message = String(body.message ?? "").trim();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  if (!message) return NextResponse.json({ error: "message is required." }, { status: 400 });

  const { data: run, error } = await supabaseAdmin
    .from("uw_stq_runs")
    .select("id, submission_ref, product_line, dossier, quote_package")
    .eq("id", id)
    .single();
  if (error || !run) return NextResponse.json({ error: error?.message ?? "Run not found." }, { status: 404 });

  const dossier = run.dossier as RiskDossier;
  const quote = run.quote_package as QuotePackage | null;

  let line;
  try {
    line = getLine(run.product_line);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
  const guidelines = await line.loadAppetiteGuidelines();

  const systemPrompt = `You are the Underwriter Copilot for submission ${run.submission_ref} (${line.label}) in an underwriting workbench. You are answering over the Risk Dossier below.

You may ONLY discuss this submission, using nothing but the context below. Rules:
1. Ground every answer in the dossier. When a point rests on a finding, cite the rule or check id (V001, C001, MC-3, AD-2) AND the document and row the dossier records for it — that provenance is already in the context, so use it rather than describing evidence in general terms.
2. If asked about anything else — other submissions, general knowledge, news, coding — reply exactly: "I can only discuss this specific submission's data." and nothing more.
3. Never invent a figure, rule id, document name or quote that is not in the context. If the dossier does not answer the question, say so and say which document would.
4. Distinguish what the dossier distinguishes. A fact is not a derived insight and neither is a recommendation. A compliance check marked NOT_RUN has not passed — never describe it as clear. Anything marked simulated is not externally verified data.
5. ${dossier.completeness === "deterministic_only" ? "IMPORTANT: this dossier is partial. No appetite position, price, routing or memo was produced because no language model was reachable for those steps. Do not answer questions about appetite or pricing as though a position exists — say it was not assessed." : "The dossier is complete."}
6. Keep answers short and practical. An underwriter is reading this between calls.

## RISK DOSSIER
${JSON.stringify(dossier, null, 2)}

## QUOTE PACKAGE
${quote ? JSON.stringify(quote, null, 2) : "Not produced."}

## APPETITE GUIDELINES (${line.label})
${guidelines}`;

  const { data: historyRows } = await supabaseAdmin
    .from("uw_stq_chat_messages")
    .select("role, content")
    .eq("stq_run_id", id)
    .order("created_at", { ascending: true })
    .limit(40);

  const history = (historyRows ?? []).map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content as string,
  }));

  let reply = "";
  try {
    reply = await callLlmChatWithRetry(systemPrompt, [...history, { role: "user", content: message }]);
  } catch (err) {
    return NextResponse.json({ error: "Copilot unavailable", detail: String(err) }, { status: 502 });
  }
  if (!reply) return NextResponse.json({ error: "Copilot returned an empty reply." }, { status: 502 });

  const { error: insertError } = await supabaseAdmin.from("uw_stq_chat_messages").insert([
    { stq_run_id: id, role: "user", content: message },
    { stq_run_id: id, role: "assistant", content: reply },
  ]);
  if (insertError) console.error("stq chat persist failed:", insertError.message);

  return NextResponse.json({ reply });
}

/** The conversation so far for one run. */
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return NextResponse.json({ error: "Invalid run id." }, { status: 400 });
  if (!isSupabaseConfigured()) return NextResponse.json({ messages: [] });

  const { data, error } = await supabaseAdmin
    .from("uw_stq_chat_messages")
    .select("role, content, created_at")
    .eq("stq_run_id", id)
    .order("created_at", { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ messages: data ?? [] });
}
