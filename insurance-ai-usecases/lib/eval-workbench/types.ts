// The contract a use case implements to be evaluable.
//
// Four workbenches, four different notions of a gold case: UC3 keeps them in a
// table, UC4 in its LineConfig demo scenarios, UC5 in a JSON file, UC1 in
// fixtures. Rewriting them onto one storage format would be a large change for
// no benefit — what they actually need to share is a way of being RUN and
// COMPARED, which is all this contract asks for.

/** What the cases are made of. Every aggregate must state this. */
export type EvalBasis = "authored" | "historical" | "mixed";

/**
 * Whether running the suite costs model calls.
 *
 * Not a nicety: free-tier quota is ~20 requests/day per model, so a runner that
 * fires every suite by default would exhaust it and then report failures that
 * are quota errors wearing an evaluation's clothes.
 */
export type EvalCost = "free" | "model";

export interface EvalCase {
  id: string;
  label: string;
  /** The expected outcome, as a comparable string. */
  expected: string;
  /** Authored or historical, per case — a suite can be mixed. */
  basis: EvalBasis;
}

export interface EvalOutcome {
  actual: string;
  passed: boolean;
  detail?: string;
  durationMs: number;
  tokens?: number;
  guardrailTriggered?: boolean;
}

export interface EvalSuite {
  id: string;
  label: string;
  useCase: string;
  basis: EvalBasis;
  cost: EvalCost;
  /** What a failure in this suite would mean. Shown in reports so a red line is interpretable. */
  whatFailureMeans: string;
  /**
   * The provider THIS suite actually runs against.
   *
   * Not a global env read: UC1 calls Gemini directly whatever UC4_LLM_PROVIDER
   * says, and stamping one guess onto every suite records a provenance that is
   * wrong — which is worse than none, because it looks checkable.
   */
  provider(): string;
  listCases(): Promise<EvalCase[]>;
  runCase(c: EvalCase): Promise<EvalOutcome>;
}

export interface SuiteRunResult {
  suite: EvalSuite;
  runId: number | null;
  results: { case: EvalCase; outcome: EvalOutcome }[];
  passed: number;
  total: number;
  durationMs: number;
  tokens: number;
  error?: string;
}

/**
 * A case whose verdict changed between two runs of the same suite.
 *
 * This is the point of storing results at all. A pass rate tells you where you
 * are; drift tells you what moved, which is the only thing that can be acted on.
 */
export interface Drift {
  caseId: string;
  caseLabel: string;
  was: { passed: boolean; actual: string };
  now: { passed: boolean; actual: string };
  direction: "regressed" | "fixed" | "changed_but_still_passing";
}
