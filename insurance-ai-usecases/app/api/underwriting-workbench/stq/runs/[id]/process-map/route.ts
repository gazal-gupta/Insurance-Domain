import { NextRequest } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * The process map for a run: what ran, why, and with what.
 *
 * `?format=text` returns the rendered trace, which is what goes into a file
 * note or a model-governance pack. The JSON form is for the UI when one exists.
 */
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return Response.json({ error: "Invalid run id." }, { status: 400 });
  if (!isSupabaseConfigured()) {
    return Response.json({ error: "A database is required: the process map is stored with the run." }, { status: 503 });
  }

  const { data, error } = await supabaseAdmin
    .from("uw_stq_runs")
    .select("id, submission_ref, process_map, process_map_text")
    .eq("id", id)
    .single();
  if (error || !data) return Response.json({ error: error?.message ?? "Run not found." }, { status: 404 });

  if (req.nextUrl.searchParams.get("format") === "text") {
    return new Response(data.process_map_text ?? "No process map was recorded for this run.", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return Response.json({
    submission_ref: data.submission_ref,
    process_map: data.process_map,
    process_map_text: data.process_map_text,
  });
}
