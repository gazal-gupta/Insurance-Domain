import { NextRequest } from "next/server";
import { runSubmissionPipeline } from "@/lib/underwriting-workbench/agents/pipeline";
import { getLine } from "@/lib/underwriting-workbench/lines/registry";
import { providerChainLabel } from "@/lib/underwriting-workbench/llm";
import { SurveyFinding } from "@/lib/underwriting-workbench/survey/types";
import { SubmissionIntake } from "@/lib/underwriting-workbench/intake/types";
import { extractionSchema, ExtractionOutput } from "@/lib/underwriting-workbench/lines/types";
import { supabaseAdmin } from "@/lib/supabase/server";

export const maxDuration = 900;

function errorDetail(err: unknown): string {
  return err instanceof Error
    ? err.message
    : typeof err === "object" && err !== null
      ? JSON.stringify(err)
      : String(err);
}

// Streams one NDJSON-encoded event per line as the pipeline progresses
// (stage_start/stage_complete/stage_error from pipeline.ts, plus a final
// "complete" or "error" event) instead of a single blocking JSON response —
// lets the UI show real backend state instead of an estimated timer.
export async function POST(req: NextRequest) {
  const {
    line: lineId,
    submission_text,
    prior_submission_id,
    survey_analysis_id,
    intake_id,
    extraction: reviewedExtraction,
  } = await req.json();

  if (!submission_text || typeof submission_text !== "string") {
    return new Response(JSON.stringify({ error: "submission_text is required" }), { status: 400 });
  }
  if (!lineId || typeof lineId !== "string") {
    return new Response(JSON.stringify({ error: "line is required" }), { status: 400 });
  }

  let line;
  try {
    line = getLine(lineId);
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 400 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      // If the client disconnects mid-run (closed tab, killed request), the
      // pipeline keeps executing to completion regardless — only the final
      // enqueue attempts fail. Swallow those rather than crashing the
      // route; the DB write in the try block below still happens.
      let closed = false;
      const send = (event: object) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          closed = true;
        }
      };

      try {
        // An attached survey analysis supplies pre-verified, page-cited
        // findings to the risk scorer. Loaded from the stored analysis rather
        // than re-sent by the client, so the evidence used for scoring is
        // exactly what the analyser produced and persisted.
        let surveyFindings: SurveyFinding[] = [];
        const surveyId = Number(survey_analysis_id);
        if (Number.isInteger(surveyId) && surveyId > 0) {
          const { data: surveyRow, error: surveyError } = await supabaseAdmin
            .from("uw_survey_analyses")
            .select("findings")
            .eq("id", surveyId)
            .single();
          if (surveyError || !surveyRow) {
            throw new Error(`Survey analysis ${surveyId} not found`);
          }
          surveyFindings = (surveyRow.findings ?? []) as SurveyFinding[];
          send({
            type: "survey_attached",
            analysis_id: surveyId,
            findingCount: surveyFindings.length,
            message: `${surveyFindings.length} verified survey finding(s) attached — these will be weighed in risk scoring.`,
          });
        }

        // A parsed intake supplies loss-run and schedule totals computed in
        // code. Loaded from the stored record rather than re-sent by the
        // client, for the same reason as the survey: the figures scored are
        // exactly the figures the parser produced and the underwriter saw.
        let intake: SubmissionIntake | undefined;
        const intakeId = Number(intake_id);
        if (Number.isInteger(intakeId) && intakeId > 0) {
          const { data: intakeRow, error: intakeError } = await supabaseAdmin
            .from("uw_submission_intakes")
            .select("loss_runs,schedules,acord_forms,documents,survey_reports,financials")
            .eq("id", intakeId)
            .single();
          if (intakeError || !intakeRow) throw new Error(`Submission intake ${intakeId} not found`);
          intake = {
            documents: (intakeRow.documents ?? []) as SubmissionIntake["documents"],
            lossRuns: (intakeRow.loss_runs ?? []) as SubmissionIntake["lossRuns"],
            schedules: (intakeRow.schedules ?? []) as SubmissionIntake["schedules"],
            acordForms: (intakeRow.acord_forms ?? []) as SubmissionIntake["acordForms"],
            // Defaulted rather than required: intakes stored before these were
            // parsed simply carry none, which is true rather than an error.
            surveyReports: (intakeRow.survey_reports ?? []) as SubmissionIntake["surveyReports"],
            financials: (intakeRow.financials ?? []) as SubmissionIntake["financials"],
            // Stored intakes do not keep slips; a slip is re-read when the pack is run again.
            slips: [],
            cargoDeclarations: [],
            narrativeText: "",
            needsReview: [],
            // A stored intake predates the scanned-document check, so it
            // carries none: true, rather than an error.
            unreadable: [],
          };
          send({
            type: "intake_attached",
            intake_id: intakeId,
            lossRunCount: intake.lossRuns.length,
            scheduleCount: intake.schedules.length,
            message: `Parsed attachments attached — ${intake.lossRuns.length} loss run(s) and ${intake.schedules.length} schedule(s). Their totals were computed in code and will be used as given.`,
          });
        }

        // Validate rather than trust: the extraction comes back from the
        // client after pre-analysis review, so it is re-parsed against the
        // schema and dropped if malformed (the pipeline then re-extracts).
        let approvedExtraction: ExtractionOutput | undefined;
        if (reviewedExtraction) {
          const parsed = extractionSchema.safeParse(reviewedExtraction);
          if (parsed.success) approvedExtraction = parsed.data;
          else console.warn("discarding malformed reviewed extraction:", parsed.error.message);
        }

        const result = await runSubmissionPipeline(
          line,
          submission_text,
          null,
          send,
          surveyFindings,
          approvedExtraction,
          intake
        );

        const { data, error } = await supabaseAdmin
          .from("uw_submissions")
          .insert({
            product_line: line.id,
            applicant_name: result.extraction.applicant_name,
            industry: result.extraction.industry,
            employee_count: result.extraction.employee_count,
            annual_revenue: result.extraction.annual_revenue,
            key_facts: result.extraction.key_facts,
            risk_factors_present: result.extraction.risk_factors_present,
            risk_factors_absent: result.extraction.risk_factors_absent,
            risk_factors_unknown: result.extraction.risk_factors_unknown,
            prior_losses: result.extraction.prior_losses,
            missing_info: result.extraction.missing_info,
            extraction_confidence: result.extraction.extraction_confidence,
            matched_evidence: result.matchedEvidence,
            dimension_scores: result.dimensionScores,
            composite_score: result.compositeScore,
            appetite_decision: result.appetiteDecision,
            decision_rationale: result.decisionRationale,
            triggered_ad_rules: result.triggeredAdRules,
            triggered_mc_failures: result.triggeredMcFailures,
            base_rate: result.pricing.base_rate,
            dimension_multipliers: result.pricing.dimension_multipliers,
            key_loadings: result.pricing.key_loadings,
            suggested_premium_min: result.pricing.suggested_premium_min,
            suggested_premium_expected: result.pricing.suggested_premium_expected,
            suggested_premium_max: result.pricing.suggested_premium_max,
            broker_query_email: `${result.brokerQuery.subject}\n\n${result.brokerQuery.body}`,
            processing_time_ms: result.processingTimeMs,
            total_tokens: result.totalTokens,
            submission_text,
            prior_submission_id: prior_submission_id ?? null,
            stq_eligible: result.stq.stq_eligible,
            stq_failed_criteria: result.stq.failed_criteria,
            routing_target: result.routing.target,
            routing_priority: result.routing.priority,
            routing_reasons: result.routing.routingReasons,
            routing_briefing: result.routing.briefing,
            survey_analysis_id: surveyFindings.length > 0 ? surveyId : null,
            survey_findings: surveyFindings.length > 0 ? surveyFindings : null,
          })
          .select()
          .single();

        if (error) throw error;

        // Backfill the audit rows for this run with the submission they
        // produced. The agents necessarily ran before the submission existed,
        // so without this the audit trail cannot be joined to its decision.
        const { error: auditLinkError } = await supabaseAdmin
          .from("uw_audit_log")
          .update({ submission_id: data.id })
          .eq("run_id", result.runId);
        if (auditLinkError) console.error("audit back-link failed:", auditLinkError);

        // Back-link the analysis to the submission it informed. Non-fatal:
        // the submission itself is already saved, and the forward link on
        // uw_submissions is the authoritative one.
        if (surveyFindings.length > 0) {
          const { error: linkError } = await supabaseAdmin
            .from("uw_survey_analyses")
            .update({ submission_id: data.id })
            .eq("id", surveyId);
          if (linkError) console.error("survey back-link failed:", linkError);
        }

        send({ type: "complete", data: { submission_id: data.id, line: line.id, provider: providerChainLabel(), ...result } });
      } catch (err) {
        console.error("process-submission failed:", err);
        send({ type: "error", message: errorDetail(err) });
      } finally {
        if (!closed) {
          try {
            controller.close();
          } catch {
            // already closed by the runtime (e.g. client disconnected)
          }
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
