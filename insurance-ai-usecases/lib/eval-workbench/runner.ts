import type { EvalSuite, SuiteRunResult } from "./types";

// Runs a suite, case by case, and never lets one case take the run down.
//
// A suite that aborts on its first exception reports "1 of 12" and tells you
// nothing about the other eleven — which is the run you most wanted when
// something has just broken.

export interface RunOptions {
  /** Called as each case finishes, so a CLI can print progress rather than hang. */
  onCase?: (caseId: string, passed: boolean, detail?: string) => void;
  /** Stop after this many cases. For a smoke run against a metered provider. */
  limit?: number;
}

export async function runSuite(suite: EvalSuite, opts: RunOptions = {}): Promise<SuiteRunResult> {
  const started = Date.now();
  const results: SuiteRunResult["results"] = [];

  let cases;
  try {
    cases = await suite.listCases();
  } catch (err) {
    return {
      suite,
      runId: null,
      results: [],
      passed: 0,
      total: 0,
      durationMs: Date.now() - started,
      tokens: 0,
      error: `could not list cases: ${err instanceof Error ? err.message : String(err)}`,
    };
  }

  // A suite with no cases is an ERROR, not a clean run. Without this, an empty
  // gold table reports "0 of 0 passed" and reads as green — which is precisely
  // the failure this layer exists to prevent, and it was live: UC3's
  // fraud_gold_test_cases table is empty, and its suite was passing silently.
  if (cases.length === 0) {
    return {
      suite,
      runId: null,
      results: [],
      passed: 0,
      total: 0,
      durationMs: Date.now() - started,
      tokens: 0,
      error:
        "the suite has no cases — its gold set is empty or unreachable. Reported as an error, because " +
        "0 of 0 passed is not a pass.",
    };
  }

  if (opts.limit) cases = cases.slice(0, opts.limit);

  for (const c of cases) {
    try {
      const outcome = await suite.runCase(c);
      results.push({ case: c, outcome });
      opts.onCase?.(c.id, outcome.passed, outcome.detail);
    } catch (err) {
      // A thrown case is a failed case with a reason, not a missing one. An
      // evaluation that silently drops the cases that crashed reports a pass
      // rate over the cases that happened to work.
      const message = err instanceof Error ? err.message : String(err);
      results.push({
        case: c,
        outcome: { actual: "error", passed: false, detail: message, durationMs: 0 },
      });
      opts.onCase?.(c.id, false, message);
    }
  }

  return {
    suite,
    runId: null,
    results,
    passed: results.filter((r) => r.outcome.passed).length,
    total: results.length,
    durationMs: Date.now() - started,
    tokens: results.reduce((n, r) => n + (r.outcome.tokens ?? 0), 0),
  };
}

/**
 * How a pass rate may be described, given what the cases are made of.
 *
 * Called wherever a figure is printed. The wording is the point: an aggregate
 * over authored cases is a regression signal, and saying so every time is what
 * stops it being quoted as an accuracy number six weeks later.
 */
export function basisStatement(suite: EvalSuite): string {
  switch (suite.basis) {
    case "authored":
      return "Cases are authored against synthetic fixtures. This measures whether the engine still does what it did before — it is not evidence of accuracy on real files.";
    case "historical":
      return "Cases are derived from real outcomes. This is a measurement, and its confidence depends on how many cases there are.";
    case "mixed":
      return "Cases are a mix of authored and historical. Any figure over the whole set is not an accuracy measurement, because part of the set was written to produce a known answer.";
  }
}
