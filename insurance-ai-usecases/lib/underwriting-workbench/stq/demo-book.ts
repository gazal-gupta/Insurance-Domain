/**
 * The demo book: the set of transactions `npm run seed:demo` puts through the
 * workbench so the ledger, the Decision Centre and the KPI dashboard can be
 * shown with history behind them rather than one run made a minute ago.
 *
 * It lives here rather than in the script because its shape is asserted —
 * `npm run verify:decision-capture` checks that the book names only shipped
 * packs, that every decision carries the reason the route will demand, and
 * that part of it is left undecided. A demo book where everything has been
 * decided cannot show the queue, and a queue is most of an underwriter's day.
 */

export interface PlannedDecision {
  decision: "Approve" | "Amend" | "Refer" | "Decline";
  decidedBy: string;
  rationale: string;
  /**
   * Why this decision differs from the workbench's position.
   *
   * Sent on every decision and **stored only when the route computes an
   * override**, which is the whole reason it has to be written as a reason for
   * differing. Several of these used to read "Agreed with the workbench
   * position; no override." — text that is only ever saved on a row flagged as
   * an override, so the audit trail carried a decision that contradicted its
   * own reason.
   *
   * Whether an entry turns out to be an override is not the book's to know: it
   * depends on the run. The clean pack reaches `QUOTE_READY` and an Approve
   * agrees with it — unless the sanctions list is absent, in which case the
   * check reports NOT_RUN, the quote is withheld, the workbench's position is
   * Refer, and the same Approve is an override. Both are correct. So the text
   * is written for the case it is kept in, and `verify:decision-capture`
   * refuses any that claims agreement.
   */
  overrideReason: string;
  /** For Amend: the revised price as a share of the workbench's own figure. */
  amendFactor?: number;
}

export interface PlanEntry {
  packRef: string;
  includeLateArrival: boolean;
  /** Why this entry is in the book — printed, so the seeded set explains itself. */
  purpose: string;
  /** null: nobody has looked at it yet. An empty queue is not a demo of a queue. */
  decision: PlannedDecision | null;
  /**
   * Issue the quote after the decision, so the book contains runs that were
   * actually sent and not only ones that could have been. QUOTE_READY counted
   * as QUOTED is how "quotes issued this week" becomes a count of dossiers the
   * machine finished.
   */
  issueQuote?: boolean;
  /**
   * Raise the broker request the dossier itself asks for, which moves the run
   * to AWAITING_BROKER. Without one of these the ledger cannot show the state
   * most of a real book sits in.
   */
  requestFromBroker?: boolean;
  /**
   * Part of the short book `--quick` runs.
   *
   * A free hosted tier is metered per minute and per day, and the full book is
   * thirteen runs — roughly 125,000 prompt tokens, most of a free daily
   * allowance. That is the right thing to seed once, the week before, and the
   * wrong thing to run on the morning of a demo.
   *
   * The short book is four entries and holds the same shape as the long one:
   * something quoted, something out with the broker, something nobody has
   * looked at. It runs only the low- and medium-complexity packs, so no single
   * request approaches a per-minute allowance.
   */
  quick?: boolean;
}

/**
 * The book. Deliberately not uniform: the same submission appears more than
 * once because a second run against one submission is what the broker loop
 * produces, and a quarter of it is undecided because an underwriter's inbox is
 * never empty.
 */
export const DEMO_BOOK: PlanEntry[] = [
  {
    packRef: "SUB-2026-0101",
    includeLateArrival: false,
    purpose: "A clean submission, agreed with.",
    quick: true,
    decision: {
      decision: "Approve",
      decidedBy: "A. Whitfield",
      rationale: "Complete pack, nil losses, sprinklered throughout. Priced in line with the schedule.",
      overrideReason: "Complete pack, nil claims, sprinklered to LPC rules throughout. Where the quote was withheld it was on an outstanding check rather than on the risk, and that sits within my authority to clear.",
    },
    issueQuote: true,
  },
  {
    packRef: "SUB-2026-0102",
    includeLateArrival: false,
    purpose: "The messy pack without the engineering report: the missing-information path, then out to the broker.",
    decision: {
      decision: "Refer",
      decidedBy: "A. Whitfield",
      rationale: "Schedule discrepancy and the survey outstanding. Back to the broker before anything is quoted.",
      overrideReason: "The schedule discrepancy is the broker's to correct, not grounds to decide the risk either way. Back to them before anything is priced.",
    },
    requestFromBroker: true,
  },
  {
    packRef: "SUB-2026-0102",
    includeLateArrival: true,
    purpose: "The same submission re-run once the engineering report arrived — both runs are kept.",
    decision: {
      decision: "Amend",
      decidedBy: "R. Okonjo",
      rationale: "Report confirms the sprinkler upgrade completed. Rated down accordingly.",
      overrideReason: "The engineering report materially improves the protection position the price was built on.",
      amendFactor: 0.88,
    },
    issueQuote: true,
  },
  {
    packRef: "SUB-2026-0105",
    includeLateArrival: false,
    purpose: "The pack the classifier could not place: floored to AMBER and sent to a human.",
    quick: true,
    decision: {
      decision: "Refer",
      decidedBy: "R. Okonjo",
      rationale: "Half the application is TBC and one document could not be identified. Nothing to quote on yet.",
      overrideReason: "Half the proposal form reads TBC and one document could not be identified. This is a decision that the submission is not yet a submission, not a decision on the risk.",
    },
  },
  {
    packRef: "SUB-2026-0101",
    includeLateArrival: false,
    purpose: "A clean submission an underwriter still declined — the disagreement worth seeing.",
    decision: {
      decision: "Decline",
      decidedBy: "M. Farrell",
      rationale: "Within appetite on paper, but we are over-committed on Midlands warehousing this quarter.",
      overrideReason: "Portfolio accumulation across the Midlands, which the workbench does not see: it prices one submission at a time.",
    },
  },
  {
    packRef: "SUB-2026-0103",
    includeLateArrival: false,
    purpose: "A referral an underwriter took on — the threshold signal the breakdown exists to surface.",
    decision: {
      decision: "Approve",
      decidedBy: "M. Farrell",
      rationale: "Loss history is one severity event, not a frequency problem. Comfortable at the indicated price.",
      overrideReason: "The single large loss is fully remediated and the frequency is well inside appetite for this occupancy.",
    },
  },
  {
    packRef: "SUB-2026-0101",
    includeLateArrival: false,
    purpose: "Volume behind the cycle-time average, agreed with.",
    decision: {
      decision: "Approve",
      decidedBy: "A. Whitfield",
      rationale: "Straightforward risk, no outstanding information.",
      overrideReason: "Straightforward risk with no outstanding information. Comfortable at the indicated terms on my own authority.",
    },
  },
  {
    packRef: "SUB-2026-0105",
    includeLateArrival: false,
    purpose: "A second ambiguous pack: two of these in a book is a broker-education problem.",
    decision: {
      decision: "Refer",
      decidedBy: "A. Whitfield",
      rationale: "Same broker, same gaps. Asked for a schedule of values and a completed application.",
      overrideReason: "Same broker, same gaps as the last one. Referred for a complete schedule and a completed proposal form rather than decided on what little was supplied.",
    },
  },
  {
    packRef: "SUB-2026-0103",
    includeLateArrival: false,
    purpose: "Declined, and agreed with.",
    decision: {
      decision: "Decline",
      decidedBy: "M. Farrell",
      rationale: "Data quality too poor to price and the loss position is adverse.",
      overrideReason: "Data quality too poor to price and the loss position is adverse. Declining rather than referring because this pack has already been back to the broker once.",
    },
  },
  {
    packRef: "SUB-2026-0101",
    includeLateArrival: false,
    purpose: "Priced, then re-priced by the underwriter.",
    decision: {
      decision: "Amend",
      decidedBy: "R. Okonjo",
      rationale: "Held the rate but moved the deductible; premium adjusted to match.",
      overrideReason: "Deductible negotiated with the broker after the dossier was produced.",
      amendFactor: 1.06,
    },
  },
  {
    packRef: "SUB-2026-0101",
    includeLateArrival: false,
    purpose: "Sitting in the queue: nobody has looked at it yet.",
    quick: true,
    decision: null,
  },
  {
    packRef: "SUB-2026-0104",
    includeLateArrival: false,
    purpose: "Sitting in the queue — silence is not agreement, and the dashboard must show it as neither.",
    decision: null,
  },
  {
    packRef: "SUB-2026-0105",
    includeLateArrival: false,
    purpose: "Out to the broker and waiting — the state most of a real book sits in.",
    quick: true,
    decision: null,
    requestFromBroker: true,
  },
];


/**
 * The short book: what to run on the morning of a demo.
 *
 * Deliberately a filter over the same entries rather than a second list. Two
 * books drift, and the one nobody re-reads is the one that gets seeded — a
 * quick book quietly missing its undecided run would show an empty queue and
 * nobody would know why.
 */
export const QUICK_BOOK: PlanEntry[] = DEMO_BOOK.filter((e) => e.quick);
