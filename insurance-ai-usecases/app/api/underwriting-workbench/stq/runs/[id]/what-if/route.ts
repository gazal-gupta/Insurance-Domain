import { NextRequest } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { RiskDossier } from "@/lib/underwriting-workbench/stq/types";
import { getLine } from "@/lib/underwriting-workbench/lines/registry";
import { DimensionScore } from "@/lib/underwriting-workbench/lines/types";
import { runWhatIf, suggestScenarios, WhatIfScenario, NOT_ANSWERABLE } from "@/lib/underwriting-workbench/stq/what-if";

export const dynamic = "force-dynamic";

/**
 * "What would it take to quote this?", answered by re-running the rating.
 *
 * No model is involved, and that is the feature rather than a limitation: the
 * same question over the same run gives the same answer every time, so it can
 * be quoted to a broker and defended in a file review.
 *
 * The run is read from the database and never re-run: a what-if compares
 * against the position the underwriter is actually looking at, not against a
 * fresh assessment that might itself have moved.
 */

function scoresFrom(dossier: RiskDossier): Record<string, DimensionScore> {
  const raw = dossier.appetite?.dimensionScores ?? {};
  return Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [k, { score: v.score, rationale: v.rationale, cited_rules: v.cited_rules }])
  );
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return Response.json({ error: "Invalid run id." }, { status: 400 });
  if (!isSupabaseConfigured()) {
    return Response.json({ scenarios: [], notAnswerable: NOT_ANSWERABLE, unavailable: "No database is configured, so there is no saved run to test against." });
  }

  const { data: run, error } = await supabaseAdmin
    .from("uw_stq_runs")
    .select("id, product_line, dossier")
    .eq("id", id)
    .single();
  if (error || !run) return Response.json({ error: error?.message ?? "Run not found." }, { status: 404 });

  const dossier = run.dossier as RiskDossier;
  if (!dossier.appetite || !dossier.pricing) {
    return Response.json({
      scenarios: [],
      notAnswerable: NOT_ANSWERABLE,
      unavailable:
        "This run reached no appetite position or price — there were no model calls — so there is nothing to vary. The deterministic findings stand on their own.",
    });
  }

  const line = getLine(String(run.product_line));
  return Response.json({
    scenarios: suggestScenarios(line, scoresFrom(dossier)),
    notAnswerable: NOT_ANSWERABLE,
  });
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return Response.json({ error: "Invalid run id." }, { status: 400 });
  if (!isSupabaseConfigured()) {
    return Response.json({ error: "No database is configured, so there is no saved run to test against." }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { data: run, error } = await supabaseAdmin
    .from("uw_stq_runs")
    .select("id, product_line, dossier")
    .eq("id", id)
    .single();
  if (error || !run) return Response.json({ error: error?.message ?? "Run not found." }, { status: 404 });

  const dossier = run.dossier as RiskDossier;
  if (!dossier.appetite || !dossier.pricing) {
    return Response.json(
      {
        error:
          "This run reached no appetite position or price, so there is nothing to vary. A what-if against a position that was never produced would be a number with no run behind it.",
      },
      { status: 409 }
    );
  }

  const scenario = body.scenario as WhatIfScenario | undefined;
  if (!scenario || !Array.isArray(scenario.changes) || scenario.changes.length === 0) {
    return Response.json({ error: "A scenario with at least one change is required." }, { status: 400 });
  }

  const line = getLine(String(run.product_line));
  const result = runWhatIf(
    {
      line,
      baseRate: dossier.pricing.baseRate,
      dimensionScores: scoresFrom(dossier),
      triggeredAdRules: dossier.appetite.triggeredAdRules ?? [],
      triggeredMcFailures: dossier.appetite.triggeredMcFailures ?? [],
      overallRationale: dossier.appetite.rationale ?? "",
    },
    scenario
  );

  return Response.json({
    ...result,
    // Said on every answer, not only when asked: a scenario is a calculation
    // over assumed inputs, and the assumption is the part somebody has to
    // agree with before the number means anything.
    disclaimer:
      "This is the same rating applied to assumed scores. It is not an assessment of the risk, not a revised quote, and nothing on it has been recorded against the submission.",
  });
}
