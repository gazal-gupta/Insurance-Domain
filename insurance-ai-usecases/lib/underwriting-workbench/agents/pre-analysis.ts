import { runAgent } from "@/lib/underwriting-workbench/agents/run";
import { buildExtractionPrompt } from "@/lib/underwriting-workbench/prompts/generic";
import { extractionSchema, ExtractionOutput, LineConfig } from "@/lib/underwriting-workbench/lines/types";
import { InternalHistory, loadInternalHistory } from "@/lib/underwriting-workbench/agents/internal-history";

/**
 * Headline facts an underwriter wants to eyeball before authorising the full
 * (slow, metered) agent run. Every field is derived from the extraction — none
 * of it is a separate model call, so the summary can never disagree with the
 * data the pipeline will actually score.
 */
export interface PreAnalysisSummary {
  applicantName: string | null;
  region: string | null;
  riskType: string | null;
  riskValue: string | null;
  employeeCount: number | null;
  priorLossCount: number;
  unremediatedLossCount: number;
  riskFactorsAbsentCount: number;
  missingInfoCount: number;
  extractionConfidence: number;
}

export interface PreAnalysisResult {
  extraction: ExtractionOutput;
  summary: PreAnalysisSummary;
  /**
   * What the book already knows about this applicant. Surfaced at the gate
   * rather than after scoring, because "we declined this six months ago" is
   * a reason to stop before spending the rest of the pipeline.
   */
  history: InternalHistory;
  tokens: number;
  durationMs: number;
}

const REGION_LABEL = /location|region|address|site|domicile|jurisdiction|territory|country|state|city/i;
const VALUE_LABEL = /tiv|total insured|sum insured|insured value|declared value|limit|revenue|turnover|throughput/i;
const TYPE_LABEL = /occupancy|trade|industry|business|class of business|use of premises|operation/i;

function findFact(extraction: ExtractionOutput, pattern: RegExp): string | null {
  const hit = extraction.key_facts.find((f) => pattern.test(f.label));
  if (!hit) return null;
  return hit.value?.trim() ? `${hit.value}` : hit.label;
}

export function summarise(line: LineConfig, extraction: ExtractionOutput): PreAnalysisSummary {
  // Region/value/type aren't first-class extraction fields because they mean
  // different things per line (property location vs. cyber domicile), so they
  // are pulled from key_facts by label, falling back to the typed fields.
  const region = findFact(extraction, REGION_LABEL);
  const valueFromFacts = findFact(extraction, VALUE_LABEL);
  const typeFromFacts = findFact(extraction, TYPE_LABEL);

  return {
    applicantName: extraction.applicant_name,
    region,
    riskType: extraction.industry ?? typeFromFacts ?? line.label,
    riskValue: valueFromFacts ?? extraction.annual_revenue,
    employeeCount: extraction.employee_count,
    priorLossCount: extraction.prior_losses.length,
    unremediatedLossCount: extraction.prior_losses.filter((l) => l.remediated === false).length,
    riskFactorsAbsentCount: extraction.risk_factors_absent.length,
    missingInfoCount: extraction.missing_info.length,
    extractionConfidence: extraction.extraction_confidence,
  };
}

/**
 * Runs extraction only — the cheap first leg of the pipeline — so the
 * underwriter can review what was understood from the submission and then
 * decide whether to authorise scoring, pricing, and drafting. The extraction
 * is handed back so the full run can reuse it instead of paying for the same
 * call twice.
 */
export async function runPreAnalysis(
  line: LineConfig,
  submissionText: string
): Promise<PreAnalysisResult> {
  const result = await runAgent({
    agentName: "agent1_extraction_preanalysis",
    systemPrompt: buildExtractionPrompt(line),
    input: submissionText,
    schema: extractionSchema,
    submissionId: null,
  });

  // Deterministic lookup against our own book — no model call, no extra cost.
  const history = await loadInternalHistory({
    applicantName: result.output.applicant_name,
    productLine: line.id,
  });

  return {
    extraction: result.output,
    summary: summarise(line, result.output),
    history,
    tokens: result.totalTokens,
    durationMs: result.durationMs,
  };
}
