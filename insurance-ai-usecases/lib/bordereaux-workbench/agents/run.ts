import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/server";
import { callStructured, providerSummary, type Invoke, type LlmResult } from "../llm";
import { PROMPT_VERSION } from "../prompts/shared";

// The agent runner. Every LLM call in UC5 goes through here, and every call
// leaves exactly one audit row behind.
//
// The audit row is written whether the call succeeded, returned unparseable
// text, or failed schema validation. A pipeline whose audit trail only records
// its successes is not an audit trail — the failures are the rows a reviewer
// most needs to see.

export interface AgentMetric {
  agent: string;
  duration_ms: number;
  tokens: number;
  attempts: number;
  provider: string;
  model: string;
}

export interface RunAgentArgs<T> {
  /** Stamped on every audit row of this pipeline run. Never optional — see below. */
  runId: string;
  agentName: string;
  system: string;
  input: string;
  schema: z.ZodType<T>;
  /** Short human-readable description of the input, for the audit page. */
  inputSummary: string;
  /** Test seam. Production callers leave this alone. */
  invoke?: Invoke;
}

export interface AgentRunResult<T> {
  output: T;
  metric: AgentMetric;
}

/** Trims a prompt for storage. The full text is useful; an unbounded one is not. */
const MAX_STORED_PROMPT = 20_000;

export async function runAgent<T>(args: RunAgentArgs<T>): Promise<AgentRunResult<T>> {
  const started = Date.now();
  let result: LlmResult | null = null;
  let parsed: T | null = null;
  let guardrailTriggered = false;
  let failure: string | null = null;

  try {
    result = await callStructured(args.system, args.input, args.schema, args.invoke);

    // Models wrap JSON in prose or fences even when asked not to. Recovering the
    // object is fair; inventing one is not, so a failure to find JSON is a
    // failure, not a fallback.
    const json = extractJson(result.text);
    if (json === null) {
      guardrailTriggered = true;
      failure = "no JSON object found in the model output";
    } else {
      const validated = args.schema.safeParse(json);
      if (validated.success) {
        parsed = validated.data;
      } else {
        guardrailTriggered = true;
        failure = `schema validation failed: ${validated.error.issues
          .slice(0, 5)
          .map((i) => `${i.path.join(".") || "(root)"} ${i.message}`)
          .join("; ")}`;
      }
    }
  } catch (err) {
    guardrailTriggered = true;
    failure = String(err instanceof Error ? err.message : err);
  }

  const metric: AgentMetric = {
    agent: args.agentName,
    duration_ms: Date.now() - started,
    tokens: result?.totalTokens ?? 0,
    attempts: result?.attempts ?? 0,
    provider: result?.provider ?? providerSummary(),
    model: result?.model ?? "",
  };

  await writeAuditRow({
    runId: args.runId,
    agentName: args.agentName,
    inputSummary: args.inputSummary,
    prompt: `${args.system}\n\n---\n\n${args.input}`.slice(0, MAX_STORED_PROMPT),
    modelOutput: parsed ?? (result ? { raw_text: result.text.slice(0, 4000) } : null),
    provider: metric.provider,
    model: metric.model,
    guardrailTriggered,
    durationMs: metric.duration_ms,
    tokens: metric.tokens,
    failure,
  });

  if (parsed === null) {
    throw new Error(`${args.agentName}: ${failure ?? "unknown failure"}`);
  }
  return { output: parsed, metric };
}

/**
 * Finds the JSON object in a model response that may be fenced or prefaced.
 * Brace-counting rather than a regex, because a regex either stops at the first
 * closing brace or greedily swallows trailing prose.
 */
export function extractJson(text: string): unknown | null {
  if (!text) return null;
  const direct = tryParse(text.trim());
  if (direct !== undefined) return direct;

  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) {
    const inner = tryParse(fenced[1].trim());
    if (inner !== undefined) return inner;
  }

  const start = text.indexOf("{");
  if (start < 0) return null;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (c === "\\") {
      escaped = true;
      continue;
    }
    if (c === '"') inString = !inString;
    if (inString) continue;
    if (c === "{") depth++;
    if (c === "}") {
      depth--;
      if (depth === 0) {
        const candidate = tryParse(text.slice(start, i + 1));
        return candidate === undefined ? null : candidate;
      }
    }
  }
  return null;
}

function tryParse(s: string): unknown | undefined {
  try {
    return JSON.parse(s);
  } catch {
    return undefined;
  }
}

// ---------------------------------------------------------------------------
// Audit
// ---------------------------------------------------------------------------

interface AuditRow {
  runId: string;
  agentName: string;
  inputSummary: string;
  prompt: string;
  modelOutput: unknown;
  provider: string;
  model: string;
  guardrailTriggered: boolean;
  durationMs: number;
  tokens: number;
  failure: string | null;
}

async function writeAuditRow(row: AuditRow): Promise<void> {
  // file_id is null here and that is not a defect: agents necessarily run
  // before the dab_files row exists. run_id is the join key until
  // backfillAuditFileId runs. UC4 shipped without this and its audit trail
  // could never be joined to the decision it produced.
  const { error } = await supabaseAdmin.from("dab_audit_log").insert({
    file_id: null,
    run_id: row.runId,
    agent_name: row.agentName,
    prompt_version: PROMPT_VERSION,
    input_summary: row.failure ? `${row.inputSummary} — FAILED: ${row.failure}` : row.inputSummary,
    prompt_sent: row.prompt,
    model_output: row.modelOutput as never,
    provider: row.provider,
    model: row.model,
    guardrail_triggered: row.guardrailTriggered,
    duration_ms: row.durationMs,
    tokens: row.tokens,
  });
  // An audit write that fails must not take the pipeline down with it, but it
  // must be loud: a silently missing row is indistinguishable from an agent
  // that never ran.
  if (error) console.error(`[uc5] audit write failed for ${row.agentName}: ${error.message}`);
}

/**
 * Links a run's audit rows to the file row once it exists.
 *
 * Returns the number of rows linked so the caller can assert it matched the
 * number of agents that ran. UC4's first attempt at this linked 3 of 4 and
 * nobody noticed, because nothing counted.
 */
export async function backfillAuditFileId(runId: string, fileId: number): Promise<number> {
  const { data, error } = await supabaseAdmin
    .from("dab_audit_log")
    .update({ file_id: fileId })
    .eq("run_id", runId)
    .is("file_id", null)
    .select("id");
  if (error) throw new Error(`audit backfill failed: ${error.message}`);
  return data?.length ?? 0;
}
