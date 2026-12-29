import { NextRequest } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { RUN_COLUMNS, type StqRunRow } from "@/lib/underwriting-workbench/stq/run-view";
import { ask } from "@/lib/underwriting-workbench/stq/ask";

export const dynamic = "force-dynamic";

/**
 * Status questions over the book, answered from the rows.
 *
 * No model is called. "Where is UK-PROP-2026-02", "which step failed", "what is
 * with the broker" are facts in the ledger, and the rule that keeps scores and
 * prices out of a model applies here too: a fabricated status is acted on
 * rather than checked, and it reads exactly like a real one.
 *
 * `dossier` is loaded because the step-level questions need it, and only the
 * dossier records why a step did not run. It is the heaviest column here, so
 * the row count is bounded.
 */
const MAX_ROWS = 300;

export async function POST(req: NextRequest) {
  let question = "";
  try {
    const body = await req.json();
    question = String(body.question ?? "").trim();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return Response.json({
      databaseConfigured: false,
      answer:
        "No database is configured, so there is no ledger to read. These are questions about saved runs — where a submission has got to, what is with the broker, which steps did not run — and none of that exists until runs are being saved.",
      runs: [],
      basis: "",
      unanswered: true,
    });
  }

  const { data, error } = await supabaseAdmin
    .from("uw_stq_runs")
    .select(`${RUN_COLUMNS}, dossier`)
    .order("created_at", { ascending: false })
    .limit(MAX_ROWS);

  if (error) return Response.json({ error: error.message }, { status: 500 });

  const rows = (data ?? []) as unknown as StqRunRow[];
  return Response.json({ databaseConfigured: true, ...ask(question, rows) });
}
