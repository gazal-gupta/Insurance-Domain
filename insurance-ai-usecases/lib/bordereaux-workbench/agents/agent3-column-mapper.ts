import { getField, validateMapping } from "../crs/dictionary";
import { columnMapperSchema, COLUMN_MAPPER_PROMPT, type ColumnMapperOutput } from "../prompts/agent3_column_mapper";
import type { MappingResult, ResolvedColumn, UnresolvedColumn } from "./mapping";
import { runAgent, type AgentMetric } from "./run";
import type { Invoke } from "../llm";

// Agent 3 — Column Mapper. The one genuinely AI-shaped step, and the one with
// the tightest gate around it.
//
// It is called only for the columns code could not resolve, it never sees a
// row, and its answer is re-validated against the target field's own format
// before being adopted. Confidence is recorded and ignored: a confident wrong
// mapping distorts premium, exposure and loss reporting across a whole
// programme, and nothing downstream would reveal it.

export interface AgentMappingResult {
  mapping: MappingResult;
  /** What the model decided, and what happened to each decision. */
  decisions: {
    column: string;
    header: string;
    chose: string | null;
    confidence: number;
    rationale: string;
    outcome: "accepted" | "rejected_by_validator" | "not_a_candidate" | "model_declined";
    detail?: string;
  }[];
  metric: AgentMetric | null;
}

export async function mapRemainingColumns(args: {
  runId: string;
  mapping: MappingResult;
  invoke?: Invoke;
}): Promise<AgentMappingResult> {
  // Columns with no candidate at all cannot be settled by choosing between
  // candidates, so they are not worth a call — they go to the human either way.
  const decidable = args.mapping.unresolved.filter((u) => u.candidates.length > 0);
  if (decidable.length === 0) {
    return { mapping: args.mapping, decisions: [], metric: null };
  }

  const { output, metric } = await runAgent<ColumnMapperOutput>({
    runId: args.runId,
    agentName: "agent3_column_mapper",
    system: COLUMN_MAPPER_PROMPT,
    input: buildInput(decidable),
    inputSummary: `${decidable.length} unresolved column(s): ${decidable.map((u) => u.column).join(", ")}`,
    schema: columnMapperSchema,
    invoke: args.invoke,
  });

  const resolved: ResolvedColumn[] = [...args.mapping.resolved];
  const stillUnresolved: UnresolvedColumn[] = [];
  const decisions: AgentMappingResult["decisions"] = [];

  for (const u of args.mapping.unresolved) {
    const decision = output.decisions.find((d) => d.source_column === u.column);

    if (!decision || decision.crs_field_id === null) {
      decisions.push({
        column: u.column,
        header: u.header,
        chose: null,
        confidence: decision?.confidence ?? 0,
        rationale: decision?.rationale ?? "no decision returned",
        outcome: "model_declined",
      });
      stillUnresolved.push(u);
      continue;
    }

    // It may only choose from the candidates it was given. A field from outside
    // that list was not on offer, whatever the model's reasoning.
    if (!u.candidates.includes(decision.crs_field_id)) {
      decisions.push({
        column: u.column,
        header: u.header,
        chose: decision.crs_field_id,
        confidence: decision.confidence,
        rationale: decision.rationale,
        outcome: "not_a_candidate",
        detail: `${decision.crs_field_id} was not among the candidates ${u.candidates.join(", ")}`,
      });
      stillUnresolved.push(u);
      continue;
    }

    // The gate. Model confidence is not an input here, deliberately.
    const check = validateMapping(decision.crs_field_id, u.sampleValues);
    if (!check.accepted) {
      decisions.push({
        column: u.column,
        header: u.header,
        chose: decision.crs_field_id,
        confidence: decision.confidence,
        rationale: decision.rationale,
        outcome: "rejected_by_validator",
        detail: check.failures.map((f) => `"${f.value}" ${f.reason}`).join("; "),
      });
      stillUnresolved.push(u);
      continue;
    }

    decisions.push({
      column: u.column,
      header: u.header,
      chose: decision.crs_field_id,
      confidence: decision.confidence,
      rationale: decision.rationale,
      outcome: "accepted",
    });
    resolved.push({
      column: u.column,
      header: u.header,
      crsFieldId: decision.crs_field_id,
      basis: "validator_disambiguated",
      sampleValues: u.sampleValues,
    });
  }

  return { mapping: { resolved, unresolved: stillUnresolved }, decisions, metric };
}

function buildInput(unresolved: UnresolvedColumn[]): string {
  return unresolved
    .map((u) => {
      const candidates = u.candidates
        .map((id) => `    - ${id}: ${getField(id)?.label ?? "unknown"} (${getField(id)?.validator?.type ?? "untyped"})`)
        .join("\n");
      const rejected = Object.entries(u.rejections)
        .map(([id, reason]) => `    - ${id}: ${reason}`)
        .join("\n");
      return [
        `Column ${u.column}`,
        `  Header: "${u.header}"`,
        `  Sample values: ${u.sampleValues.length ? u.sampleValues.map((s) => `"${s}"`).join(", ") : "(column is empty)"}`,
        `  Candidates:\n${candidates || "    (none)"}`,
        rejected ? `  Already rejected by code:\n${rejected}` : "",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n");
}
