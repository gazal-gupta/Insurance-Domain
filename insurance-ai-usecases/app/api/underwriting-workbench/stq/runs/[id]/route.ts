import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** One run's full dossier and quote package. */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return Response.json({ error: "Invalid run id." }, { status: 400 });

  const { data, error } = await supabaseAdmin.from("uw_stq_runs").select("*").eq("id", id).single();
  if (error) return Response.json({ error: error.message }, { status: error.code === "PGRST116" ? 404 : 500 });
  return Response.json({ run: data });
}
