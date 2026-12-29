import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { buildBrokerRequest, renderBrokerRequest } from "@/lib/underwriting-workbench/stq/broker-loop";
import { RiskDossier, StateTransition } from "@/lib/underwriting-workbench/stq/types";
import { SubmissionState } from "@/lib/underwriting-workbench/stq/state";
import { sendEmail, isEmailConfigured } from "@/lib/underwriting-workbench/stq/email";
import { composeBrokerEmail } from "@/lib/underwriting-workbench/stq/broker-email";
import { DOCUMENT_KIND_LABEL } from "@/lib/underwriting-workbench/stq/doc-kinds";

export const dynamic = "force-dynamic";

/**
 * Builds — and records — the request to the broker for a run.
 *
 * Derived from the run's own dossier rather than from anything the client
 * sends, so what was asked always traces to a finding that raised it.
 */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return Response.json({ error: "Invalid run id." }, { status: 400 });

  // The broker's address is not something intake extracts today — no document
  // this workbench parses declares one reliably enough to trust unattended —
  // so it comes from whoever is sending the request, the same way the files
  // that started the run did. Absent, the request is still built and recorded;
  // it is only the email that is skipped, and the response says so.
  let brokerEmail: string | null = null;
  let brokerName: string | null = null;
  try {
    const body = await req.json();
    if (typeof body?.broker_name === "string" && body.broker_name.trim()) brokerName = body.broker_name.trim();
    if (typeof body?.broker_email === "string" && body.broker_email.trim()) {
      brokerEmail = body.broker_email.trim();
    }
  } catch {
    // No body, or not JSON — a request with nothing to send to.
  }

  if (!isSupabaseConfigured()) {
    return Response.json(
      { error: "A database is required to record a broker request. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY." },
      { status: 503 }
    );
  }

  const { data: run, error } = await supabaseAdmin
    .from("uw_stq_runs")
    .select("id, submission_ref, dossier, state, state_history")
    .eq("id", id)
    .single();
  if (error || !run) return Response.json({ error: error?.message ?? "Run not found." }, { status: 404 });

  const dossier = run.dossier as RiskDossier;
  const request = buildBrokerRequest(dossier);
  if (request.items.length === 0) {
    return Response.json({
      request,
      recorded: false,
      note: "Nothing outstanding — no request was created.",
      email: { sent: false, provider: null, reason: "Nothing outstanding — no request was created.", providerMessageId: null },
    });
  }

  const composed = composeBrokerEmail({
    reference: run.submission_ref,
    insured: dossier.executiveSummary.insured,
    brokerName,
    quoteBy: dossier.executiveSummary.quoteDeadline,
    received: (dossier.documents ?? []).map((doc) => ({ fileName: doc.fileName, kindLabel: DOCUMENT_KIND_LABEL[doc.kind] ?? "other document" })),
    asks: request.items.map((i) => ({ item: i.item, why: i.why, urgency: i.urgency })),
  });
  // The record keeps the plain list as well: it is what an auditor matches a reply against.
  const requestText = `${renderBrokerRequest(request, dossier.executiveSummary.insured)}\n\n--- Email as sent ---\n${composed.text}`;

  // The send itself, before the row is written, so the row records what
  // actually happened rather than what was merely attempted. The condition to
  // send at all is exactly the condition to record a request in the first
  // place — items.length > 0, checked above — never a model's judgement that
  // the submission "seems incomplete".
  const emailResult = brokerEmail
    ? await sendEmail({
        to: brokerEmail,
        subject: composed.subject,
        text: composed.text,
        html: composed.html,
      })
    : {
        sent: false,
        provider: null as "resend" | null,
        reason: isEmailConfigured() ? "No broker email address was given with this request." : "No email provider is configured (RESEND_API_KEY is unset).",
        providerMessageId: null as string | null,
      };

  const { data: saved, error: insertError } = await supabaseAdmin
    .from("uw_stq_broker_requests")
    .insert({
      stq_run_id: run.id,
      submission_ref: run.submission_ref,
      items: request.items,
      request_text: requestText,
      status: "open",
      email_to: brokerEmail,
      email_sent: emailResult.sent,
      email_provider: emailResult.provider,
      email_reason: emailResult.reason,
      email_sent_at: emailResult.sent ? new Date().toISOString() : null,
    })
    .select("id")
    .single();
  if (insertError) return Response.json({ error: insertError.message }, { status: 500 });

  // Waiting on the broker is a state, not an absence of one. Recording the
  // request without moving the run leaves it indistinguishable from one nobody
  // has chased — and "how many are awaiting broker information" is the
  // question these states exist to answer.
  let stateWarning: string | null = null;
  try {
    const history = (run.state_history as StateTransition[] | null) ?? [];
    const sm = SubmissionState.fromHistory(history);
    const transition = sm.transition(
      "AWAITING_BROKER",
      `${request.items.length} item(s) requested from the broker.`,
      "underwriter"
    );
    const { error: stateError } = await supabaseAdmin
      .from("uw_stq_runs")
      .update({ state: "AWAITING_BROKER", state_history: [...history, transition] })
      .eq("id", run.id);
    if (stateError) stateWarning = stateError.message;
  } catch (err) {
    // The request is sent either way; a run that cannot legally move says so
    // rather than silently staying where it was.
    stateWarning = err instanceof Error ? err.message : String(err);
  }
  if (stateWarning) console.error("state update after broker request failed:", stateWarning);

  return Response.json({
    broker_request_id: saved.id,
    request,
    requestText,
    recorded: true,
    state: stateWarning ? run.state : "AWAITING_BROKER",
    state_warning: stateWarning,
    email: emailResult,
  });
}

/** The open request for a run, if there is one. */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return Response.json({ error: "Invalid run id." }, { status: 400 });
  if (!isSupabaseConfigured()) return Response.json({ requests: [] });

  const { data, error } = await supabaseAdmin
    .from("uw_stq_broker_requests")
    .select("*")
    .eq("stq_run_id", id)
    .order("created_at", { ascending: false });
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ requests: data ?? [] });
}
