// The process map — what ran, why it ran, and what it did with what.
//
// The dossier answers "what did you conclude". This answers "how did you get
// there", which is the question asked in a model-governance review, in a
// regulator's file request, and by any underwriter deciding whether to trust
// the thing a second time.
//
// Two halves, deliberately separated:
//
//   STEP_CATALOGUE  static. What each step is for, what triggers it, and WHY it
//                   is code or a model. This is the argument, written once,
//                   next to the thing it describes rather than in a slide.
//   ProcessRecorder runtime. What actually happened this time: inputs, outputs,
//                   timings, decisions taken and the rule behind each.
//
// Keeping them apart matters. The rationale must not drift with a run, and the
// run must not be described by a rationale nobody checked against the code.

import { AgentKind, ProcessMap, ProcessStep, StepStatus, TraceValue } from "@/lib/underwriting-workbench/stq/types";

export interface StepDefinition {
  step: string;
  label: string;
  /** The agent, where there is one. Null for a pure code step. */
  agent: string | null;
  kind: AgentKind;
  /** What this step is for, in an underwriter's language. */
  purpose: string;
  /** What causes it to run. "Always" is a valid and useful answer. */
  trigger: string;
  /**
   * Why it is code, or why it is a model. The single most important field
   * here: it is the answer to "could this have made that up?"
   */
  rationale: string;
  /** Steps whose output this one consumes. Empty means it reads only intake. */
  dependsOn: string[];
  /** Steps it runs alongside — the parallelism that shortens the cycle. */
  parallelWith: string[];
}

/**
 * Order is execution order. Where several steps share a parallel group they are
 * listed together and each names the others.
 */
export const STEP_CATALOGUE: StepDefinition[] = [
  {
    step: "intake",
    label: "Document intake",
    agent: "Submission Intake + Document Understanding",
    kind: "deterministic",
    purpose:
      "Read every attachment, decide what each one is, and turn the structured ones into rows: schedules into locations, loss runs into claims, ACORD forms into fields, survey reports into protection and recommendations, financial statements into figures.",
    trigger: "Always. It is the first step and everything downstream reads its output.",
    rationale:
      "Code. Classification is structural — the file extension, the words in the filename, and above all which named columns the header row supplies. Those are checkable facts, and a parser reading a cell cannot invent what the cell holds. A model asked to total a loss run produces a plausible number instead of the right one.",
    dependsOn: [],
    parallelWith: [],
  },
  {
    step: "extraction",
    label: "Submission extraction",
    agent: "Document Understanding Agent",
    kind: "model",
    purpose:
      "Read the prose — the broker's covering email, the narrative sections of the application — for facts no parser can reach: what the business does, which controls the applicant claims, what they have disclosed.",
    trigger: "Always. Falls back to reading parsed document fields when no model is reachable.",
    rationale:
      "Model. Interpreting free text is the one thing here a model does better than code. Every source quote it returns is checked against the submission before being shown; an unverifiable quote is dropped and the fact kept unsourced, because a fabricated citation is worse than none.",
    dependsOn: ["intake"],
    parallelWith: [],
  },
  {
    step: "enrichment",
    label: "Enrichment",
    agent: "Enrichment Agent",
    kind: "deterministic",
    purpose:
      "Add what we know that the broker did not send: prior decisions on this applicant from our own book, facts parsed out of the pack, and any supplied peril data.",
    trigger: "Always.",
    rationale:
      "Code. A lookup against our own submissions table is a query, not a judgement. Every fact records whether it came from our book, a document, a simulated file or a live service — because a simulated peril rating and a modelled one look identical on screen.",
    dependsOn: ["intake", "extraction"],
    parallelWith: [],
  },
  {
    step: "validation",
    label: "Cross-document validation",
    agent: "Validation Agent",
    kind: "deterministic",
    purpose:
      "Check the pack holds together: does the schedule reconcile to its own summary, do the declared and supplied location counts agree, do the revenue figures match across documents, is the survey current, what is missing.",
    trigger: "Always.",
    rationale:
      "Code. Reconciling a declared total against the sum of the rows is arithmetic over figures already read from cells, and it is precisely the finding a broker disputes line by line. A fluent wrong answer here is worse than no answer.",
    dependsOn: ["intake", "extraction"],
    parallelWith: ["exposure_analysis", "loss_analysis", "compliance", "reconciliation"],
  },
  {
    step: "exposure_analysis",
    label: "Exposure analysis",
    agent: "Exposure Analysis Agent",
    kind: "deterministic",
    purpose:
      "Answer the question the schedule exists to answer: where is the value stacked. Total insured value, the largest locations, concentration by region and by peril.",
    trigger: "Always. Reports unavailable when no schedule of values was supplied.",
    rationale:
      "Code. Concentration is a percentage of a sum. Both halves were read from cells.",
    dependsOn: ["intake"],
    parallelWith: ["validation", "loss_analysis", "compliance", "reconciliation"],
  },
  {
    step: "loss_analysis",
    label: "Loss analysis",
    agent: "Loss Analysis Agent",
    kind: "deterministic",
    purpose:
      "Separate frequency from severity. Eighteen small losses and one large loss with seventeen small ones have the same claim count and are entirely different risks.",
    trigger: "Always. Reports unavailable when no loss run was supplied.",
    rationale: "Code. Totals, shares and a period-over-period comparison, all over parsed claim rows.",
    dependsOn: ["intake"],
    parallelWith: ["validation", "exposure_analysis", "compliance", "reconciliation"],
  },
  {
    step: "reconciliation",
    label: "Submission truth reconciliation",
    agent: "Reconciliation Agent",
    kind: "deterministic",
    purpose:
      "For every critical field a document could disagree with itself on — total sum insured, location count, revenue, loss incurred — keep every source found and name which one the rest of the pipeline treats as authoritative, and why.",
    trigger: "Always.",
    rationale:
      "Code. The comparisons are the same arithmetic validation.ts already runs (a declared summary total against a sum of parsed rows); this restates them as a ledger row shown whether or not the two agree, rather than only when they disagree. Never silently picks a winner: a conflicting source is kept beside the reconciled value, not discarded once it loses.",
    dependsOn: ["intake", "extraction"],
    parallelWith: ["validation", "exposure_analysis", "loss_analysis", "compliance"],
  },
  {
    step: "compliance",
    label: "Compliance checks",
    agent: "Compliance Agent",
    kind: "deterministic",
    purpose:
      "Screen the insured against the UK Sanctions List, and test restricted territory, delegated authority and the disclosure position.",
    trigger: "Always. Individual checks report NOT_RUN when their source is unavailable.",
    rationale:
      "Code. Screening a name against a register is a lookup with criminal consequences attached, and a model asked to do it will produce a confident answer some of the time. A check that did not run never reports as a pass.",
    dependsOn: ["intake", "extraction", "exposure_analysis"],
    parallelWith: ["validation", "exposure_analysis", "loss_analysis", "reconciliation"],
  },
  {
    step: "cope",
    label: "COPE profile",
    agent: "COPE Agent",
    kind: "deterministic",
    purpose:
      "Group Construction, Occupancy, Protection and Exposure at account and location level, from the schedule's own fields and the flood zones exposure analysis already grouped by sector.",
    trigger: "Always. Reports unavailable when no schedule of values was supplied.",
    rationale:
      "Code. Grouping and counting over fields a parser already read. Runs after exposure analysis rather than alongside it, because it reads exposure's own sector output — the same reason triage waits for validation.",
    dependsOn: ["intake", "exposure_analysis"],
    parallelWith: [],
  },
  {
    step: "triage",
    label: "Triage and complexity",
    agent: "Triage Agent",
    kind: "deterministic",
    purpose:
      "Decide how much underwriting attention this submission needs, across six weighted components, and set the handling band.",
    trigger: "Always. Runs after validation because data quality is one of its six components.",
    rationale:
      "Code. A band that decides how much scrutiny a risk receives must produce the same answer twice on the same pack, and an underwriting manager must be able to see which component moved it. The thresholds travel with the result so a band stays reproducible after a config change.",
    dependsOn: ["validation", "exposure_analysis", "loss_analysis", "extraction"],
    parallelWith: [],
  },
  {
    step: "assessment",
    label: "Risk assessment, appetite and pricing",
    agent: "Appetite + Pricing + Routing + Memo Agents",
    kind: "mixed",
    purpose:
      "Score the risk against the appetite guidelines, reach an appetite position, build an indicative premium, decide the referral desk and draft the file memo.",
    trigger: "Runs when a language model is reachable. Skipped entirely otherwise.",
    rationale:
      "The split is the point. The model scores qualitative dimensions and drafts prose. The composite arithmetic, the Accept/Refer/Decline thresholds, the auto-decline rules, the base rate and the routing target are all code — so one bad model call cannot quietly turn a Decline into an Accept.",
    dependsOn: ["extraction", "triage", "enrichment"],
    parallelWith: [],
  },
  {
    step: "dossier",
    label: "Underwriter Risk Dossier",
    agent: "Underwriter Dossier Agent",
    kind: "deterministic",
    purpose:
      "Assemble everything above into one view an underwriter can decide from, ranked so the most material concern is first.",
    trigger: "Always.",
    rationale:
      "Code. It is arrangement, not analysis — every figure was fixed by an earlier step. If a number appears here that no upstream step produced, that is a bug. Ranking is code too: the ordering of concerns is the part a reader trusts without checking.",
    dependsOn: [
      "validation",
      "exposure_analysis",
      "loss_analysis",
      "compliance",
      "enrichment",
      "triage",
      "assessment",
      "reconciliation",
      "cope",
    ],
    parallelWith: [],
  },
];

export function stepDefinition(step: string): StepDefinition | undefined {
  return STEP_CATALOGUE.find((s) => s.step === step);
}

// ---------------------------------------------------------------------------
// Runtime
// ---------------------------------------------------------------------------

export class ProcessRecorder {
  private readonly steps: ProcessStep[] = [];
  private readonly startedAt = Date.now();
  private seq = 0;
  private observer: ((step: ProcessStep, elapsedMs: number) => void) | null = null;

  /**
   * Called as each step is recorded, for a caller streaming progress live.
   *
   * The hook lives here rather than at each of the pipeline's thirty-odd emit
   * sites so that what a viewer watches and what the saved process map says are
   * the same numbers by construction. A separately-emitted duration would be a
   * second measurement of the same thing, and the two would drift the first
   * time somebody moved a timer.
   */
  observe(fn: (step: ProcessStep, elapsedMs: number) => void): void {
    this.observer = fn;
  }

  /** Wall-clock since the run began, which is what a viewer is watching. */
  elapsedMs(): number {
    return Date.now() - this.startedAt;
  }

  /** Records a step that ran, with what went in and what came out. */
  record(opts: {
    step: string;
    status: StepStatus;
    durationMs: number;
    inputs: TraceValue[];
    outputs: TraceValue[];
    decisions?: { statement: string; basis: string }[];
    modelCalls?: number;
    tokens?: number;
    note?: string | null;
  }): void {
    const def = stepDefinition(opts.step);
    this.steps.push({
      seq: ++this.seq,
      step: opts.step,
      label: def?.label ?? opts.step,
      agent: def?.agent ?? null,
      kind: def?.kind ?? "deterministic",
      purpose: def?.purpose ?? "",
      trigger: def?.trigger ?? "",
      rationale: def?.rationale ?? "",
      dependsOn: def?.dependsOn ?? [],
      parallelWith: def?.parallelWith ?? [],
      status: opts.status,
      durationMs: opts.durationMs,
      modelCalls: opts.modelCalls ?? 0,
      tokens: opts.tokens ?? 0,
      inputs: opts.inputs,
      outputs: opts.outputs,
      decisions: opts.decisions ?? [],
      note: opts.note ?? null,
    });
    // An observer must never be able to fail the run it is watching: a stream
    // whose client has gone away is not a pipeline error.
    if (this.observer) {
      try {
        this.observer(this.steps[this.steps.length - 1], this.elapsedMs());
      } catch {
        /* ignore */
      }
    }
  }

  /** A step that did not run. Recorded, because a silent absence is not a trace. */
  skip(step: string, reason: string): void {
    this.record({ step, status: "skipped", durationMs: 0, inputs: [], outputs: [], note: reason });
  }

  finish(): ProcessMap {
    const ran = this.steps.filter((s) => s.status !== "skipped");
    const deterministic = ran.filter((s) => s.kind === "deterministic");

    // Wall-clock against the sum of step durations: the difference is what
    // parallelism actually bought, rather than what it theoretically could.
    const totalStepMs = ran.reduce((n, s) => n + s.durationMs, 0);
    const elapsedMs = Date.now() - this.startedAt;

    return {
      steps: this.steps,
      totalSteps: this.steps.length,
      stepsRun: ran.length,
      stepsSkipped: this.steps.length - ran.length,
      deterministicSteps: deterministic.length,
      modelSteps: ran.length - deterministic.length,
      modelCalls: ran.reduce((n, s) => n + s.modelCalls, 0),
      totalTokens: ran.reduce((n, s) => n + s.tokens, 0),
      sumOfStepMs: totalStepMs,
      elapsedMs,
      parallelSavingMs: Math.max(0, totalStepMs - elapsedMs),
    };
  }
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

function ms(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(2)}s` : `${n}ms`;
}

/**
 * The process map as text. There is no UI yet, and a trace nobody can read is
 * not explainability — so it renders to something an underwriter or a reviewer
 * can paste into a file note.
 */
export function renderProcessMap(map: ProcessMap, submissionRef: string): string {
  const out: string[] = [
    `PROCESS MAP — ${submissionRef}`,
    "=".repeat(68),
    `${map.stepsRun} step(s) ran, ${map.stepsSkipped} skipped · ${map.deterministicSteps} in code, ${map.modelSteps} using a model`,
    `${map.modelCalls} model call(s), ${map.totalTokens.toLocaleString("en-GB")} token(s)`,
    `Elapsed ${ms(map.elapsedMs)}; steps totalled ${ms(map.sumOfStepMs)}, so running them in parallel saved about ${ms(map.parallelSavingMs)}`,
    "",
  ];

  for (const s of map.steps) {
    out.push(`${"-".repeat(68)}`);
    // The badge reports what actually happened, not what the catalogue says
    // should. A step that fell back to code must not read as a model call — the
    // whole point of the map is that it describes this run.
    const ranWithoutModel = s.kind !== "deterministic" && s.modelCalls === 0 && s.status === "degraded";
    const badge =
      s.status === "skipped"
        ? "SKIPPED"
        : ranWithoutModel
          ? "CODE (model unavailable)"
          : s.kind === "model"
            ? "MODEL"
            : s.kind === "mixed"
              ? "MIXED"
              : "CODE";
    out.push(`[${String(s.seq).padStart(2, "0")}] ${s.label}   (${badge}${s.status === "skipped" ? "" : ` · ${ms(s.durationMs)}`})`);
    if (s.agent) out.push(`     Agent:     ${s.agent}`);
    out.push(`     Purpose:   ${s.purpose}`);
    out.push(`     Triggered: ${s.trigger}`);
    // The rationale strings open with "Code."/"Model." for readability in the
    // source; the label already says which, so it is stripped here rather than
    // reading "Why code: Code. ...".
    const rationale = s.rationale.replace(/^(Code|Model|Mixed)[.,]\s*/i, "");
    out.push(`     Why ${s.kind === "model" ? "a model" : s.kind === "mixed" ? "this split" : "code"}: ${rationale}`);
    if (s.dependsOn.length > 0) out.push(`     Reads:     ${s.dependsOn.join(", ")}`);
    if (s.parallelWith.length > 0) out.push(`     Alongside: ${s.parallelWith.join(", ")}`);

    if (s.status === "skipped") {
      out.push(`     NOT RUN:   ${s.note ?? "no reason recorded"}`);
      continue;
    }

    if (s.inputs.length > 0) {
      out.push(`     In:`);
      for (const i of s.inputs) out.push(`       · ${i.label}: ${i.value}${i.source ? `  [${i.source}]` : ""}`);
    }
    if (s.outputs.length > 0) {
      out.push(`     Out:`);
      for (const o of s.outputs) out.push(`       · ${o.label}: ${o.value}${o.source ? `  [${o.source}]` : ""}`);
    }
    if (s.decisions.length > 0) {
      out.push(`     Decided:`);
      for (const d of s.decisions) out.push(`       · ${d.statement}\n         because ${d.basis}`);
    }
    if (s.note) out.push(`     Note:      ${s.note}`);
  }

  out.push("-".repeat(68));
  return out.join("\n");
}
