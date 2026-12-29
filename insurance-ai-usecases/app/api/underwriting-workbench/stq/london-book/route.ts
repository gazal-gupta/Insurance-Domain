import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { buildLondonBook, type LondonBookEntry } from "@/lib/underwriting-workbench/stq/london-book";
import type { LondonMarketAnalysis } from "@/lib/underwriting-workbench/stq/london-market";
import { propertyStqProfile } from "@/lib/underwriting-workbench/stq/profiles/registry";
import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { loadSamplePackFiles, SAMPLE_PACKS } from "@/lib/underwriting-workbench/stq/sample-pack";

export const dynamic = "force-dynamic";

/** The shipped packs that carry a slip. Found by their files, not listed by hand. */
const SLIP_SAMPLES = ["SUB-2026-0106", "SUB-2026-0107"];

/**
 * The London-market book: every saved run that carried a slip, newest run per
 * submission, aggregated with the treaty as it stands today.
 *
 * With nothing saved, `?samples=1` runs the shipped slip packs through the
 * real pipeline and returns them as synthetic — never written, and labelled
 * so, because a demonstration presented as a book is the failure the ledger
 * exists to prevent. It is a request, not a default: each sample is a full
 * run, and with a model configured that spends model calls.
 */
export async function GET(req: Request) {
  const wantSamples = new URL(req.url).searchParams.get("samples") === "1";
  let treaty = null;
  let configVersion: number | null = null;
  try {
    const { config, stamp } = await propertyStqProfile.loadConfigWithStamp();
    treaty = config.londonMarket?.treaty ?? null;
    configVersion = stamp.version;
  } catch {
    treaty = null;
  }

  const entries: LondonBookEntry[] = [];
  let unavailable: string | null = null;

  if (isSupabaseConfigured()) {
    const { data, error } = await supabaseAdmin
      .from("uw_stq_runs")
      .select("id, created_at, submission_ref, is_synthetic, lm:dossier->londonMarket, ins:dossier->executiveSummary->insured")
      .not("dossier->londonMarket", "is", null)
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) return Response.json({ error: error.message }, { status: 500 });
    for (const r of data ?? []) {
      entries.push({
        runId: String(r.id),
        ref: (r.submission_ref as string) ?? null,
        insured: (r.ins as string) ?? null,
        createdAt: r.created_at as string,
        synthetic: Boolean(r.is_synthetic),
        analysis: r.lm as unknown as LondonMarketAnalysis,
      });
    }
    if (entries.length === 0) unavailable = "No saved run has carried a London-market slip yet. Run sample F or G, or show the shipped slips below.";
  } else {
    unavailable = "No database is configured, so no runs are saved and there is no book. The shipped slips can be shown below; nothing is written.";
  }

  let source: "saved" | "live-sample" = "saved";
  if (entries.length === 0 && wantSamples) {
    source = "live-sample";
    for (const ref of SLIP_SAMPLES) {
      const pack = SAMPLE_PACKS.find((p) => p.ref === ref);
      if (!pack) continue;
      const result = await runStqPipeline({ lineId: pack.lineId, files: await loadSamplePackFiles(ref), submissionRef: pack.marketRef });
      const a = result.dossier.londonMarket;
      if (!a) continue;
      entries.push({ runId: `sample-${ref}`, ref: pack.marketRef, insured: result.dossier.executiveSummary.insured, createdAt: new Date().toISOString(), synthetic: true, analysis: a });
    }
  }

  return Response.json({
    source,
    databaseConfigured: isSupabaseConfigured(),
    unavailable: entries.length === 0 ? unavailable : null,
    configVersion,
    book: buildLondonBook(entries, treaty),
  });
}
