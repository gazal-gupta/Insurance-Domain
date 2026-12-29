/**
 * The five demo scenarios the blueprint asks to seed (§37), as data.
 *
 * Defined once so the runner's buttons, the verification suite and the demo
 * seeder cannot disagree about what "Scenario C" means. Each names the pack it
 * runs, whether the held-back document is included, and what a viewer should
 * expect to see — stated up front so a demo that shows something else is
 * recognisable as a failure rather than a surprise.
 *
 * A scenario whose pack is not shipped yet is still listed, marked so, with
 * the reason. Hiding it would hide the gap.
 */

export interface DemoScenario {
  key: "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I";
  title: string;
  packRef: string;
  includeLateArrival: boolean;
  /** What the blueprint says should happen, in the viewer's language. */
  expect: string;
  /** Which layer proves it — so the viewer knows whether a model was involved. */
  provedBy: "deterministic" | "model";
  /**
   * How hard the submission is to underwrite — not how much it costs to run.
   *
   * The two are deliberately separate fields because they are not the same
   * question and conflating them would mislead in both directions: the
   * straightforward pack is the *cheapest* thing to demonstrate and the
   * *simplest* risk, but the ambiguous pack is cheap and difficult. Somebody
   * picking a scenario for a fifteen-minute slot needs the cost; somebody
   * picking one to show an underwriter needs the complexity.
   */
  complexity: "Low" | "Medium" | "High";
  /**
   * Safe to run on a free hosted tier in front of an audience.
   *
   * Low or medium complexity, every agent runs, and the run fits inside the
   * budget stated below. The high-complexity scenarios are not excluded
   * because they fail — they are the most convincing thing here — but because
   * three of them back to back is most of a free daily allowance.
   */
  quickDemo: boolean;
  /**
   * What one run asks of the language model.
   *
   * **Measured, not estimated.** `npm run verify:demo-cost` puts each scenario
   * through the real pipeline against an in-process endpoint and fails if
   * these figures have drifted, because a budget nobody re-measures is a
   * number somebody once guessed — and the whole workbench is built on not
   * shipping those.
   */
  cost: {
    modelCalls: number;
    /** Prompt tokens across the whole run, to the nearest hundred. */
    approxPromptTokens: number;
  };
}

/**
 * How far the measured figures may drift before the check fails.
 *
 * Wide enough that editing a prompt by a sentence does not fail CI, narrow
 * enough that adding a document or an agent does.
 */
export const COST_TOLERANCE = 0.25;

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    key: "A",
    title: "Straightforward submission",
    packRef: "SUB-2026-0101",
    includeLateArrival: false,
    expect: "Kestrelmoor Packaging: four sprinklered Midlands sites, nil claims, every figure agreeing across fifteen documents. Complete, low attention, no finding — the accelerated path.",
    provedBy: "model",
    complexity: "Low",
    quickDemo: true,
    cost: { modelCalls: 5, approxPromptTokens: 11300 },
  },
  {
    key: "B",
    title: "Missing information",
    packRef: "SUB-2026-0102",
    includeLateArrival: false,
    expect: "Fellgate Cold Chain: the broker's email says the October survey is attached and it is not. A broker request is drafted; the survey arrives as the reply and re-runs the assessment.",
    provedBy: "deterministic",
    complexity: "Medium",
    quickDemo: true,
    cost: { modelCalls: 5, approxPromptTokens: 11000 },
  },
  {
    key: "C",
    title: "Appetite referral",
    packRef: "SUB-2026-0103",
    includeLateArrival: false,
    expect: "Calderwick Timber: eighteen sites along the Severn and Thames, mostly Flood Zone 3, EPS panel, a £6.2m dust-explosion fire and open high-priority survey actions. High attention, referred to a senior underwriter.",
    provedBy: "model",
    complexity: "High",
    quickDemo: false,
    cost: { modelCalls: 5, approxPromptTokens: 12300 },
  },
  {
    key: "D",
    title: "Data inconsistency",
    packRef: "SUB-2026-0104",
    includeLateArrival: false,
    expect: "Ossington Food Ingredients: rows total £323.7m against £296.4m declared, eleven rows for ten premises, a likely duplicate, a missing address and three different turnovers. Critical finding, human resolution required.",
    provedBy: "deterministic",
    complexity: "High",
    quickDemo: false,
    cost: { modelCalls: 5, approxPromptTokens: 11900 },
  },
  {
    key: "E",
    title: "Low confidence",
    packRef: "SUB-2026-0105",
    includeLateArrival: false,
    expect: "Tavistock Engineering: untitled files, no schedule of values and claims only as prose. The run pauses before it starts and asks whether to email the broker or continue.",
    provedBy: "deterministic",
    complexity: "Medium",
    quickDemo: false,
    cost: { modelCalls: 5, approxPromptTokens: 9300 },
  },
  {
    key: "F",
    title: "London market — follow the lead",
    packRef: "SUB-2026-0106",
    includeLateArrival: false,
    expect: "Harrowgate Retail Logistics: an MRC slip written to 135%. Our suggested line starts at the maximum, is capped by our gross line, then signed down; the missing cyber exclusion makes it subject to amendment, and what we keep after reinsurance is shown.",
    provedBy: "deterministic",
    complexity: "High",
    quickDemo: false,
    cost: { modelCalls: 5, approxPromptTokens: 11900 },
  },
  {
    key: "G",
    title: "London market — inward facultative",
    packRef: "SUB-2026-0107",
    includeLateArrival: false,
    expect: "Severnside Maltings: a ceding insurer's facultative slip. Its 20% retention is checked, the order is under-subscribed so nothing signs down, and the flood-heavy schedule halves our line.",
    provedBy: "deterministic",
    complexity: "High",
    quickDemo: false,
    cost: { modelCalls: 5, approxPromptTokens: 11700 },
  },
  {
    key: "H",
    title: "Marine cargo — clean",
    packRef: "SUB-2026-0108",
    includeLateArrival: false,
    expect: "Harbour Homewares: furniture by sea and road. Every lane is within its conveyance limit, the goods are crated, and both warehouses sit within the stock limit.",
    provedBy: "deterministic",
    complexity: "Medium",
    quickDemo: false,
    cost: { modelCalls: 5, approxPromptTokens: 8900 },
  },
  {
    key: "I",
    title: "Marine cargo — breaks our rules",
    packRef: "SUB-2026-0109",
    includeLateArrival: false,
    expect: "Voltane Distribution: a rail lane through Russia and Belarus fails the territory check and blocks the quote; air and road lanes exceed their conveyance limits, loose phones travel by road, and the Northampton warehouse is over the stock limit.",
    provedBy: "deterministic",
    complexity: "High",
    quickDemo: false,
    cost: { modelCalls: 5, approxPromptTokens: 9100 },
  },
];

export function getScenario(key: string): DemoScenario | undefined {
  return DEMO_SCENARIOS.find((s) => s.key === key.toUpperCase());
}

/** The scenarios safe to run back to back on a free hosted tier. */
export const QUICK_DEMO_SCENARIOS = DEMO_SCENARIOS.filter((s) => s.quickDemo);

/** What a set of scenarios costs, for a sentence somebody can plan a slot from. */
export function demoCost(scenarios: DemoScenario[]): { runs: number; modelCalls: number; approxPromptTokens: number } {
  return {
    runs: scenarios.length,
    modelCalls: scenarios.reduce((t, s) => t + s.cost.modelCalls, 0),
    approxPromptTokens: scenarios.reduce((t, s) => t + s.cost.approxPromptTokens, 0),
  };
}
