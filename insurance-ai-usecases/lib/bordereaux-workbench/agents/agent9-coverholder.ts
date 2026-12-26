import type { Finding } from "../binders/types";
import { countBySeverity } from "./findings";
import { coverholderSchema, COVERHOLDER_PROMPT, type CoverholderOutput } from "../prompts/agent9_coverholder";
import { runAgent, type AgentMetric } from "./run";
import type { Invoke } from "../llm";
import type { AccumulationResult } from "./agent6-accumulation";
import type { ReconciliationResult } from "./agent8-reconciliation";

// Agent 9 — Coverholder Performance & Outcomes. Hybrid.
//
// Every figure below is computed here, in code, and handed to the model as
// fact. The model may only interpret them, so any claim it makes can be checked
// against the numbers displayed beside it. Afterwards, each observation's
// `metric` is checked against the metric names we actually supplied — a model
// that interprets a metric we never gave it is interpreting nothing.

export interface Metric {
  name: string;
  value: string;
  /** What this figure cannot tell you. Stated here so the model does not have to infer it. */
  caveat?: string;
}

export interface CoverholderResult {
  metrics: Metric[];
  output: CoverholderOutput | null;
  /** Observations whose metric name we never supplied. Dropped, and counted. */
  invented: string[];
  metric: AgentMetric | null;
}

export function computeMetrics(args: {
  findings: Finding[];
  accumulation: AccumulationResult;
  reconciliation: ReconciliationResult | null;
  rowCount: number;
  validRowCount: number;
  daysLate: number | null;
  reportingDeadlineDays: number | null;
  unresolvedColumnCount: number;
  totalColumnCount: number;
}): Metric[] {
  const severity = countBySeverity(args.findings);
  const metrics: Metric[] = [
    { name: "Rows submitted", value: String(args.rowCount) },
    {
      name: "Rows passing validation",
      value: `${args.validRowCount} of ${args.rowCount} (${pct(args.validRowCount, args.rowCount)})`,
    },
    {
      name: "Findings by severity",
      value: `${severity.critical} critical, ${severity.major} major, ${severity.minor} minor`,
    },
    {
      name: "Gross written premium in period",
      value: gbp(args.accumulation.totalGrossPremium),
      caveat: "This file only. It is not premium to date for the binder period.",
    },
    {
      name: "Total sum insured in period",
      value: gbp(args.accumulation.totalSumInsured),
      caveat: "This file only. Aggregate erosion across the period is not computed from one file.",
    },
    {
      name: "Format drift",
      value: `${args.unresolvedColumnCount} of ${args.totalColumnCount} columns could not be mapped by code alone`,
      caveat: "A first submission has no baseline to drift from; this becomes meaningful from the second period.",
    },
  ];

  if (args.accumulation.aggregateUsedPct !== null) {
    metrics.push({
      name: "Aggregate limit used by this file",
      value: `${args.accumulation.aggregateUsedPct}%`,
      caveat: "Prior periods are not included.",
    });
  }

  if (args.daysLate !== null && args.reportingDeadlineDays !== null) {
    metrics.push({
      name: "Submission timeliness",
      value:
        args.daysLate <= args.reportingDeadlineDays
          ? `within the ${args.reportingDeadlineDays}-day deadline (${args.daysLate} days)`
          : `${args.daysLate - args.reportingDeadlineDays} day(s) beyond the ${args.reportingDeadlineDays}-day deadline`,
    });
  }

  if (args.reconciliation) {
    metrics.push({
      name: "Claims matched to a reported risk",
      value: `${args.reconciliation.claimsMatched} matched, ${args.reconciliation.claimsOrphaned} orphaned`,
    });
    metrics.push({
      name: "Incurred in period",
      value:
        args.reconciliation.totalIncurred === null
          ? "not computed — the claims bordereau's basis is unknown"
          : gbp(args.reconciliation.totalIncurred),
      caveat:
        args.reconciliation.totalIncurred === null
          ? "Summing a cumulative file would double-count every prior period."
          : undefined,
    });
  }

  // Consumer Duty outcome proxies. Named as proxies on purpose: a bordereau
  // carries no complaints data and no settlement dates, so what is available is
  // an indication, and a commentary that treats it as more than that is exactly
  // the attestation the FCA is moving away from.
  if (args.reconciliation) {
    const closed = args.reconciliation.claimsMatched;
    metrics.push({
      name: "Consumer Duty proxy — claims visibility",
      value: `${closed} claim(s) traceable to a reported risk`,
      caveat:
        "This bordereau carries no complaint counts, no decline reasons and no settlement dates, so claims outcomes cannot be evidenced from it. Reporting those fields would be required to monitor outcomes rather than attest to them.",
    });
  }

  return metrics;
}

export async function interpretMetrics(args: {
  runId: string;
  coverholderName: string;
  period: string;
  metrics: Metric[];
  decision: string;
  notAssessed: string[];
  invoke?: Invoke;
}): Promise<CoverholderResult> {
  const input = [
    `Coverholder: ${args.coverholderName}`,
    `Period: ${args.period}`,
    `File decision: ${args.decision}`,
    "",
    "Metrics (computed in code — these are the only figures available to you):",
    ...args.metrics.map((m) => `- ${m.name}: ${m.value}${m.caveat ? `\n    Caveat: ${m.caveat}` : ""}`),
    "",
    args.notAssessed.length
      ? `Not assessed in this review:\n${args.notAssessed.map((n) => `- ${n}`).join("\n")}`
      : "Everything the binder states was assessable from this file.",
  ].join("\n");

  const { output, metric } = await runAgent<CoverholderOutput>({
    runId: args.runId,
    agentName: "agent9_coverholder",
    system: COVERHOLDER_PROMPT,
    input,
    inputSummary: `${args.metrics.length} metrics for ${args.coverholderName}`,
    schema: coverholderSchema,
    invoke: args.invoke,
  });

  const supplied = new Set(args.metrics.map((m) => m.name));
  const invented = output.observations.filter((o) => !supplied.has(o.metric)).map((o) => o.metric);
  const kept: CoverholderOutput = {
    ...output,
    observations: output.observations.filter((o) => supplied.has(o.metric)),
  };

  return { metrics: args.metrics, output: kept, invented, metric };
}

function pct(n: number, d: number): string {
  return d === 0 ? "n/a" : `${Math.round((n / d) * 1000) / 10}%`;
}

function gbp(n: number): string {
  return `GBP ${n.toLocaleString("en-GB", { maximumFractionDigits: 2 })}`;
}
