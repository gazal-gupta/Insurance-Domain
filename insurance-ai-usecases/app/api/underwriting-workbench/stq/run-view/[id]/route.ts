import fs from "node:fs";
import { LIVE_SAMPLE_PACK, getSamplePack } from "@/lib/underwriting-workbench/stq/sample-pack";
import path from "node:path";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  RUN_COLUMNS,
  toRunView,
  toSampleRunView,
  type AuditEntry,
  type DecisionRecord,
  type StqRunRow,
} from "@/lib/underwriting-workbench/stq/run-view";
import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { samplePackDir } from "@/lib/underwriting-workbench/stq/sample-run";

export const dynamic = "force-dynamic";

const SAMPLE_PACK = LIVE_SAMPLE_PACK;

/**
 * One transaction, in full: what was decided, by which step, on what evidence,
 * what it cost, and which model calls were made.
 *
 * `id` of `sample` runs the shipped pack through the real pipeline on request.
 * That path exists so the dossier is demonstrable on a workbench with nothing
 * configured — but it is returned as `source: "live-sample"`, because nothing
 * was written and there is therefore nothing to backtrack to tomorrow. A
 * demonstration presented as a record is the failure this whole screen is meant
 * to make impossible.
 */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  if (params.id === "sample") {
    const dir = samplePackDir(SAMPLE_PACK);
    if (!fs.existsSync(dir)) {
      return Response.json(
        { error: "The sample submission pack is not present. Run npm run make:stq-pack." },
        { status: 404 }
      );
    }

    const files = fs
      .readdirSync(dir)
      .filter((f) => fs.statSync(path.join(dir, f)).isFile())
      .sort()
      .map((fileName) => ({ fileName, buffer: fs.readFileSync(path.join(dir, fileName)) }));

    const result = await runStqPipeline({
      lineId: getSamplePack(SAMPLE_PACK).lineId,
      files,
      submissionRef: SAMPLE_PACK,
    });

    return Response.json({
      run: toSampleRunView({
        dossier: result.dossier,
        quote: result.quote,
        productLine: getSamplePack(SAMPLE_PACK).lineId,
      }),
    });
  }

  const id = Number(params.id);
  if (!Number.isFinite(id)) return Response.json({ error: "Invalid run id." }, { status: 400 });

  if (!isSupabaseConfigured()) {
    return Response.json(
      {
        error:
          "No database is configured, so this run was never recorded. Open the live sample instead, or apply supabase/bundle.sql to start keeping transaction records.",
      },
      { status: 503 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from("uw_stq_runs")
    .select(`${RUN_COLUMNS}, dossier, quote_package`)
    .eq("id", id)
    .single();

  if (error || !data) {
    return Response.json({ error: error?.message ?? "Run not found." }, {
      status: error?.code === "PGRST116" ? 404 : 500,
    });
  }

  // The audit trail is fetched with the run rather than on demand: a dossier
  // shown without its trail invites the assumption that there wasn't one.
  const { data: auditRows } = await supabaseAdmin
    .from("uw_audit_log")
    .select("id, created_at, agent_name, input_summary, provider, model, prompt_version, duration_ms, tokens, guardrail_triggered")
    .eq("stq_run_id", id)
    .order("created_at", { ascending: true });

  const audit: AuditEntry[] = (auditRows ?? []).map((r) => ({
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

  // Fetched with the run for the same reason as the audit trail: a
  // recommendation shown without what the human did about it invites the
  // reader to assume nobody disagreed.
  const { data: decisionRows } = await supabaseAdmin
    .from("uw_stq_decisions")
    .select("id, created_at, decision, decided_by, rationale, override_flag, override_reason, ai_recommendation, amended_premium")
    .eq("stq_run_id", id)
    .order("created_at", { ascending: false });

  const decisions: DecisionRecord[] = (decisionRows ?? []).map((r) => ({
    id: r.id as number,
    createdAt: r.created_at as string,
    decision: r.decision as string,
    decidedBy: (r.decided_by as string) ?? null,
    rationale: (r.rationale as string) ?? null,
    overrideFlag: Boolean(r.override_flag),
    overrideReason: (r.override_reason as string) ?? null,
    aiRecommendation: (r.ai_recommendation as string) ?? null,
    amendedPremium: (r.amended_premium as number) ?? null,
  }));

  return Response.json({ run: toRunView(data as unknown as StqRunRow, audit, decisions) });
}
