import { NextResponse } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const LIST_COLUMNS =
  "id,created_at,claim_ref,status,claimant_name,claim_type,coverage_status,severity_band,severity_score,reserve_recommended,fraud_risk,stp_eligible,handler_team,priority,processing_time_ms,total_tokens";

// Columns the dashboard is allowed to sort by — never interpolate a raw
// query-string value into an order clause.
const SORTABLE = new Set([
  "claim_ref",
  "created_at",
  "claimant_name",
  "claim_type",
  "status",
  "severity_band",
  "severity_score",
  "fraud_risk",
  "stp_eligible",
  "reserve_recommended",
  "handler_team",
]);

const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 200;

function parseIds(raw: string | null): number[] | null {
  if (!raw) return null;
  const ids = raw
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);
  return ids.length > 0 ? ids : null;
}

// One page of claims for the portfolio dashboard, plus KPIs computed in the
// database over the whole filtered set. Filtering, sorting and aggregation
// all happen in Postgres, so response size is bounded by the page size no
// matter how many claims exist.
export async function GET(request: Request) {
  // Returned before the query is built: constructing one touches the Supabase
  // client, which throws without credentials — and Next.js collects every
  // route at build time, so one unguarded route fails the whole build.
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ claims: [], total: 0, page: 1, pageSize: DEFAULT_PAGE_SIZE, summary: null, unavailable: "No database is configured, so no claims are saved." });
  }

  const params = new URL(request.url).searchParams;
  const status = params.get("status") || null;
  const severity = params.get("severity") || null;
  const fraud = params.get("fraud") || null;
  const ids = parseIds(params.get("ids"));

  const sortParam = params.get("sort") ?? "created_at";
  const sort = SORTABLE.has(sortParam) ? sortParam : "created_at";
  const ascending = params.get("dir") === "asc";

  const pageSize = Math.min(
    MAX_PAGE_SIZE,
    Math.max(1, Number(params.get("pageSize")) || DEFAULT_PAGE_SIZE)
  );
  const page = Math.max(1, Number(params.get("page")) || 1);
  const from = (page - 1) * pageSize;

  let rowsQuery = supabaseAdmin
    .from("fnol_claims")
    .select(LIST_COLUMNS, { count: "exact" })
    .order(sort, { ascending, nullsFirst: false })
    .order("id", { ascending: false }) // stable tiebreak so pages never overlap
    .range(from, from + pageSize - 1);
  if (status) rowsQuery = rowsQuery.eq("status", status);
  if (severity) rowsQuery = rowsQuery.eq("severity_band", severity);
  if (fraud) rowsQuery = rowsQuery.eq("fraud_risk", fraud);
  if (ids) rowsQuery = rowsQuery.in("id", ids);

  const [rowsRes, summaryRes] = await Promise.all([
    rowsQuery,
    supabaseAdmin.rpc("fnol_portfolio_summary", {
      p_status: status,
      p_severity_band: severity,
      p_fraud_risk: fraud,
      p_ids: ids,
    }),
  ]);

  if (rowsRes.error) {
    return NextResponse.json({ error: rowsRes.error.message }, { status: 500 });
  }
  if (summaryRes.error) {
    return NextResponse.json(
      {
        error: `Portfolio summary unavailable: ${summaryRes.error.message}. Apply the latest database migrations (supabase db push).`,
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    claims: rowsRes.data,
    total: rowsRes.count ?? 0,
    page,
    pageSize,
    summary: summaryRes.data,
  });
}
