import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

// GET /api/bordereaux-workbench/binders/[id]/terms
//
// The parsed binder terms behind a breach citation: the clause reference, the
// verbatim clause text, the page it was located on, and whether it was verified
// against the source document.
//
// This is what a clause citation expands to in the UI. No bare clause numbers
// on screen — the same rule UC4 applied to rule ids.

export const runtime = "nodejs";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const binderId = Number(params.id);
  if (!Number.isFinite(binderId)) {
    return Response.json({ error: "binder id must be a number" }, { status: 400 });
  }

  const { data: binder, error: binderErr } = await supabaseAdmin
    .from("dab_binders")
    .select("id, programme_id, umr, coverholder_name, binder_reference, period_start, period_end, document_name, source")
    .eq("id", binderId)
    .maybeSingle();
  if (binderErr) return Response.json({ error: binderErr.message }, { status: 500 });
  if (!binder) return Response.json({ error: `no binder ${binderId}` }, { status: 404 });

  const { data: terms, error } = await supabaseAdmin
    .from("dab_binder_terms")
    .select("id, kind, value, value_number, currency, clause_ref, clause_quote, page, verified")
    .eq("binder_id", binderId)
    .order("id");
  if (error) return Response.json({ error: error.message }, { status: 500 });

  const unverified = (terms ?? []).filter((t) => !t.verified);

  return Response.json({
    binder,
    counts: { total: terms?.length ?? 0, verified: (terms?.length ?? 0) - unverified.length },
    // Stated explicitly rather than left for a consumer to compute: an
    // unverified term must never drive a breach, and anything reading this
    // needs to know without having to notice.
    unverifiedTermIds: unverified.map((t) => t.id),
    terms,
  });
}
