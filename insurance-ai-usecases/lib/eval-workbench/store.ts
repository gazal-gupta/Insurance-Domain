import { execSync } from "node:child_process";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { Drift, EvalSuite, SuiteRunResult } from "./types";

// Persistence for evaluation runs, and the drift comparison that is the reason
// for persisting them at all.

/** The commit the run was made against. Without it a historic result attributes to nothing. */
export function gitSha(): string | null {
  try {
    return execSync("git rev-parse --short HEAD", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

export async function saveRun(
  result: SuiteRunResult,
  meta: { provider?: string; model?: string; promptVersion?: string; notes?: string }
): Promise<number> {
  const { data: run, error } = await supabaseAdmin
    .from("eval_runs")
    .insert({
      suite_id: result.suite.id,
      use_case: result.suite.useCase,
      git_sha: gitSha(),
      provider: meta.provider ?? null,
      model: meta.model ?? null,
      prompt_version: meta.promptVersion ?? null,
      cases_total: result.total,
      cases_passed: result.passed,
      duration_ms: result.durationMs,
      total_tokens: result.tokens,
      basis: result.suite.basis,
      notes: meta.notes ?? null,
      finished_at: new Date().toISOString(),
    })
    .select("id")
    .single();
  if (error) throw new Error(`eval run insert failed: ${error.message}`);

  const runId = run!.id as number;

  if (result.results.length > 0) {
    const { error: resErr } = await supabaseAdmin.from("eval_results").insert(
      result.results.map((r) => ({
        run_id: runId,
        case_id: r.case.id,
        case_label: r.case.label,
        expected: r.case.expected,
        actual: r.outcome.actual,
        passed: r.outcome.passed,
        duration_ms: r.outcome.durationMs,
        tokens: r.outcome.tokens ?? 0,
        guardrail_triggered: r.outcome.guardrailTriggered ?? false,
        detail: r.outcome.detail ?? null,
      }))
    );
    if (resErr) throw new Error(`eval results insert failed: ${resErr.message}`);
  }

  return runId;
}

/**
 * The run before this one, for the same suite.
 *
 * Deliberately not "the last green run": comparing against the last PASSING run
 * hides a regression that has been present for three runs, which is exactly the
 * situation where drift detection is most needed.
 */
export async function previousRun(suiteId: string, beforeRunId: number): Promise<number | null> {
  const { data } = await supabaseAdmin
    .from("eval_runs")
    .select("id")
    .eq("suite_id", suiteId)
    .lt("id", beforeRunId)
    .order("id", { ascending: false })
    .limit(1);
  return (data?.[0]?.id as number | undefined) ?? null;
}

export async function driftAgainst(previousRunId: number, currentRunId: number): Promise<Drift[]> {
  const { data: before } = await supabaseAdmin
    .from("eval_results")
    .select("case_id, case_label, passed, actual")
    .eq("run_id", previousRunId);
  const { data: now } = await supabaseAdmin
    .from("eval_results")
    .select("case_id, case_label, passed, actual")
    .eq("run_id", currentRunId);

  const byId = new Map((before ?? []).map((r) => [r.case_id as string, r]));
  const out: Drift[] = [];

  for (const n of now ?? []) {
    const b = byId.get(n.case_id as string);
    if (!b) continue; // a new case has nothing to drift from
    const passedChanged = b.passed !== n.passed;
    const actualChanged = b.actual !== n.actual;
    if (!passedChanged && !actualChanged) continue;
    out.push({
      caseId: n.case_id as string,
      caseLabel: (n.case_label as string) ?? (n.case_id as string),
      was: { passed: b.passed as boolean, actual: (b.actual as string) ?? "" },
      now: { passed: n.passed as boolean, actual: (n.actual as string) ?? "" },
      direction: passedChanged ? (n.passed ? "fixed" : "regressed") : "changed_but_still_passing",
    });
  }
  return out;
}

/**
 * Runs of a suite, newest first — the series a trend is read from.
 */
export async function recentRuns(suiteId: string, limit = 20) {
  const { data } = await supabaseAdmin
    .from("eval_runs")
    .select("id, created_at, git_sha, provider, model, prompt_version, cases_total, cases_passed, duration_ms, total_tokens, basis")
    .eq("suite_id", suiteId)
    .order("id", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function latestRunPerSuite(suites: EvalSuite[]) {
  const out: Record<string, Awaited<ReturnType<typeof recentRuns>>[number] | null> = {};
  for (const s of suites) {
    const runs = await recentRuns(s.id, 1);
    out[s.id] = runs[0] ?? null;
  }
  return out;
}
