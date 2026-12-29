/**
 * The human's decision, captured as rigorously as the recommendation.
 *
 *   npm run verify:decision-capture
 *
 * "The AI recommends, the human decides" is a slide until the disagreement is
 * counted. These checks pin the three ways an agreement rate gets quietly
 * inflated — every one of them a plausible-looking implementation:
 *
 *   1. counting an unreviewed run as an acceptance;
 *   2. counting a click-through on the sample pack as underwriting judgement;
 *   3. publishing a percentage over a handful of decisions.
 *
 * They also assert the server, not the client, decides what an override is.
 */

import "./_load-env";
import {
  computeDecisionStats,
  MIN_DECISIONS_FOR_RATE,
  type DecisionStatRow,
} from "../lib/underwriting-workbench/stq/decision-stats";
import { POST as decisionPost } from "../app/api/underwriting-workbench/stq/runs/[id]/decision/route";
import { NextRequest } from "next/server";
import { DEMO_BOOK, QUICK_BOOK } from "@/lib/underwriting-workbench/stq/demo-book";
import { DEMO_SCENARIOS } from "@/lib/underwriting-workbench/stq/scenarios";
import { SAMPLE_PACKS } from "@/lib/underwriting-workbench/stq/sample-pack";

let failures = 0;

function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

function row(over: Partial<DecisionStatRow> = {}): DecisionStatRow {
  return {
    decision: "Approve",
    override_flag: false,
    ai_recommendation: "Approve",
    is_synthetic: false,
    triage_band: "GREEN",
    ...over,
  };
}

function many(n: number, over: Partial<DecisionStatRow> = {}): DecisionStatRow[] {
  return Array.from({ length: n }, () => row(over));
}

async function main(): Promise<void> {
  console.log("=== Silence is not agreement ===");
  {
    // Twelve runs prepared, nobody has looked at any of them. A rate of 100%
    // here would be the single most misleading number the workbench could show.
    const s = computeDecisionStats([], 12);
    check("no decisions means no rate", s.agreementRatePct === null);
    check("undecided runs are reported, not absorbed", s.undecided === 12);
    check("it says why there is no rate", Boolean(s.rateUnavailableReason));
    check("the reason names the absence of decisions", /decision/i.test(s.rateUnavailableReason ?? ""));
  }
  {
    // Ten agreed decisions, forty runs nobody has reviewed. The rate describes
    // the ten, and the forty stay visible beside it.
    const s = computeDecisionStats(many(MIN_DECISIONS_FOR_RATE), 40);
    check("undecided runs do not enter the denominator", s.agreementRatePct === 100,
      `${s.agreementRatePct}% over ${s.decisions}`);
    check("they remain reported alongside", s.undecided === 40);
  }

  console.log("\n=== A demo click is not underwriting judgement ===");
  {
    const s = computeDecisionStats(
      [...many(MIN_DECISIONS_FOR_RATE, { is_synthetic: true }), ...many(2)],
      0
    );
    check("synthetic decisions are counted separately", s.syntheticDecisions === MIN_DECISIONS_FOR_RATE);
    check("they are excluded from the decision count", s.decisions === 2);
    // Ten synthetic plus two real must not clear the floor. If it did, running
    // the sample pack a dozen times would publish an agreement rate.
    check("they cannot carry the set over the reporting floor", s.agreementRatePct === null);
  }

  console.log("\n=== A rate is not published over a handful ===");
  {
    const s = computeDecisionStats(many(MIN_DECISIONS_FOR_RATE - 1), 0);
    check(`${MIN_DECISIONS_FOR_RATE - 1} decisions is below the floor`, s.agreementRatePct === null);
    check("the count is still reported", s.decisions === MIN_DECISIONS_FOR_RATE - 1);
    check("the reason names the floor", (s.rateUnavailableReason ?? "").includes(String(MIN_DECISIONS_FOR_RATE)));
  }
  {
    const s = computeDecisionStats(many(MIN_DECISIONS_FOR_RATE), 0);
    check(`${MIN_DECISIONS_FOR_RATE} decisions publishes a rate`, s.agreementRatePct === 100);
    check("no reason is given when a rate is shown", s.rateUnavailableReason === null);
  }

  console.log("\n=== Overrides are counted, and attributed ===");
  {
    const rows = [
      ...many(6),
      ...many(4, { decision: "Approve", ai_recommendation: "Refer", override_flag: true, triage_band: "AMBER" }),
    ];
    const s = computeDecisionStats(rows, 0);
    check("the override count is right", s.overrides === 4);
    check("the rate is agreements over decisions", s.agreementRatePct === 60, `${s.agreementRatePct}%`);
    // The breakdown is the actionable half: every Refer being overridden to
    // Approve is a threshold set too low, not an underwriting problem, and
    // nothing else in the workbench would surface it.
    check("overrides are attributed to the position taken",
      s.overridesByRecommendation.Refer?.overrides === 4,
      JSON.stringify(s.overridesByRecommendation));
    check("and to the triage band",
      s.overridesByBand.AMBER?.overrides === 4 && s.overridesByBand.GREEN?.overrides === 0,
      JSON.stringify(s.overridesByBand));
  }
  {
    // Amend keeps the risk but changes the price. The workbench said quote at
    // this figure and a human changed the figure — that is a disagreement.
    const s = computeDecisionStats(
      many(MIN_DECISIONS_FOR_RATE, { decision: "Amend", ai_recommendation: "Approve", override_flag: true }),
      0
    );
    check("an amend is an override, not a near-agreement", s.agreementRatePct === 0);
  }

  console.log("\n=== The demo book ===");
  // The book seeds the dashboard, so its defects would be read as the
  // workbench's. Each of these is something the decision route will refuse at
  // run time, caught here instead of twelve minutes into a seeding run.
  {
    check("the book has enough transactions to look like a book", DEMO_BOOK.length >= 10, `${DEMO_BOOK.length}`);
    check("every entry names a shipped pack",
      DEMO_BOOK.every((e) => SAMPLE_PACKS.some((p) => p.ref === e.packRef)),
      DEMO_BOOK.map((e) => e.packRef).filter((r) => !SAMPLE_PACKS.some((p) => p.ref === r)).join(", ") || "all shipped");
    check("every entry says why it is in the book", DEMO_BOOK.every((e) => e.purpose.length > 20));

    const decided = DEMO_BOOK.filter((e) => e.decision);
    const undecided = DEMO_BOOK.filter((e) => !e.decision);
    check("some of the book is left undecided, so the queue is not empty", undecided.length >= 3, `${undecided.length}`);
    check("most of the book is decided, so the breakdown has something in it", decided.length >= 8, `${decided.length}`);
    check("every decision names who made it", decided.every((e) => (e.decision!.decidedBy ?? "").length > 2));
    check("every decision carries a rationale", decided.every((e) => e.decision!.rationale.length > 20));
    // The route demands at least a sentence when a decision differs from the
    // recommendation, and which entries turn out to be overrides depends on
    // the run, so every entry has to carry one.
    check("every decision carries an override reason long enough for the route to accept",
      decided.every((e) => e.decision!.overrideReason.trim().length >= 10));
    // The reason is stored **only** on a row the route flagged as an override,
    // so a reason claiming agreement can never appear anywhere but on a
    // decision that disagreed. Six of these used to read "Agreed with the
    // workbench position; no override." and one of them was duly saved against
    // "Approve — override of Refer", which is an audit row contradicting
    // itself. Length was already asserted; consistency was not.
    const agreementClaim = /no override|agreed with|agrees with|not an override|in line with the workbench|accepted the recommendation/i;
    const claimsAgreement = decided.filter((e) => agreementClaim.test(e.decision!.overrideReason));
    check("no override reason claims agreement with the workbench",
      claimsAgreement.length === 0,
      claimsAgreement.map((e) => `${e.packRef}: ${e.decision!.overrideReason}`).join(" | ") || "none");
    check("every amendment says what the price moves to",
      decided.filter((e) => e.decision!.decision === "Amend").every((e) => typeof e.decision!.amendFactor === "number" && e.decision!.amendFactor! > 0));
    check("the book covers all four decisions",
      new Set(decided.map((e) => e.decision!.decision)).size === 4,
      Array.from(new Set(decided.map((e) => e.decision!.decision))).join(", "));
    // Two runs against one submission is what the broker loop produces, and
    // the ledger keeping both is the thing the ledger is for.
    check("the book issues at least one quote, so QUOTED is not an empty state",
      DEMO_BOOK.some((e) => e.issueQuote));
    check("the book raises at least one broker request, so AWAITING_BROKER is not an empty state",
      DEMO_BOOK.some((e) => e.requestFromBroker));
    // The state machine refuses this at run time; catching it here means the
    // seeding run does not have to fail to find it.
    check("nothing in the book issues a quote nobody decided on",
      DEMO_BOOK.filter((e) => e.issueQuote).every((e) => e.decision && e.decision.decision !== "Decline" && e.decision.decision !== "Refer"),
      DEMO_BOOK.filter((e) => e.issueQuote && !(e.decision && ["Approve", "Amend"].includes(e.decision.decision))).map((e) => e.packRef).join(", ") || "none");
    // The short book is what gets run on the morning of a demo, so it has to
    // hold the same shape as the long one. A quick book missing its undecided
    // run shows an empty queue, and nobody would know why.
    check("the short book is genuinely short", QUICK_BOOK.length >= 3 && QUICK_BOOK.length <= 5, `${QUICK_BOOK.length}`);
    check("the short book quotes something", QUICK_BOOK.some((e) => e.issueQuote));
    check("the short book leaves something in the queue", QUICK_BOOK.some((e) => !e.decision && !e.requestFromBroker));
    check("the short book has something out with the broker", QUICK_BOOK.some((e) => e.requestFromBroker));
    // The reason it is short: a high-complexity pack is the most convincing
    // thing here and the most expensive, and a free tier metered by the minute
    // is exhausted by a few of them.
    {
      const highPacks = new Set(DEMO_SCENARIOS.filter((s) => s.complexity === "High").map((s) => s.packRef));
      const lowOrMedium = new Set(DEMO_SCENARIOS.filter((s) => s.complexity !== "High").map((s) => s.packRef));
      check("the short book runs no pack that is only ever high-complexity",
        QUICK_BOOK.every((e) => lowOrMedium.has(e.packRef) || !highPacks.has(e.packRef)),
        QUICK_BOOK.map((e) => e.packRef).join(", "));
      check("the short book holds back the late-arriving document, which is the expensive run",
        QUICK_BOOK.every((e) => !e.includeLateArrival));
    }

    check("the book re-runs a submission after the late-arriving document",
      DEMO_BOOK.some((e) => e.includeLateArrival) && DEMO_BOOK.some((e) => !e.includeLateArrival && DEMO_BOOK.some((o) => o.includeLateArrival && o.packRef === e.packRef)));
  }

  console.log("\n=== The client cannot declare its own override ===");
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    console.log("SKIP  needs an unconfigured database to assert the refusal path");
  } else {
    const res = await decisionPost(
      new NextRequest("http://localhost/api/underwriting-workbench/stq/runs/1/decision", {
        method: "POST",
        body: JSON.stringify({ decision: "Approve", override_flag: false }),
      }),
      { params: { id: "1" } }
    );
    const body = (await res.json()) as { error?: string };
    // Without a database the write is refused outright, which is the point:
    // an unrecorded decision is not an audit trail, so it is not accepted at
    // all rather than accepted and dropped.
    check("a decision with nowhere to be recorded is refused", res.status === 503, String(res.status));
    check("the refusal says why", /audit trail|database/i.test(body.error ?? ""), body.error ?? "");
  }

  console.log(`\n${failures === 0 ? "An unreviewed run is never reported as an accepted one." : `${failures} check(s) FAILED.`}`);
  process.exit(failures === 0 ? 0 : 1);
}

void main();
