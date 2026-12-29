// Cycle-time measurement — the POC's primary KPI.
//
// Two honesty problems shape this file.
//
// First, elapsed time is the wrong measure on its own. A submission that waits
// three days for a broker to answer an email has a terrible elapsed time and
// says nothing about whether the accelerator works. So machine time, human
// touchpoints and model calls are recorded separately.
//
// Second, the "before" number. A baseline nobody measured is a number someone
// made up, and in a CXO deck it reads exactly as authoritative as a real one.
// Every baseline therefore carries its source, and the UI shows it.

import { BaselineStep, CycleTimeResult, ProcessKpis, StepTiming } from "@/lib/underwriting-workbench/stq/types";

export class CycleTimer {
  private readonly steps: StepTiming[] = [];
  private readonly startedAt = Date.now();
  private agentCalls = 0;
  private humanTouchpoints = 0;

  /** Times one step. Deterministic steps are marked, because that is what makes them cheap. */
  async time<T>(step: string, label: string, deterministic: boolean, fn: () => Promise<T> | T): Promise<T> {
    const t0 = Date.now();
    try {
      return await fn();
    } finally {
      this.steps.push({ step, label, machineMs: Date.now() - t0, deterministic });
    }
  }

  record(step: string, label: string, machineMs: number, deterministic: boolean): void {
    this.steps.push({ step, label, machineMs, deterministic });
  }

  countAgentCalls(n: number): void {
    this.agentCalls += n;
  }

  /** A point where the run could not continue without a person acting. */
  countHumanTouchpoint(n = 1): void {
    this.humanTouchpoints += n;
  }

  /** Duration of the most recent run of a step, for the process map. */
  lastDurationMs(step: string): number {
    for (let i = this.steps.length - 1; i >= 0; i--) {
      if (this.steps[i].step === step) return this.steps[i].machineMs;
    }
    return 0;
  }

  get elapsedMs(): number {
    return Date.now() - this.startedAt;
  }

  finish(baseline: BaselineStep[], opts: { acceleratedPath?: boolean } = {}): CycleTimeResult {
    const totalMachineMs = this.steps.reduce((s, x) => s + x.machineMs, 0);
    return buildCycleTimeResult({
      steps: this.steps,
      totalMachineMs,
      agentCalls: this.agentCalls,
      humanTouchpoints: this.humanTouchpoints,
      baseline,
      acceleratedPath: opts.acceleratedPath ?? false,
    });
  }
}

/**
 * The stage-to-stage KPIs, accumulated from the step timings in execution
 * order. Steps that ran in parallel are counted once each, which slightly
 * overstates the elapsed figure — stated here rather than hidden, because the
 * alternative is a stage time that cannot be reconciled with the step list.
 */
function computeProcessKpis(input: {
  steps: StepTiming[];
  humanTouchpoints: number;
  acceleratedPath: boolean;
  missingInformationCycleHours: number | null;
}): ProcessKpis {
  const upTo = (last: string): number => {
    let total = 0;
    for (const s of input.steps) {
      total += s.machineMs;
      if (s.step === last) break;
    }
    return total;
  };

  return {
    submissionToTriageMs: upTo("triage"),
    submissionToReadyForUwMs: input.steps.reduce((n, s) => n + s.machineMs, 0),
    submissionToQuoteMs: input.steps.reduce((n, s) => n + s.machineMs, 0),
    manualTouchpoints: input.humanTouchpoints,
    underwriterHandlingMinutes: input.humanTouchpoints * UW_REVIEW_MINUTES_PER_TOUCHPOINT,
    acceleratedPath: input.acceleratedPath,
    missingInformationCycleHours: input.missingInformationCycleHours,
  };
}

export function buildCycleTimeResult(input: {
  steps: StepTiming[];
  totalMachineMs: number;
  agentCalls: number;
  humanTouchpoints: number;
  baseline: BaselineStep[];
  /** GREEN band, complete pack, quote-ready: the accelerated-rate numerator. */
  acceleratedPath?: boolean;
  missingInformationCycleHours?: number | null;
}): CycleTimeResult {
  const totalManualMinutes = input.baseline.reduce((s, b) => s + b.manualMinutes, 0);
  const isAssumption = input.baseline.every((b) => b.source === "assumption");
  const observedCount = input.baseline.filter((b) => b.source === "observed").length;

  // AI-assisted time is machine time plus an allowance for the human review the
  // target operating model requires. Counting machine time alone would claim a
  // saving the underwriter's own review time never delivers.
  const machineMinutes = input.totalMachineMs / 60000;
  const reviewMinutes = input.humanTouchpoints * UW_REVIEW_MINUTES_PER_TOUCHPOINT;
  const aiAssistedMinutes = Math.round((machineMinutes + reviewMinutes) * 10) / 10;

  const reductionPct =
    totalManualMinutes > 0
      ? Math.round(((totalManualMinutes - aiAssistedMinutes) / totalManualMinutes) * 1000) / 10
      : 0;

  return {
    steps: input.steps,
    totalMachineMs: input.totalMachineMs,
    agentCalls: input.agentCalls,
    humanTouchpoints: input.humanTouchpoints,
    baseline: {
      steps: input.baseline,
      totalManualMinutes,
      isAssumption,
      sourceNote: isAssumption
        ? "Baseline is a shipped assumption, not measured at this insurer. Replace it with observed times before quoting this saving to anyone."
        : `Baseline includes ${observedCount} of ${input.baseline.length} step(s) timed by an underwriter on this submission pack; the remainder are shipped assumptions.`,
    },
    aiAssistedMinutes,
    reductionPct,
    processKpis: computeProcessKpis({
      steps: input.steps,
      humanTouchpoints: input.humanTouchpoints,
      acceleratedPath: input.acceleratedPath ?? false,
      missingInformationCycleHours: input.missingInformationCycleHours ?? null,
    }),
  };
}

/**
 * Minutes of underwriter attention assumed per human touchpoint. Deliberately
 * not zero: the target operating model keeps a person accountable for the
 * decision, so their time belongs in the "after" number.
 */
export const UW_REVIEW_MINUTES_PER_TOUCHPOINT = 4;
