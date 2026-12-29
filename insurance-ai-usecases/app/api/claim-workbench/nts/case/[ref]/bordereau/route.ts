import { caseStore } from "@/lib/claim-workbench/nts/store";
import { liveBordereauRow } from "@/lib/claim-workbench/nts/case-service";
import { bordereauCsv } from "@/lib/claim-workbench/nts/market";

export const dynamic = "force-dynamic";

/** This claim as one row of a claims bordereau, from the approved reserve and confirmed payments. */
export async function GET(_req: Request, { params }: { params: { ref: string } }) {
  const record = await caseStore.load(params.ref);
  if (!record) return Response.json({ error: `No case ${params.ref}.` }, { status: 404 });
  return new Response(bordereauCsv(liveBordereauRow(record)), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${record.claimRef}_claims_bordereau_row.csv"` },
  });
}
