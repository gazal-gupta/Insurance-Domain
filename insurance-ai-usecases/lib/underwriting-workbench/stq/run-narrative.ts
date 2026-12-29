import { plainStepsNotRun } from "@/lib/underwriting-workbench/stq/plain-reason";
import type { RiskDossier, ProcessStep } from "./types";

/**
 * What the agents did, and where it leaves the underwriter — in plain English.
 *
 * Every other view of a run is built for someone who already knows the system:
 * the process map assumes you want step detail, the dossier assumes you read
 * validation findings, the cycle-time tab assumes you care about milliseconds.
 * This one is for the person who has thirty seconds and a question — *what
 * happened, and what do I do now?*
 *
 * It is **derived**, not written. Every sentence is composed from fields the
 * pipeline actually produced, so a run that did something different reads
 * differently. A hand-written summary would be the one part of this workbench
 * that could describe a run that never happened — which is the exact failure
 * the rest of it is built to prevent.
 */

export interface AgentLine {
  seq: number;
  /** The agent's name, or the step's label for a pure code step. */
  actor: string;
  /** Code or model — what a reader needs to judge how much to trust it. */
  kind: string;
  status: string;
  /** What it concluded this time, in one line. Null when it did not run. */
  found: string | null;
  /** The rule, figure or document behind the conclusion. */
  basis: string | null;
  durationMs: number;
}

export interface RunNarrative {
  /** One sentence: what the workbench is saying about this submission. */
  headline: string;
  /** What each agent did, in execution order. */
  agents: AgentLine[];
  /** What has to happen next, and who does it. */
  nextAction: string;
  /** Anything stopping the run from going further. Empty when nothing is. */
  blockers: string[];
  /** What this outcome does NOT establish. Empty only for a complete dossier. */
  limits: string[];
  /** Headline counts, so the reader can sanity-check the sentence above. */
  tally: {
    agentsRun: number;
    agentsSkipped: number;
    decidedInCode: number;
    decidedByModel: number;
    findingsRaised: number;
    documentsRead: number;
  };
}

function firstDecision(step: ProcessStep): { statement: string; basis: string } | null {
  return step.decisions[0] ?? null;
}

/** A statement that is really just a rule code, e.g. "V001 failed (critical)". */
function isBareCode(statement: string): boolean {
  return /^[A-Z]{1,2}\d{3}\b/.test(statement.trim());
}

/**
 * What an agent concluded, in language someone outside the team can read.
 *
 * Step decision statements are written for the process map, where the rule's
 * full text sits beside them — so "V001 failed (critical)" is fine there and
 * useless here. Non-negotiable 2 is that a bare rule code is never shown, and a
 * plain-English summary is the last place it should appear. Where the statement
 * is a code, it is rebuilt from the finding it refers to.
 */
function plainConclusion(step: ProcessStep, dossier: RiskDossier): string | null {
  const decision = firstDecision(step);

  if (step.step === "validation") {
    const failed = dossier.validation.findings.filter((f) => f.status === "fail");
    if (failed.length === 0) return "Every cross-document check passed.";
    const worst = failed.find((f) => f.severity === "critical") ?? failed[0];
    const others = failed.length - 1;
    return `${worst.rule_text} ${others > 0 ? `That, and ${others} other finding${others === 1 ? "" : "s"}.` : ""}`.trim();
  }

  if (step.step === "compliance") {
    const notRun = dossier.compliance.checks.filter((c) => c.status === "NOT_RUN");
    const failed = dossier.compliance.checks.filter((c) => c.status === "FAIL");
    if (failed.length > 0) return `${failed[0].description} — failed.`;
    if (notRun.length > 0) return `${notRun[0].description} — could not be run, so it is not a pass.`;
    return "Every compliance check ran and passed.";
  }

  if (step.step === "dossier" && !decision) {
    return dossier.executiveSummary.recommendation;
  }

  if (decision && isBareCode(decision.statement)) return decision.basis;
  return decision?.statement ?? null;
}

/** Prefers the agent's own name; falls back to the step for a pure code step. */
function actorOf(step: ProcessStep): string {
  return step.agent ?? step.label;
}

export function buildRunNarrative(dossier: RiskDossier): RunNarrative {
  const steps = dossier.processMap.steps;
  const ran = steps.filter((s) => s.status !== "skipped");
  const summary = dossier.executiveSummary;
  const validation = dossier.validation;

  const agents: AgentLine[] = steps.map((step) => {
    const decision = firstDecision(step);
    const conclusion = step.status === "skipped" ? null : plainConclusion(step, dossier);
    return {
      seq: step.seq,
      actor: actorOf(step),
      kind: step.kind,
      status: step.status,
      // Falls back to the step's purpose rather than showing an empty line: a
      // step that ran and reported nothing still did something.
      found: conclusion ?? (step.status === "skipped" ? null : step.purpose),
      basis:
        step.status === "skipped"
          ? step.note
          : // Suppressed when the basis has already been promoted into the
            // conclusion above, so the same sentence is not printed twice.
            decision && !isBareCode(decision.statement) && decision.basis !== conclusion
            ? decision.basis
            : null,
      durationMs: step.durationMs,
    };
  });

  // --- The headline ---------------------------------------------------------
  // Composed from the position actually reached, so a different run says
  // something different. The band and the verdict are the two facts an
  // underwriter acts on first.
  const insured = summary.insured ?? dossier.submissionRef;
  // Phrased to complete "This submission …", so the band reads as a sentence
  // rather than as a label with a verb bolted on.
  const bandPhrase =
    dossier.triage.band === "GREEN"
      ? "is straightforward enough to quote"
      : dossier.triage.band === "AMBER"
        ? "needs an underwriter's eye"
        : "needs a senior underwriter";
  const verdictPhrase =
    validation.verdict === "Complete"
      ? "the pack is complete"
      : validation.counts.critical > 0
        ? `the pack has ${validation.counts.critical} critical problem${validation.counts.critical === 1 ? "" : "s"}`
        : `the pack has ${validation.counts.major + validation.counts.minor} open question${validation.counts.major + validation.counts.minor === 1 ? "" : "s"}`;

  const headline = `${insured} ${bandPhrase}, and ${verdictPhrase}.`;

  // --- Blockers -------------------------------------------------------------
  // Only things that actually stop the run. A major finding is a question; a
  // critical one and a compliance check that could not run are stoppers.
  const blockers: string[] = [];
  for (const f of validation.findings) {
    if (f.status === "fail" && f.severity === "critical") {
      blockers.push(`${f.rule_text} — ${f.detail}`);
    }
  }
  for (const c of dossier.compliance.checks) {
    if (c.status === "NOT_RUN") {
      blockers.push(`${c.description} could not run (${c.detail}), and a check that did not run is not a pass.`);
    } else if (c.status === "FAIL") {
      blockers.push(`${c.description} failed: ${c.detail}`);
    }
  }
  for (const doc of dossier.missingInformation.missingDocuments) {
    if (doc.critical) blockers.push(`${doc.label} is missing, and it is required before a quote.`);
  }

  // --- What happens next ----------------------------------------------------
  const nextAction =
    blockers.length > 0
      ? dossier.missingInformation.brokerRequestDraft
        ? "Send the broker the outstanding-information request, then re-run. The workbench will re-assess and show what changed."
        : "Clear the blockers above before this can be quoted."
      : dossier.appetite?.decision === "Decline"
        ? "Record a decision. The workbench's position is to decline; if you disagree, it will ask you why."
        : summary.triageBand === "GREEN"
          ? "Review and record your decision. Nothing is outstanding and nothing is blocking a quote."
          : "Review the prepared position and record your decision.";

  // --- What this does not establish ----------------------------------------
  const limits: string[] = [];
  // The step's name and a plain sentence, never its identifier and never the
  // provider's message. This is the thirty-second read for somebody outside
  // the team: `extraction did not run: Groq 404: {"error":…}` tells them the
  // system is broken, when what happened is that one step was skipped and the
  // dossier says so.
  for (const s of plainStepsNotRun(dossier.stepsNotRun)) {
    limits.push(`${s.label} did not run. ${s.message}`);
  }
  if (dossier.completeness !== "full") {
    limits.push(
      "This is a partial assessment. A risk nobody priced is not a risk assessed and found unremarkable."
    );
  }
  if (dossier.reconciliation.conflictCount > 0) {
    limits.push(
      `${dossier.reconciliation.conflictCount} figure${dossier.reconciliation.conflictCount === 1 ? "" : "s"} needed reconciling between documents — see Submission Truth for what was kept and why.`
    );
  }
  for (const note of dossier.provenanceNotes) limits.push(note);

  return {
    headline,
    agents,
    nextAction,
    blockers,
    limits,
    tally: {
      agentsRun: ran.length,
      agentsSkipped: steps.length - ran.length,
      decidedInCode: ran.filter((s) => s.kind === "deterministic").length,
      decidedByModel: ran.filter((s) => s.kind !== "deterministic").length,
      findingsRaised: validation.findings.filter((f) => f.status === "fail").length,
      documentsRead: steps.find((s) => s.step === "intake")?.inputs.length ?? 0,
    },
  };
}
