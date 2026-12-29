import { NextRequest } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { RiskDossier } from "@/lib/underwriting-workbench/stq/types";
import { diffRuns, DifferentSubmissionsError, type RunSide } from "@/lib/underwriting-workbench/stq/run-diff";

export const dynamic = "force-dynamic";

/**
 * Two runs of one submission, and what moved between them.
 *
 * `?a=<run id>&b=<run id>` compares those two. `?ref=<submission ref>` compares
 * the two most recent runs of that submission, which is what the link from a
 * run wants: an underwriter asking "what changed" almost always means the last
 * two.
 *
 * A submission with one run is not an error and not an empty comparison — it
 * says there is nothing to compare yet and why.
 */
export async function GET(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return Response.json({
      databaseConfigured: false,
      unavailable:
        "No database is configured, so there is no run history. A comparison needs two saved runs of the same submission — the second is what the broker loop produces when a missing document arrives.",
    });
  }

  const p = req.nextUrl.searchParams;
  const ref = p.get("ref");
  const a = Number(p.get("a"));
  const b = Number(p.get("b"));

  let rows: { id: number; created_at: string; state: string; dossier: RiskDossier }[] = [];

  if (ref) {
    const { data, error } = await supabaseAdmin
      .from("uw_stq_runs")
      .select("id, created_at, state, dossier")
      .eq("submission_ref", ref)
      .order("created_at", { ascending: false })
      .limit(2);
    if (error) return Response.json({ error: error.message }, { status: 500 });
    rows = (data ?? []) as unknown as typeof rows;
    if (rows.length < 2) {
      return Response.json({
        databaseConfigured: true,
        unavailable: `${ref} has ${rows.length} saved run. A comparison needs two: the first assessment, and the re-run after something arrived or changed.`,
      });
    }
  } else {
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      return Response.json({ error: "Provide either ref, or both a and b as run ids." }, { status: 400 });
    }
    const { data, error } = await supabaseAdmin
      .from("uw_stq_runs")
      .select("id, created_at, state, dossier")
      .in("id", [a, b]);
    if (error) return Response.json({ error: error.message }, { status: 500 });
    rows = (data ?? []) as unknown as typeof rows;
    if (rows.length < 2) {
      return Response.json({ error: "One or both runs were not found." }, { status: 404 });
    }
  }

  const sides: RunSide[] = rows.map((r) => ({
    id: r.id,
    createdAt: r.created_at,
    state: r.state,
    dossier: r.dossier,
  }));

  try {
    return Response.json({ databaseConfigured: true, diff: diffRuns(sides[0], sides[1]) });
  } catch (err) {
    if (err instanceof DifferentSubmissionsError) {
      return Response.json({ error: err.message }, { status: 409 });
    }
    throw err;
  }
}
