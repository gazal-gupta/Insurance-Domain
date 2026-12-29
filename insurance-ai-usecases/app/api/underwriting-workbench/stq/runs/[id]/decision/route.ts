import { NextRequest } from "next/server";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";
import { RiskDossier, QuotePackage, StqState } from "@/lib/underwriting-workbench/stq/types";
import { SubmissionState } from "@/lib/underwriting-workbench/stq/state";

export const dynamic = "force-dynamic";

const DECISIONS = ["Approve", "Amend", "Refer", "Decline"] as const;
type Decision = (typeof DECISIONS)[number];

/**
 * What the workbench was effectively recommending, reduced to the same
 * vocabulary the underwriter decides in — so "did they agree" is a comparison
 * rather than a judgement call.
 */
function impliedRecommendation(dossier: RiskDossier, quote: QuotePackage): Decision {
  if (dossier.appetite?.decision === "Decline" || quote.status === "DECLINED") return "Decline";
  if (quote.status === "QUOTE_READY") return "Approve";
  return "Refer";
}

/**
 * Records the underwriter's decision.
 *
 * "The AI recommends, the human decides" is only a real control if the human's
 * decision is captured with the same rigour as the recommendation — including
 * when it differs and why. So:
 *
 *  - the override flag is computed here by comparing the decision against the
 *    recommendation, never accepted from the client: an override that can be
 *    reported as agreement is not a control;
 *  - overriding requires a reason, and the request is rejected without one;
 *  - the dossier is snapshotted, because a decision without the evidence it
 *    rested on cannot be reviewed later, and re-running would rewrite it.
 */
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return Response.json({ error: "Invalid run id." }, { status: 400 });
  if (!isSupabaseConfigured()) {
    return Response.json(
      { error: "A database is required to record a decision — an unrecorded decision is not an audit trail." },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const decision = String(body.decision ?? "") as Decision;
  if (!DECISIONS.includes(decision)) {
    return Response.json({ error: `decision must be one of: ${DECISIONS.join(", ")}.` }, { status: 400 });
  }

  const { data: run, error } = await supabaseAdmin
    .from("uw_stq_runs")
    .select("id, submission_ref, dossier, quote_package, composite_score, quote_status")
    .eq("id", id)
    .single();
  if (error || !run) return Response.json({ error: error?.message ?? "Run not found." }, { status: 404 });

  const dossier = run.dossier as RiskDossier;
  const quote = run.quote_package as QuotePackage;
  const recommendation = impliedRecommendation(dossier, quote);

  // Computed, not supplied.
  const overrideFlag = decision !== recommendation;
  const overrideReason = typeof body.override_reason === "string" ? body.override_reason.trim() : "";

  if (overrideFlag && overrideReason.length < 10) {
    return Response.json(
      {
        error: `This decision (${decision}) differs from the workbench's position (${recommendation}), so an override reason is required — at least a sentence explaining the underwriting judgement behind it.`,
        recommendation,
        override: true,
      },
      { status: 400 }
    );
  }

  // A decision to Amend without a revised premium leaves the file saying the
  // price changed without recording what to.
  const amendedPremium = body.amended_premium == null ? null : Number(body.amended_premium);
  if (decision === "Amend" && (amendedPremium == null || !Number.isFinite(amendedPremium))) {
    return Response.json({ error: "An amended decision must state the revised premium." }, { status: 400 });
  }

  const { data: saved, error: insertError } = await supabaseAdmin
    .from("uw_stq_decisions")
    .insert({
      stq_run_id: run.id,
      submission_ref: run.submission_ref,
      ai_recommendation: recommendation,
      ai_composite_score: run.composite_score,
      ai_quote_status: run.quote_status,
      decision,
      decided_by: typeof body.decided_by === "string" ? body.decided_by : null,
      rationale: typeof body.rationale === "string" ? body.rationale : null,
      override_flag: overrideFlag,
      override_reason: overrideFlag ? overrideReason : null,
      amended_premium: amendedPremium,
      dossier_snapshot: dossier,
    })
    .select("id, created_at")
    .single();
  if (insertError) return Response.json({ error: insertError.message }, { status: 500 });

  // Move the run's workflow state to match what was decided.
  //
  // Approving and overriding are different states, not one "decided". The
  // ledger is where somebody asks how a book is being handled, and a column
  // that says QUOTE_READY for both cannot answer it — the disagreement would
  // live only inside the decision row.
  const nextState: StqState =
    decision === "Decline" ? "DECLINED" : decision === "Refer" ? "REFERRED" : overrideFlag ? "UW_OVERRIDE" : "UW_APPROVED";
  const reason = `${decision} by ${body.decided_by ?? "underwriter"}${overrideFlag ? ` — overriding the workbench position of ${recommendation}` : ""}.`;

  // Through the machine, so an impossible transition is caught rather than
  // written. The decision itself is already saved: losing the state update is
  // bad, losing the decision would be worse, so a refusal here is logged and
  // reported rather than thrown.
  let transition;
  try {
    const sm = SubmissionState.fromHistory(dossier.stateHistory ?? []);
    transition = sm.transition(nextState, reason, "underwriter");
  } catch (err) {
    console.error("state transition after decision refused:", err instanceof Error ? err.message : err);
    return Response.json({
      decision_id: saved.id,
      decided_at: saved.created_at,
      decision,
      recommendation,
      override: overrideFlag,
      state: dossier.state,
      state_warning: `The decision was recorded, but the run could not move from ${dossier.state} to ${nextState}.`,
    });
  }

  const { error: stateError } = await supabaseAdmin
    .from("uw_stq_runs")
    .update({ state: nextState, state_history: [...(dossier.stateHistory ?? []), transition] })
    .eq("id", run.id);
  if (stateError) console.error("state update after decision failed:", stateError.message);

  return Response.json({
    decision_id: saved.id,
    decided_at: saved.created_at,
    decision,
    recommendation,
    override: overrideFlag,
    state: nextState,
  });
}

/** The decision history for a run. */
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return Response.json({ error: "Invalid run id." }, { status: 400 });
  if (!isSupabaseConfigured()) return Response.json({ decisions: [] });

  const { data, error } = await supabaseAdmin
    .from("uw_stq_decisions")
    .select("id, created_at, decision, decided_by, rationale, override_flag, override_reason, ai_recommendation, amended_premium")
    .eq("stq_run_id", id)
    .order("created_at", { ascending: false });
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ decisions: data ?? [] });
}
