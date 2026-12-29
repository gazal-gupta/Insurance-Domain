import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import type { AuditEntry } from "@/lib/underwriting-workbench/stq/run-view";

export const dynamic = "force-dynamic";

/**
 * The audit trail for one run.
 *
 * Joined by `stq_run_id`, the back-link added in migration 20260915180000.
 * Before it existed these rows were written with a null `submission_id` and
 * could never be joined to the dossier they explain — an audit trail nobody can
 * read back is not an audit trail.
 *
 * `prompt_sent` and `model_output` are recorded but not returned here: a prompt
 * carries the submission's own content, and this endpoint backs a screen, not a
 * disclosure. The run detail page links to the single-row view for that.
 */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return Response.json({ error: "Invalid run id." }, { status: 400 });

  if (!isSupabaseConfigured()) {
    return Response.json({
      entries: [],
      unavailable:
        "No database is configured. Model calls are made but nothing is recorded, so there is no trail to read back.",
    });
  }

  const { data, error } = await supabaseAdmin
    .from("uw_audit_log")
    .select("id, created_at, agent_name, input_summary, provider, model, prompt_version, duration_ms, tokens, guardrail_triggered")
    .eq("stq_run_id", id)
    .order("created_at", { ascending: true });

  if (error) return Response.json({ error: error.message }, { status: 500 });

  const entries: AuditEntry[] = (data ?? []).map((r) => ({
    id: r.id as number,
    createdAt: r.created_at as string,
    agentName: (r.agent_name as string) ?? null,
    inputSummary: (r.input_summary as string) ?? null,
    provider: (r.provider as string) ?? null,
    model: (r.model as string) ?? null,
    promptVersion: (r.prompt_version as string) ?? null,
    durationMs: (r.duration_ms as number) ?? null,
    tokens: (r.tokens as number) ?? null,
    guardrailTriggered: (r.guardrail_triggered as boolean) ?? null,
  }));

  return Response.json({ entries });
}
