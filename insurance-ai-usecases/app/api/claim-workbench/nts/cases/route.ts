import { NextRequest } from "next/server";
import { caseStore } from "@/lib/claim-workbench/nts/store";
import { buildPortfolio } from "@/lib/claim-workbench/nts/portfolio";
import { loadNtsConfig } from "@/lib/claim-workbench/nts/sample-pack";

export const dynamic = "force-dynamic";

/** Every stored case, summarised for the worklist and the manager's view. `?as_of=YYYY-MM-DD` sets the ageing date. */
export async function GET(req: NextRequest) {
  const asOf = req.nextUrl.searchParams.get("as_of") ?? undefined;
  const [cases, config] = await Promise.all([caseStore.list(), loadNtsConfig()]);
  return Response.json(buildPortfolio(cases, config, { asOf: asOf && /^\d{4}-\d{2}-\d{2}$/.test(asOf) ? asOf : undefined }));
}

/** Removes a case from the store. Demonstration housekeeping; a production claim file is never deleted. */
export async function DELETE(req: NextRequest) {
  const ref = req.nextUrl.searchParams.get("ref");
  if (!ref) return Response.json({ error: "ref is required." }, { status: 400 });
  const record = await caseStore.load(ref);
  if (!record) return Response.json({ error: `No case ${ref}.` }, { status: 404 });
  if (!record.isSynthetic) return Response.json({ error: "Only sample cases can be removed here." }, { status: 403 });
  await caseStore.remove(ref);
  return Response.json({ removed: ref });
}
