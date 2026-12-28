import type { Finding } from "../binders/types";
import { auditPackSchema, AUDIT_PACK_PROMPT, type AuditPackOutput } from "../prompts/agent10_audit_pack";
import { runAgent, type AgentMetric } from "./run";
import type { Invoke } from "../llm";

// Agent 10 — Audit Pack Drafter. LLM.
//
// Prose over findings that are already settled. The only thing it can get
// dangerously wrong is citing a finding that does not exist, so every id it
// emits is checked against the real list and invented ones are stripped rather
// than shown. A letter alleging a breach nobody found is the one output of this
// system that could cause real harm to a named company.

export interface AuditPackResult {
  output: AuditPackOutput | null;
  /** Finding ids the model cited that do not exist. Stripped, and counted. */
  invented: string[];
  /** Real findings the letter never mentions. Reported, not silently accepted. */
  uncited: string[];
  metric: AgentMetric;
}

export async function draftAuditPack(args: {
  runId: string;
  coverholderName: string;
  period: string;
  fileName: string;
  decision: string;
  decisionReasons: string[];
  findings: Finding[];
  notAssessed: string[];
  invoke?: Invoke;
}): Promise<AuditPackResult> {
  const input = [
    `Coverholder: ${args.coverholderName}`,
    `Bordereau: ${args.fileName}`,
    `Period: ${args.period}`,
    `Decision: ${args.decision}`,
    `Reasons: ${args.decisionReasons.join("; ")}`,
    "",
    "Findings:",
    ...args.findings.map((f) => {
      const at = f.cell ? `${f.cell.sheet} row ${f.cell.row}, column ${f.cell.column} ("${f.cell.raw_value}")` : "file level";
      const query = f.rule_id?.endsWith("QUERY") ? " [QUERY, not a confirmed breach]" : "";
      return `- ${f.id} [${f.severity}] ${f.rule_id}${query} at ${at}: ${f.message}`;
    }),
    "",
    args.notAssessed.length
      ? `Not assessed in this review — must be stated in the summary:\n${args.notAssessed.map((n) => `- ${n}`).join("\n")}`
      : "Everything the binder states was assessable from this file.",
  ].join("\n");

  const { output, metric } = await runAgent<AuditPackOutput>({
    runId: args.runId,
    agentName: "agent10_audit_pack",
    system: AUDIT_PACK_PROMPT,
    input,
    inputSummary: `${args.findings.length} findings, decision "${args.decision}"`,
    schema: auditPackSchema,
    invoke: args.invoke,
  });

  const real = new Set(args.findings.map((f) => f.id));
  const invented = new Set<string>();
  const cited = new Set<string>();

  const filterIds = (ids: string[]) =>
    ids.filter((id) => {
      if (real.has(id)) {
        cited.add(id);
        return true;
      }
      invented.add(id);
      return false;
    });

  const cleaned: AuditPackOutput = {
    ...output,
    sections: output.sections.map((s) => ({ ...s, finding_ids: filterIds(s.finding_ids) })),
    queries_for_coverholder: output.queries_for_coverholder.map((q) => ({
      ...q,
      finding_ids: filterIds(q.finding_ids),
    })),
  };

  const uncited = args.findings.filter((f) => !cited.has(f.id)).map((f) => f.id);

  return { output: cleaned, invented: Array.from(invented), uncited, metric };
}
