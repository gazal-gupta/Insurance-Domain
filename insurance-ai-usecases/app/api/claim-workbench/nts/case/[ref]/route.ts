import { NextRequest } from "next/server";
import { actOnCase, CaseNotFound, viewOf } from "@/lib/claim-workbench/nts/case-service";
import { caseStore } from "@/lib/claim-workbench/nts/store";
import { CaseAction, GateRefused } from "@/lib/claim-workbench/nts/workflow";

export const dynamic = "force-dynamic";

/** The case as the screen needs it. `?version=N` reads an earlier dossier; gates always reflect the current one. */
export async function GET(req: NextRequest, { params }: { params: { ref: string } }) {
  const record = await caseStore.load(params.ref);
  if (!record) return Response.json({ error: `No case ${params.ref}.` }, { status: 404 });
  const version = Number(req.nextUrl.searchParams.get("version")) || undefined;
  return Response.json(viewOf(record, version));
}

/**
 * Applies one human action at a gate. The case is held on the server and the
 * rules are enforced by the workflow engine; the request carries only who is
 * acting and what they are doing. There is no sign-on in this build, so the
 * actor is taken from the request — a production build takes it from the session.
 */
export async function POST(req: NextRequest, { params }: { params: { ref: string } }) {
  let action: CaseAction;
  try {
    action = (await req.json()).action as CaseAction;
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (!action?.type) return Response.json({ error: "An action is required." }, { status: 400 });

  try {
    const record = await actOnCase(params.ref, action);
    return Response.json(viewOf(record));
  } catch (err) {
    if (err instanceof GateRefused) {
      const record = await caseStore.load(params.ref);
      return Response.json({ refused: true, reason: err.message, ...(record ? viewOf(record) : {}) }, { status: 409 });
    }
    if (err instanceof CaseNotFound) return Response.json({ error: err.message }, { status: 404 });
    console.error("nts case action failed:", err);
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
