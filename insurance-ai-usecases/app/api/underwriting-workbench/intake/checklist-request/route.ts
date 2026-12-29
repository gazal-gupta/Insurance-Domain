import { NextRequest, NextResponse } from "next/server";
import { evaluateIntakeChecklist, renderChecklistRequest } from "@/lib/underwriting-workbench/stq/intake-checklist";
import { sendEmail } from "@/lib/underwriting-workbench/stq/email";
import { DocumentKind } from "@/lib/underwriting-workbench/intake/types";

export const dynamic = "force-dynamic";

/**
 * Asks the broker for whatever the checklist says is still outstanding.
 *
 * The client says which kinds of document arrived; what is missing is worked
 * out here from the line's own config, never accepted from the client, so the
 * email cannot ask for something the line does not require. Nothing is
 * persisted: at intake there is no run to attach a request to, and the
 * response says so.
 */
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Expected JSON." }, { status: 400 });
  }
  const line = typeof body.line === "string" ? body.line : "";
  const brokerEmail = typeof body.broker_email === "string" ? body.broker_email.trim() : "";
  const kinds = Array.isArray(body.document_kinds) ? body.document_kinds.filter((k): k is string => typeof k === "string") : [];
  if (!line) return NextResponse.json({ error: "line is required." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(brokerEmail)) {
    return NextResponse.json({ error: "A valid broker email address is required." }, { status: 400 });
  }

  const checklist = await evaluateIntakeChecklist(line, kinds.map((kind) => ({ kind: kind as DocumentKind })));
  if (!checklist.available) return NextResponse.json({ error: checklist.reason }, { status: 400 });
  if (checklist.complete) {
    return NextResponse.json({ sent: false, reason: "Nothing is outstanding, so no request was sent.", persisted: false });
  }

  const reference = typeof body.reference === "string" ? body.reference : null;
  const insured = typeof body.insured === "string" ? body.insured : null;
  const brokerName = typeof body.broker_name === "string" ? body.broker_name : null;
  // Listed back to the broker as "what we received"; display only. What is
  // missing is still worked out from the kinds alone, above.
  const received = Array.isArray(body.documents)
    ? body.documents
        .filter((d): d is { fileName: string; kind: string } => !!d && typeof (d as { fileName?: unknown }).fileName === "string")
        .map((d) => ({ fileName: d.fileName, kind: typeof d.kind === "string" ? d.kind : "unknown" }))
    : [];
  const { subject, text, html } = renderChecklistRequest(checklist.missing, { reference, insured, brokerName, received });
  const result = await sendEmail({ to: brokerEmail, subject, text, html });
  return NextResponse.json({ ...result, persisted: false, requested: checklist.missing.map((m) => m.label) });
}
