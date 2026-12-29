// "Where is this submission?" — answered from the record, not from a model.
//
// The questions an underwriter actually asks across a book are status
// questions: where has UK-PROP-2026-02 got to, which step failed on it, what
// is sitting with the broker, what is waiting on me. Every one of those is a
// **fact in a row**, and the rule that keeps scores and prices out of a model
// applies exactly as much here: a model asked "what is the status of this
// submission" can produce a plausible, wrong one, and a wrong status is acted
// on rather than checked.
//
// So the fact is always looked up, and the sentence is always composed from
// what was found. That has three consequences worth having:
//
// 1. **It cannot be wrong about the record.** Every figure in an answer came
//    out of a row this function read.
// 2. **It works with no model configured, and under a rate limit.** The
//    copilot is exactly as useful on a day the provider is refusing calls.
// 3. **It refuses rather than guesses.** A question this cannot answer says so
//    and says where the answer lives instead. That refusal is the feature: an
//    assistant that always produces something trains people to believe it.
//
// The model's only possible role here is understanding a question, never
// answering one — and for the question set below, matching does that without
// spending a call.

import { STATE_LABELS, isAwaitingDecision } from "@/lib/underwriting-workbench/stq/state";
import type { StqRunRow } from "@/lib/underwriting-workbench/stq/run-view";
import { plainStepLabel, plainReason } from "@/lib/underwriting-workbench/stq/plain-reason";

/**
 * A ledger row. `dossier` is already optional on it: the ledger endpoint does
 * not load one, the detail endpoint does, and the answers below say plainly
 * when a question needs detail that was not loaded.
 */
export type AskRow = StqRunRow;

export interface AskAnswer {
  /** The sentence to show. Composed from fields, never generated. */
  answer: string;
  /** Rows the answer was drawn from, so the reader can open them. */
  runs: { id: number; ref: string | null; label: string }[];
  /**
   * What the answer rests on, in the reader's words. Shown, not logged: an
   * answer whose basis is invisible is one nobody can check.
   */
  basis: string;
  /** True when nothing matched and the answer says so rather than guessing. */
  unanswered: boolean;
}

function money(n: number | null | undefined): string {
  return n == null ? "no price" : `£${Math.round(n).toLocaleString("en-GB")}`;
}

function stateOf(r: AskRow): string {
  if (!r.state) return "no recorded state";
  return (STATE_LABELS as Record<string, string | undefined>)[r.state] ?? r.state;
}

function refOf(r: AskRow): string {
  return r.submission_ref ?? `run ${r.id}`;
}

function cite(rows: AskRow[]): AskAnswer["runs"] {
  return rows.slice(0, 12).map((r) => ({
    id: r.id,
    ref: r.submission_ref,
    label: `${refOf(r)} · ${stateOf(r)}`,
  }));
}

/** A submission reference mentioned in the question, in any plausible spelling. */
function referenceIn(q: string): string | null {
  const m = /\b(uk[-\s]?prop[-\s]?\d{4}[-\s]?\d{1,3}|sub[-\s]?\d{4}[-\s]?\d{1,4})\b/i.exec(q);
  if (!m) return null;
  return m[1].replace(/\s+/g, "-").toUpperCase();
}

function matching(rows: AskRow[], ref: string): AskRow[] {
  const norm = (s: string) => s.replace(/[^a-z0-9]/gi, "").toUpperCase();
  const target = norm(ref);
  // Both runs of one submission are kept on purpose, so a reference matches a
  // set. Newest first, because "where is it" means where it is now.
  return rows
    .filter((r) => r.submission_ref && norm(r.submission_ref) === target)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

/** Steps that did not run, from the dossier when the caller loaded one. */
function notRun(r: AskRow): { label: string; message: string }[] {
  return (r.dossier?.stepsNotRun ?? []).map((s) => ({
    label: plainStepLabel(s.step),
    message: plainReason(s.reason),
  }));
}

const UNANSWERED: Omit<AskAnswer, "answer"> = { runs: [], basis: "", unanswered: true };

/**
 * Answers a status question over the ledger, or declines.
 *
 * `rows` is whatever the caller loaded — the honest answer depends on it, so
 * the basis line says how many runs were read rather than implying the whole
 * book was.
 */
export function ask(question: string, rows: AskRow[]): AskAnswer {
  const q = question.trim().toLowerCase();
  if (!q) {
    return {
      ...UNANSWERED,
      answer: "Ask about a submission's status, what is waiting on the broker, what is waiting for a decision, or which step did not run.",
    };
  }

  const scope = `Read from ${rows.length} saved run(s) in the ledger.`;

  // Asked for an opinion, before anything is matched.
  //
  // "Should I write this risk?" contains words that look like a status query,
  // and answering it with a list of RED submissions offers data in the shape
  // of the judgement that was asked for — which is worse than saying nothing,
  // because it reads as agreement. The check suite caught exactly this.
  //
  // Whether to write a risk is the underwriter's call, and the dossier is
  // where the argument for it lives.
  if (/\bshould (i|we)\b|\bwould you\b|do you (think|recommend)|\brecommend\b|\bis it (a )?(good|bad|worth)\b|what do you think/.test(q)) {
    return {
      ...UNANSWERED,
      answer:
        "That is a judgement, and this only reports what is in the record. Open the submission and read its dossier: the findings, what drove the band, and what the run does not establish are all there, each with the document it came from. The copilot on that run will discuss them with you.",
      basis: scope,
    };
  }

  const ref = referenceIn(q);

  // --- A named submission ---------------------------------------------------
  if (ref) {
    const found = matching(rows, ref);
    if (found.length === 0) {
      return {
        ...UNANSWERED,
        answer: `Nothing in the ledger carries the reference ${ref}. It may not have been run, or it may have been run without a database configured — in which case it was never saved.`,
        basis: scope,
      };
    }
    const latest = found[0];
    const parts: string[] = [
      `${refOf(latest)} is at "${stateOf(latest)}".`,
      `Validation: ${latest.validation_verdict ?? "not established"}. Triage: ${latest.triage_band ?? "not established"}.`,
      latest.appetite_decision
        ? `Appetite: ${latest.appetite_decision}, indicative premium ${money(latest.suggested_premium_expected)}.`
        : "No appetite position was reached, so there is no indicative premium.",
    ];

    const gaps = notRun(latest);
    if (gaps.length > 0) {
      parts.push(`${gaps.length} step(s) did not run: ${gaps.map((g) => g.label).join(", ")}.`);
    }
    if (found.length > 1) {
      parts.push(`This submission has ${found.length} runs — the broker loop keeps both, and the most recent is reported here.`);
    }
    if (latest.is_synthetic) {
      parts.push("This is a demo run, not real business.");
    }
    return {
      answer: parts.join(" "),
      runs: cite(found),
      basis: `${scope} Latest run ${latest.id}, recorded ${new Date(latest.created_at).toLocaleString("en-GB")}.`,
      unanswered: false,
    };
  }

  // --- Which step did not run -----------------------------------------------
  if (/(which|what).*(agent|step).*(fail|failed|degrade|degraded|not run|didn'?t run|skipped)|failed agent|failing step/.test(q)) {
    const withGaps = rows.filter((r) => notRun(r).length > 0);
    if (withGaps.length === 0) {
      return {
        answer:
          rows.some((r) => r.dossier)
            ? "No saved run has a step that did not run. Every run in the ledger completed all ten steps."
            : "Step detail is not loaded for these runs, so this cannot be answered from here. Open a run and read its Process map.",
        runs: [],
        basis: scope,
        unanswered: !rows.some((r) => r.dossier),
      };
    }
    // Which step, how often — counted, not characterised.
    const tally = new Map<string, { count: number; message: string }>();
    for (const r of withGaps) {
      for (const g of notRun(r)) {
        const seen = tally.get(g.label);
        tally.set(g.label, { count: (seen?.count ?? 0) + 1, message: seen?.message ?? g.message });
      }
    }
    const ranked = Array.from(tally.entries()).sort((a, b) => b[1].count - a[1].count);
    return {
      answer:
        `${withGaps.length} run(s) have a step that did not run. ` +
        ranked.map(([label, v]) => `${label} on ${v.count}`).join("; ") +
        `. The most common reason recorded: ${ranked[0][1].message}`,
      runs: cite(withGaps),
      basis: scope,
      unanswered: false,
    };
  }

  // --- What needs attention -------------------------------------------------
  // "Critical" is not a judgement call here: it is a RED triage band or a
  // validation verdict that already says a human must look. Both are computed
  // in code upstream, so this reports them rather than deciding afresh.
  if (/critical|urgent|\bred\b|needs attention|worst|problem/.test(q)) {
    const critical = rows.filter(
      (r) => r.triage_band === "RED" || r.validation_verdict === "Needs human review"
    );
    const undecided = critical.filter((r) => isAwaitingDecision(r.state));
    if (critical.length === 0) {
      return {
        answer: "No submission is at a RED band or carrying a verdict that needs human review.",
        runs: [],
        basis: scope,
        unanswered: false,
      };
    }
    return {
      answer:
        `${critical.length} submission(s) are RED or need human review: ${critical.slice(0, 8).map(refOf).join(", ")}${critical.length > 8 ? ", and more" : ""}. ` +
        (undecided.length > 0
          ? `${undecided.length} of those are still waiting for a decision.`
          : "All of them have been decided or are with the broker."),
      runs: cite(critical),
      basis: `${scope} "Critical" means a RED triage band or a validation verdict of "Needs human review" — both computed in code, not judged here.`,
      unanswered: false,
    };
  }

  // --- What has just arrived ------------------------------------------------
  if (/new|latest|recent|today|just (came|arrived|in)|last few/.test(q)) {
    const newest = [...rows]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5);
    if (newest.length === 0) {
      return { answer: "No runs have been recorded yet.", runs: [], basis: scope, unanswered: false };
    }
    return {
      answer:
        `The ${newest.length} most recent run(s): ` +
        newest.map((r) => `${refOf(r)} (${stateOf(r)}, ${r.triage_band ?? "no band"})`).join(", ") +
        ". The ledger keeps every run, so a re-run appears beside the one it followed rather than replacing it.",
      runs: cite(newest),
      basis: `${scope} Ordered by when each run was recorded — nothing is backdated.`,
      unanswered: false,
    };
  }

  // --- With the broker ------------------------------------------------------
  if (/broker|chas|outstanding information|waiting on them|awaiting.*broker/.test(q)) {
    const out = rows.filter((r) => r.state === "AWAITING_BROKER");
    return {
      answer:
        out.length === 0
          ? "Nothing is currently out with the broker."
          : `${out.length} submission(s) are with the broker: ${out.map(refOf).join(", ")}. These are somebody else's turn, so they are excluded from the decision queue.`,
      runs: cite(out),
      basis: scope,
      unanswered: false,
    };
  }

  // --- Waiting on an underwriter --------------------------------------------
  if (/wait|pending|queue|my desk|to do|outstanding decision|needs? (a )?decision|undecided/.test(q)) {
    // The Decision Centre's own predicate, not a second copy of it. A
    // duplicated filter drifts the first time one is corrected, and the copy
    // still counting the old set is the one somebody is reading.
    const open = rows.filter((r) => isAwaitingDecision(r.state));
    return {
      answer:
        open.length === 0
          ? "Nothing is waiting for an underwriter decision."
          : `${open.length} submission(s) are waiting for a decision: ${open.slice(0, 8).map((r) => `${refOf(r)} (${stateOf(r)})`).join(", ")}${open.length > 8 ? ", and more" : ""}.`,
      runs: cite(open),
      basis: `${scope} Runs already decided, and those with the broker, are excluded — the same rule the Decision Centre queue uses.`,
      unanswered: false,
    };
  }

  // --- What was quoted ------------------------------------------------------
  if (/quote|quoted|premium|price|issued/.test(q)) {
    const quoted = rows.filter((r) => r.state === "QUOTED");
    const priced = rows.filter((r) => r.suggested_premium_expected != null);
    return {
      answer:
        `${quoted.length} quote(s) have actually been issued. ${priced.length} run(s) reached an indicative premium.` +
        (quoted.length > 0
          ? ` Issued: ${quoted.map((r) => `${refOf(r)} at ${money(r.suggested_premium_expected)}`).join(", ")}.`
          : "") +
        " A price the workbench reached is not a quote until somebody issued it.",
      runs: cite(quoted.length > 0 ? quoted : priced),
      basis: scope,
      unanswered: false,
    };
  }

  // --- How many / the book --------------------------------------------------
  if (/how many|count|total|book|ledger|overall/.test(q)) {
    const real = rows.filter((r) => !r.is_synthetic);
    const synthetic = rows.filter((r) => r.is_synthetic);
    const byState = new Map<string, number>();
    for (const r of rows) byState.set(stateOf(r), (byState.get(stateOf(r)) ?? 0) + 1);
    return {
      answer:
        `${rows.length} run(s): ${real.length} real, ${synthetic.length} demo. ` +
        Array.from(byState.entries()).map(([s, n]) => `${n} ${s}`).join(", ") +
        ". Real and demo runs are never totalled together.",
      runs: [],
      basis: scope,
      unanswered: false,
    };
  }

  // --- Declined -------------------------------------------------------------
  // Everything above answered from a field. Anything else is a question this
  // cannot answer from the record, and saying so is the only honest response:
  // a status invented here would be acted on.
  return {
    ...UNANSWERED,
    answer:
      "That is not something this can answer from the ledger. It answers status questions: where a named submission has got to, what is with the broker, what is waiting for a decision, which steps did not run, and what has been quoted. For the reasoning behind one submission — why it was referred, what the findings mean — open the run and use the copilot there, which reads that dossier.",
    basis: scope,
  };
}
