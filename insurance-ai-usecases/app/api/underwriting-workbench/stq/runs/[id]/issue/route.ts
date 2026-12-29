import { NextRequest } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { RiskDossier, QuotePackage, StateTransition } from "@/lib/underwriting-workbench/stq/types";
import { SubmissionState } from "@/lib/underwriting-workbench/stq/state";

export const dynamic = "force-dynamic";

/**
 * Issues the quote to the broker: the run moves to QUOTED.
 *
 * QUOTE_READY and QUOTED are deliberately two states. The first is the
 * workbench's position — a price it would stand behind. The second is an act
 * with a date on it and a person behind it, and it is the one the business
 * counts. Collapsing them would make "quotes issued this week" a count of
 * dossiers the machine finished, which is a different number and a flattering
 * one.
 *
 * Nothing here sends an email: the POC has no broker mail integration for
 * outbound, so this records that a human issued it and when. The dossier's own
 * "what is not real" panel already carries that limit, and the response says it
 * too rather than letting the caller assume delivery.
 */
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return Response.json({ error: "Invalid run id." }, { status: 400 });
  if (!isSupabaseConfigured()) {
    return Response.json(
      { error: "A database is required to issue a quote — an unrecorded issue is not a record of one." },
      { status: 503 }
    );
  }

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    // An empty body is fine: issued_by is the only thing worth sending.
  }

  const { data: run, error } = await supabaseAdmin
    .from("uw_stq_runs")
    .select("id, submission_ref, state, state_history, dossier, quote_package")
    .eq("id", id)
    .single();
  if (error || !run) return Response.json({ error: error?.message ?? "Run not found." }, { status: 404 });

  const quote = run.quote_package as QuotePackage | null;
  const dossier = run.dossier as RiskDossier;

  // A price is what gets issued. Without one there is nothing to send, and a
  // QUOTED run with no figure on it is a record of an act that cannot have
  // happened.
  if (!quote || quote.premium?.expected == null) {
    return Response.json(
      {
        error:
          "This run produced no indicative premium, so there is nothing to issue. A quote can only be issued against a price the workbench actually reached.",
      },
      { status: 409 }
    );
  }

  const issuedBy = typeof body.issued_by === "string" && body.issued_by.trim() ? body.issued_by.trim() : null;
  const history = (run.state_history as StateTransition[] | null) ?? dossier.stateHistory ?? [];

  let transition: StateTransition;
  try {
    const sm = SubmissionState.fromHistory(history);
    transition = sm.transition(
      "QUOTED",
      `Quote issued to the broker at ${Math.round(quote.premium.expected).toLocaleString("en-GB")}${issuedBy ? ` by ${issuedBy}` : ""}.`,
      "underwriter"
    );
  } catch (err) {
    // Issuing from a state that has not been decided is the case this catches:
    // a quote sent before anybody approved it is the control failing, not a
    // transition to be forced.
    return Response.json(
      {
        error: `This run is ${run.state} and cannot be issued from there. ${err instanceof Error ? err.message : String(err)}`,
        state: run.state,
      },
      { status: 409 }
    );
  }

  const { error: updateError } = await supabaseAdmin
    .from("uw_stq_runs")
    .update({ state: "QUOTED", state_history: [...history, transition] })
    .eq("id", run.id);
  if (updateError) return Response.json({ error: updateError.message }, { status: 500 });

  return Response.json({
    state: "QUOTED",
    submission_ref: run.submission_ref,
    premium: quote.premium.expected,
    issued_at: transition.at,
    issued_by: issuedBy,
    note: "Recorded as issued. Nothing was sent: this workbench has no outbound broker mail, so delivery is somebody's separate act.",
  });
}
