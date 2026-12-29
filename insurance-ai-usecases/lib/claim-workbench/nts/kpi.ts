// Cycle-time measurement.
//
// Machine time, human touchpoints and model calls are recorded separately:
// a claim that waits three days for a certificate has a terrible elapsed time
// and says nothing about whether the workbench works.
//
// The "before" number carries its source. A baseline nobody measured reads
// exactly as authoritative as a real one unless it is labelled, so it is.

import { BaselineStep, CycleTimeResult, StepTiming } from "@/lib/claim-workbench/nts/types";

/**
 * Minutes of adjuster attention assumed per human touchpoint. Deliberately not
 * zero: a person stays accountable for the decision, so their review time
 * belongs in the "after" number.
 */
export const ADJUSTER_REVIEW_MINUTES_PER_TOUCHPOINT = 6;

export class CycleTimer {
  private readonly steps: StepTiming[] = [];
  private agentCalls = 0;
  private humanTouchpoints = 0;

  async time<T>(step: string, label: string, deterministic: boolean, fn: () => Promise<T> | T): Promise<T> {
    const t0 = Date.now();
    try {
      return await fn();
    } finally {
      this.steps.push({ step, label, machineMs: Date.now() - t0, deterministic });
    }
  }

  countAgentCalls(n: number): void {
    this.agentCalls += n;
  }

  /** A point where the run could not continue without a person acting. */
  countHumanTouchpoint(n = 1): void {
    this.humanTouchpoints += n;
  }

  finish(baseline: BaselineStep[]): CycleTimeResult {
    return buildCycleTimeResult({
      steps: this.steps,
      agentCalls: this.agentCalls,
      humanTouchpoints: this.humanTouchpoints,
      baseline,
    });
  }
}

export function buildCycleTimeResult(input: {
  steps: StepTiming[];
  agentCalls: number;
  humanTouchpoints: number;
  baseline: BaselineStep[];
}): CycleTimeResult {
  const totalMachineMs = input.steps.reduce((s, x) => s + x.machineMs, 0);
  const totalManualMinutes = input.baseline.reduce((s, b) => s + b.manualMinutes, 0);
  const isAssumption = input.baseline.every((b) => b.source === "assumption");
  const observedCount = input.baseline.filter((b) => b.source === "observed").length;

  const machineMinutes = totalMachineMs / 60000;
  const reviewMinutes = input.humanTouchpoints * ADJUSTER_REVIEW_MINUTES_PER_TOUCHPOINT;
  const aiAssistedMinutes = Math.round((machineMinutes + reviewMinutes) * 10) / 10;
  const reductionPct =
    totalManualMinutes > 0
      ? Math.round(((totalManualMinutes - aiAssistedMinutes) / totalManualMinutes) * 1000) / 10
      : 0;

  return {
    steps: input.steps,
    totalMachineMs,
    agentCalls: input.agentCalls,
    humanTouchpoints: input.humanTouchpoints,
    baseline: {
      steps: input.baseline,
      totalManualMinutes,
      isAssumption,
      sourceNote: isAssumption
        ? "Baseline is a shipped assumption, not measured at this insurer. Replace it with observed handling times before quoting this saving to anyone."
        : `Baseline includes ${observedCount} of ${input.baseline.length} step(s) timed by a handler; the remainder are shipped assumptions.`,
    },
    aiAssistedMinutes,
    reductionPct,
  };
}
