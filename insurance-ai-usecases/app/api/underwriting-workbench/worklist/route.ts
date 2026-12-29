import { NextResponse } from "next/server";
import { rankWorklist, summariseWorklist } from "@/lib/underwriting-workbench/agents/worklist";
import { loadWorklist } from "@/lib/underwriting-workbench/agents/worklist-data";
import { isSupabaseConfigured } from "@/lib/supabase/server";

// The ranked queue. Ordering is computed in code from fields the pipeline
// already produced — routing priority, appetite decision, auto-quote
// eligibility, indicative premium and age — so a submission's position in the
// queue is explainable and reproducible, not a model's opinion.
//
// Which rows are ranked is decided in worklist-data.ts: open work is read by an
// indexed predicate, oldest first, rather than by taking the newest N and
// hoping nothing important is older than that.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const productLine = url.searchParams.get("line");
  const includeActioned = url.searchParams.get("includeActioned") === "true";

  // Returned before the query is built: constructing one touches the Supabase
  // client, which throws without credentials. The worklist is a view over
  // saved submissions, so with no database there is nothing to rank — that is
  // an empty queue and a stated reason, not a 500.
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      worklist: [],
      summary: { open: 0, actioned: 0, referrals: 0, autoQuotable: 0, stale: 0, openPremium: 0 },
      totalActioned: 0,
      openTruncated: false,
      unavailable: "No database is configured, so no submissions are saved and the worklist is empty.",
    });
  }

  let data;
  try {
    data = await loadWorklist({ productLine, includeDecided: includeActioned });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }

  const ranked = rankWorklist(data.rows);
  const visible = includeActioned ? ranked : ranked.filter((r) => !r.actioned);

  return NextResponse.json({
    worklist: visible,
    // The decided count comes from the database, not from the rows on this
    // page: the page holds at most a recent slice of decided work, and a count
    // of the slice would understate what the team has actually cleared.
    summary: { ...summariseWorklist(ranked), actioned: data.decidedTotal },
    totalActioned: data.decidedTotal,
    // Stated rather than hidden. If more open work exists than was ranked, the
    // longest-waiting items are the ones included.
    openTruncated: data.openTruncated,
    source: data.source,
  });
}
