import { NextRequest } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { RUN_COLUMNS, type StqRunRow } from "@/lib/underwriting-workbench/stq/run-view";

export const dynamic = "force-dynamic";

/**
 * The transaction ledger: every Submission-to-Quote run, newest first.
 *
 * One row per run rather than per submission. The broker loop produces a second
 * run against the same submission and both are kept, because "what changed when
 * the engineering report arrived" is the question an auditor actually asks and
 * it cannot be answered from a row that was overwritten.
 *
 * Totals are reported for real and synthetic runs separately. A ledger that
 * adds up the demo and the book into one number is how a POC's sample pack ends
 * up in a board paper.
 */

interface Filters {
  line: string | null;
  band: string | null;
  state: string | null;
  includeSynthetic: boolean;
  search: string | null;
}

function readFilters(req: NextRequest): Filters {
  const p = req.nextUrl.searchParams;
  return {
    line: p.get("line"),
    band: p.get("band"),
    state: p.get("state"),
    includeSynthetic: p.get("include_synthetic") !== "false",
    search: p.get("q")?.trim() || null,
  };
}

function totals(rows: StqRunRow[]) {
  const withReduction = rows.filter((r) => r.reduction_pct != null);
  const machine = rows.filter((r) => r.total_machine_ms != null);
  return {
    runs: rows.length,
    modelCalls: rows.reduce((n, r) => n + (r.agent_calls ?? 0), 0),
    humanTouchpoints: rows.reduce((n, r) => n + (r.human_touchpoints ?? 0), 0),
    avgMachineSeconds:
      machine.length > 0
        ? machine.reduce((n, r) => n + (r.total_machine_ms as number), 0) / machine.length / 1000
        : null,
    avgReductionPct:
      withReduction.length > 0
        ? withReduction.reduce((n, r) => n + (r.reduction_pct as number), 0) / withReduction.length
        : null,
    // True when any run in the set rests on a baseline nobody timed, which
    // makes the average saving above inherit that assumption.
    anyBaselineIsAssumption: rows.some((r) => r.baseline_is_assumption !== false),
    accelerated: rows.filter((r) => r.accelerated_path === true).length,
  };
}

export async function GET(req: NextRequest) {
  const filters = readFilters(req);
  const limit = Math.min(Number(req.nextUrl.searchParams.get("limit") ?? 100), 300);

  // Returned before the query is built: constructing one touches the Supabase
  // client. An empty ledger with a stated reason is the honest answer — there
  // genuinely are no transaction records without somewhere to keep them.
  if (!isSupabaseConfigured()) {
    return Response.json({
      databaseConfigured: false,
      rows: [],
      real: totals([]),
      synthetic: totals([]),
      unavailable:
        "No database is configured, so runs are not recorded and there is no ledger to show. Run npm run db:bundle and apply supabase/bundle.sql, then run a submission.",
    });
  }

  let query = supabaseAdmin
    .from("uw_stq_runs")
    .select(RUN_COLUMNS)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (filters.line) query = query.eq("product_line", filters.line);
  if (filters.band) query = query.eq("triage_band", filters.band);
  if (filters.state) query = query.eq("state", filters.state);
  if (!filters.includeSynthetic) query = query.eq("is_synthetic", false);
  if (filters.search) query = query.ilike("submission_ref", `%${filters.search}%`);

  const { data, error } = await query;
  if (error) return Response.json({ error: error.message }, { status: 500 });

  const rows = (data ?? []) as unknown as StqRunRow[];

  return Response.json({
    databaseConfigured: true,
    rows,
    real: totals(rows.filter((r) => !r.is_synthetic)),
    synthetic: totals(rows.filter((r) => r.is_synthetic)),
    note: "Real and synthetic runs are totalled separately and never combined.",
  });
}
