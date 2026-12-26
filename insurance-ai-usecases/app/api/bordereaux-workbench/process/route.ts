import { NextRequest } from "next/server";
import path from "node:path";
import { runPipeline, type PipelineEvent } from "@/lib/bordereaux-workbench/agents/pipeline";
import { persistRun } from "@/lib/bordereaux-workbench/agents/persist";
import { loadBinder, UK_PROPERTY_SME } from "@/lib/bordereaux-workbench/binders/uk_property_sme";

// POST /api/bordereaux-workbench/process
//
// Runs the full pipeline and streams progress as NDJSON — one JSON object per
// line, one per pipeline event — then a final `result` line.
//
// The file to process is named rather than uploaded. Upload is a Phase 9
// concern and belongs with the mapping-review screen; naming a demo file keeps
// this route verifiable from a script before any UI exists, which is the whole
// point of doing it in this order.

export const runtime = "nodejs";
export const maxDuration = 300;

const PROGRAMMES = { [UK_PROPERTY_SME.id]: UK_PROPERTY_SME };

interface Body {
  programmeId?: string;
  /** id from the programme's demoFiles. */
  riskFileId?: string;
  claimsFileId?: string;
  /** true = run Agent 1 over the binder PDF; false = use the verified terms file. */
  extractBinder?: boolean;
  daysLate?: number | null;
  /** Marks everything written by this run as authored rather than real. */
  seed?: boolean;
}

export async function POST(req: NextRequest) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "body must be JSON" }, { status: 400 });
  }

  const programme = PROGRAMMES[body.programmeId ?? UK_PROPERTY_SME.id];
  if (!programme) {
    return Response.json(
      { error: `unknown programme "${body.programmeId}"`, known: Object.keys(PROGRAMMES) },
      { status: 400 }
    );
  }

  const riskFile = programme.demoFiles.find((f) => f.id === body.riskFileId);
  if (!riskFile) {
    return Response.json(
      { error: `unknown file "${body.riskFileId}"`, known: programme.demoFiles.map((f) => f.id) },
      { status: 400 }
    );
  }

  const claimsPath = body.claimsFileId
    ? path.join(process.cwd(), "data", "bordereaux-workbench", "demo", programme.id, `${body.claimsFileId}.xlsx`)
    : undefined;

  const encoder = new TextEncoder();
  // Set in cancel(). Without it, a user navigating away mid-run crashes the
  // route with ERR_INVALID_STATE on the next enqueue.
  let closed = false;

  const stream = new ReadableStream({
    async start(controller) {
      const write = (obj: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
        } catch {
          closed = true;
        }
      };

      try {
        const preset = body.extractBinder ? undefined : (await loadBinder()).terms;
        if (preset) {
          write({ type: "binder_loaded", terms: preset.length, source: "verified terms file" });
        }

        const result = await runPipeline({
          riskFilePath: riskFile.path,
          claimsFilePath: claimsPath,
          binderPdfPath: programme.binderDocumentPath,
          binderGuidance: programme.binderPromptGuidance,
          coverholderName: "Kestrel Underwriting Limited",
          period: riskFile.label,
          additionalMandatoryFields: programme.additionalMandatoryFields,
          presetTerms: preset,
          daysLate: body.daysLate ?? null,
          onEvent: (e: PipelineEvent) => write(e),
        });

        const saved = await persistRun({
          result,
          programmeId: programme.id,
          coverholderName: result.binder?.coverholderName ?? "Kestrel Underwriting Limited",
          umr: result.binder?.umr ?? null,
          binderReference: null,
          periodStart: null,
          periodEnd: null,
          binderDocumentName: path.basename(programme.binderDocumentPath),
          riskFileName: path.basename(riskFile.path),
          terms: result.terms,
          source: body.seed ? "seed" : "real",
          daysLate: body.daysLate ?? null,
        });

        write({
          type: "result",
          runId: result.runId,
          fileId: saved.fileId,
          binderId: saved.binderId,
          decision: result.decision,
          decisionReasons: result.decisionReasons,
          findings: result.findings.length,
          rowsInserted: saved.rowsInserted,
          findingsInserted: saved.findingsInserted,
          auditRowsLinked: saved.auditRowsLinked,
          rejectedFindings: saved.rejected,
          notAssessed: result.notAssessed,
          unresolvedColumns: result.deterministic.mapping.unresolved.map((u) => ({
            column: u.column,
            header: u.header,
            reason: u.reason,
          })),
          totalMs: result.totalMs,
          // Each agent's own working, so the UI can show what it did rather
          // than only what came out at the end.
          working: {
            profile: result.deterministic.profile,
            mappedColumns: result.deterministic.mapping.resolved.map((r) => ({
              column: r.column,
              header: r.header,
              field: r.crsFieldId,
              basis: r.basis,
            })),
            mapperDecisions: result.mapping?.decisions ?? [],
            accumulation: {
              totalSumInsured: result.deterministic.accumulation.totalSumInsured,
              totalGrossPremium: result.deterministic.accumulation.totalGrossPremium,
              aggregateCap: result.deterministic.accumulation.aggregateCap,
              aggregateUsedPct: result.deterministic.accumulation.aggregateUsedPct,
              concentrations: result.deterministic.accumulation.concentrations,
            },
            screening: {
              namesScreened: result.deterministic.screening.namesScreened,
              listPublished: result.deterministic.screening.listPublished,
              taxAssessed: result.deterministic.screening.taxAssessed,
            },
            reconciliation: result.deterministic.reconciliation
              ? {
                  claimsMatched: result.deterministic.reconciliation.claimsMatched,
                  claimsOrphaned: result.deterministic.reconciliation.claimsOrphaned,
                  totalIncurred: result.deterministic.reconciliation.totalIncurred,
                }
              : null,
            metrics: result.coverholder?.metrics ?? [],
            observations: result.coverholder?.output?.observations ?? [],
            consumerDuty: result.coverholder?.output?.consumer_duty_commentary ?? null,
            recommendedActions: result.coverholder?.output?.recommended_actions ?? [],
            auditPack: result.auditPack?.output ?? null,
            auditPackInvented: result.auditPack?.invented ?? [],
            guardrails: {
              citationsChecked: result.deterministic.citationChecks.length,
              citationsBlocked: result.deterministic.citationChecks.filter((c) => c.verdict === "blocked").length,
              supportChecked: result.supportChecks.length,
              supportBlocked: result.supportChecks.filter((c) => c.verdict === "blocked").length,
              supportWeak: result.supportChecks.filter((c) => c.verdict === "weak").length,
              judgeRan: result.supportChecks.some((c) => c.judge !== "not_run"),
            },
            terms: result.terms.map((t) => ({
              id: t.id,
              kind: t.kind,
              clause_ref: t.clause_ref,
              page: t.page,
              verified: t.verified,
            })),
          },
        });
      } catch (err) {
        write({ type: "error", agent: "pipeline", message: err instanceof Error ? err.message : String(err) });
      } finally {
        if (!closed) controller.close();
      }
    },
    cancel() {
      closed = true;
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}
