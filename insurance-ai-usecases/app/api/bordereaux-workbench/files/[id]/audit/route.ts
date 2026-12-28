import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { AGENTS, DETERMINISTIC_AGENTS } from "@/lib/bordereaux-workbench/agents/registry";

// GET /api/bordereaux-workbench/files/[id]/audit
//
// The audit trail for a processed file: one row per model call, plus — and this
// is the part that is easy to leave out — an explicit account of the agents
// that made no model call.
//
// A trail that lists only the LLM agents leaves a reader unable to tell a
// deterministic step from one that was skipped. Six of UC5's ten agents write
// no audit row precisely because there is nothing to audit, and that has to be
// stated rather than inferred from an absence.

export const runtime = "nodejs";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const fileId = Number(params.id);
  if (!Number.isFinite(fileId)) {
    return Response.json({ error: "file id must be a number" }, { status: 400 });
  }

  const { data: file, error: fileErr } = await supabaseAdmin
    .from("dab_files")
    .select("id, file_name, coverholder_name, decision, decision_reasons, run_id, processing_time_ms, total_tokens, source, created_at")
    .eq("id", fileId)
    .maybeSingle();
  if (fileErr) return Response.json({ error: fileErr.message }, { status: 500 });
  if (!file) return Response.json({ error: `no file ${fileId}` }, { status: 404 });

  const { data: rows, error } = await supabaseAdmin
    .from("dab_audit_log")
    .select("id, agent_name, input_summary, prompt_sent, model_output, provider, model, guardrail_triggered, duration_ms, tokens, run_id, created_at")
    .eq("file_id", fileId)
    .order("id");
  if (error) return Response.json({ error: error.message }, { status: 500 });

  const called = new Set((rows ?? []).map((r) => r.agent_name as string));

  return Response.json({
    file,
    modelCalls: rows ?? [],
    counts: {
      calls: rows?.length ?? 0,
      guardrailTriggered: (rows ?? []).filter((r) => r.guardrail_triggered).length,
      tokens: (rows ?? []).reduce((n, r) => n + ((r.tokens as number) ?? 0), 0),
    },
    // Named, with the reason each one is code. This is what stops "no audit row"
    // reading as "did not run".
    deterministicAgents: DETERMINISTIC_AGENTS.map((a) => ({
      name: a.name,
      label: a.label,
      order: a.order,
      outputStoredIn: a.outputStoredIn,
      whyNotAModel: a.whyNotAModel,
    })),
    // An LLM agent on the roster with no row did not run on this file — a
    // skipped Agent 1, say, when the binder terms were already verified.
    llmAgentsNotCalled: AGENTS.filter((a) => a.kind !== "deterministic" && !called.has(a.name)).map((a) => ({
      name: a.name,
      label: a.label,
    })),
  });
}
