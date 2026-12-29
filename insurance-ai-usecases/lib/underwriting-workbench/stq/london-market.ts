/**
 * Following a lead in the London market: read the slip, check the leader's
 * terms against ours, test the price against our own technical price,
 * propose our written line, show it signed down if the order is
 * over-subscribed, and show what we keep after our outward reinsurance.
 *
 * Every step is arithmetic over the parsed slip, the dossier and a line's
 * `londonMarket` settings (edited in Admin Studio, versioned, stamped on the
 * run like every other threshold). No model is
 * called: a line is money committed on behalf of capital providers, and the
 * reasons for its size must be the same every time the slip is read. The
 * output is a **suggestion** — the underwriter writes the line and stamps the
 * slip, and the screen says so.
 *
 * Convention, stated on every output: written lines are percentages of the
 * order hereon, so our share of the whole risk is order % × our line %.
 */
import type { MrcSlip, WrittenLine } from "@/lib/underwriting-workbench/intake/mrc-slip";
import type { LondonMarketSettings, RiskDossier } from "./types";
import { applyTreaty, type TreatyResult, type TreatySettings } from "./treaty";

export type LondonMarketConfig = LondonMarketSettings;

export type CheckStatus = "pass" | "fail" | "unknown";

export interface TermCheck {
  check: string;
  status: CheckStatus;
  detail: string;
  /** The slip line it was read from, when there is one. */
  source: string | null;
}

export interface LineStep {
  rule: string;
  effect: string;
  linePct: number;
}

export interface LondonMarketAnalysis {
  placement: MrcSlip["placement"];
  slipDocument: string;
  umr: string | null;
  insured: string | null;
  reinsured: string | null;
  leader: string | null;
  currency: string;
  sumInsured: number | null;
  premium100: number | null;
  ratePerMille: number | null;
  panel: {
    lines: WrittenLine[];
    leaderLinePct: number | null;
    totalWrittenPct: number;
    orderPct: number;
    /** Written lines as a % of the order: above 100 means signing down. */
    subscriptionPct: number;
    /** Multiplier from written to signed lines; 1 when not over-subscribed. */
    signingFactor: number;
    ourMarketOnSlip: boolean;
  };
  terms: TermCheck[];
  adequacy: {
    technical100: number | null;
    ratio: number | null;
    status: "adequate" | "marginal" | "inadequate" | "unknown";
    detail: string;
  };
  line: {
    steps: LineStep[];
    writtenPct: number;
    signedPct: number;
    /** Our share of the whole risk: order % × signed line %. */
    shareOfRiskPct: number;
    sumInsured: number | null;
    grossPremium: number | null;
    netPremium: number | null;
    recommendation: "write" | "write_reduced" | "decline_to_follow" | "refer";
  };
  retention: {
    gross: number | null;
    quotaShareCeded: number | null;
    netAfterQuotaShare: number | null;
    xolRecovery: number | null;
    retained: number | null;
    aboveXol: number | null;
    detail: string;
  };
  /** Which reinsurance the figures below are net of, and why that one. */
  programme: {
    source: "treaty" | "illustrative";
    name: string;
    settings: TreatySettings;
    /** Why this programme applies, or why the treaty does not. */
    note: string;
  };
  /** Our line priced at each configured size, plus the suggested one. */
  lineOptions: LineOption[];
  /** Common losses to the whole risk, carried down to what we keep. */
  scenarios: LossScenario[];
  headlines: string[];
  convention: string;
}

export interface LineOption {
  writtenPct: number;
  signedPct: number;
  shareOfRiskPct: number;
  sumInsured: number | null;
  grossPremium: number | null;
  netPremium: number | null;
  /** Our technical price for the same share; null when no price was produced. */
  technicalPremium: number | null;
  /** Slip premium less our technical price, for this share. Negative = under-priced. */
  margin: number | null;
  /** What we keep on a total loss of this line, after the programme. */
  keepOnTotalLoss: number | null;
  isSuggested: boolean;
  /** Plain reasons this size breaks one of our limits, if it does. */
  breaches: string[];
}

export interface LossScenario {
  key: "total_loss" | "largest_site" | "flood_event" | "largest_claim";
  label: string;
  /** How the loss was built, with the figures in it. */
  basis: string;
  /** The loss to the whole risk (100%). */
  loss100: number;
  ourGross: number;
  treaty: TreatyResult;
  /** We keep ÷ our net premium: how many years of our premium the loss takes back. */
  paybackYears: number | null;
}

const money = (n: number, ccy = "GBP") => `${ccy} ${n >= 1e6 ? `${(n / 1e6).toFixed(1)}m` : Math.round(n).toLocaleString("en-GB")}`;
const round = (n: number, step = 0.5) => Math.floor(n / step) * step;

export function analyseFollowLine(slip: MrcSlip, d: RiskDossier, cfg: LondonMarketConfig): LondonMarketAnalysis {
  const ccy = slip.currency ?? "GBP";
  const order = slip.orderPct ?? 100;
  const totalWritten = slip.lines.reduce((t, l) => t + l.pct, 0);
  // Written lines as a percentage of the order (not of the whole risk).
  const subscription = totalWritten;
  // Lines are % of the order; over 100% of the order, every line is signed down pro rata.
  const signingFactor = totalWritten > 100 ? 100 / totalWritten : 1;
  const leaderLine = slip.lines.find((l) => l.isLead)?.pct ?? null;

  // --- The leader's terms against ours -------------------------------------
  const terms: TermCheck[] = [];
  for (const c of cfg.requiredClauses) {
    // Matched by reference, as a whole word: "LMA3100" must not be found inside "LMA31001".
    const re = new RegExp(`\\b${c.code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    const line = slip.conditions.find((x) => re.test(x)) ?? null;
    terms.push({
      check: `${c.name} (${c.code})`,
      status: line ? "pass" : slip.conditions.length === 0 ? "unknown" : "fail",
      detail: line ? "On the slip." : slip.conditions.length === 0 ? "No conditions could be read from the slip, so this cannot be checked." : "Not on the slip. We would need it added as a condition of our line.",
      source: line,
    });
  }
  terms.push(
    slip.brokeragePct == null
      ? { check: "Brokerage", status: "unknown", detail: "Not stated on the slip.", source: null }
      : { check: `Brokerage within ${cfg.maxBrokeragePct}%`, status: slip.brokeragePct <= cfg.maxBrokeragePct ? "pass" : "fail", detail: `${slip.brokeragePct}% on the slip.`, source: slip.sources.brokerage ?? null }
  );
  terms.push(
    slip.deductible == null
      ? { check: "Deductible", status: "unknown", detail: "Not stated on the slip.", source: null }
      : { check: `Deductible at least ${money(cfg.minDeductible, ccy)}`, status: slip.deductible >= cfg.minDeductible ? "pass" : "fail", detail: `${money(slip.deductible, ccy)} each and every loss.`, source: slip.sources.deductible ?? null }
  );
  if (slip.placement === "facultative") {
    const r = slip.reinsuredRetentionPct;
    terms.push(
      r == null
        ? { check: "Cedant's retention", status: "unknown", detail: "The reinsured's own retention is not stated, so we cannot tell how much of the risk it keeps.", source: null }
        : { check: `Cedant keeps at least ${cfg.facultative.minCedantRetentionPct}%`, status: r >= cfg.facultative.minCedantRetentionPct ? "pass" : "fail", detail: `${slip.reinsured ?? "The reinsured"} retains ${r}% for its own account.`, source: slip.sources.retention ?? null }
    );
  }

  // --- Price: the leader's premium against our technical price ------------
  const technical = d.executiveSummary.indicativePremium?.expected ?? null;
  const ratio = technical && slip.premium100 ? Math.round((slip.premium100 / technical) * 100) / 100 : null;
  const adequacy: LondonMarketAnalysis["adequacy"] =
    ratio == null
      ? { technical100: technical, ratio: null, status: "unknown", detail: technical == null ? "Our technical price was not produced on this run (pricing needs the language model), so adequacy cannot be tested." : "The slip states no premium." }
      : ratio >= cfg.fullLineRateAdequacy
        ? { technical100: technical, ratio, status: "adequate", detail: `The slip premium is ${Math.round(ratio * 100)}% of our technical price.` }
        : ratio >= cfg.minRateAdequacy
          ? { technical100: technical, ratio, status: "marginal", detail: `The slip premium is ${Math.round(ratio * 100)}% of our technical price — below what we need for a full line.` }
          : { technical100: technical, ratio, status: "inadequate", detail: `The slip premium is ${Math.round(ratio * 100)}% of our technical price — below our floor of ${Math.round(cfg.minRateAdequacy * 100)}%.` };

  // --- Our line, step by step ----------------------------------------------
  const steps: LineStep[] = [];
  let line = cfg.maxLinePct;
  steps.push({ rule: "Maximum line for this class", effect: `Start at ${cfg.maxLinePct}%`, linePct: line });
  const shareBase = (slip.sumInsured ?? 0) * (order / 100);
  if (shareBase > 0 && (line / 100) * shareBase > cfg.maxGrossLineAmount) {
    line = round((cfg.maxGrossLineAmount / shareBase) * 100);
    steps.push({ rule: `Maximum gross line ${money(cfg.maxGrossLineAmount, ccy)}`, effect: `Capped so our share of the sum insured stays within it`, linePct: line });
  }
  const flood = d.cope.available ? d.cope.account.exposureSummary.floodExposedPct : null;
  if (flood != null && flood >= cfg.floodExposedSharePct) {
    line = round(line / 2);
    steps.push({ rule: `Flood-exposed share ${Math.round(flood)}% (limit ${cfg.floodExposedSharePct}%)`, effect: "Halved for flood accumulation", linePct: line });
  }
  if (adequacy.status === "marginal") {
    line = round(line / 2);
    steps.push({ rule: "Price marginal against our technical price", effect: "Halved", linePct: line });
  }
  if (adequacy.status === "inadequate") {
    line = 0;
    steps.push({ rule: "Price below our adequacy floor", effect: "No line: decline to follow at these terms", linePct: 0 });
  }
  const failedTerms = terms.filter((t) => t.status === "fail");
  if (failedTerms.length > 0 && line > 0) steps.push({ rule: `${failedTerms.length} term(s) do not meet ours`, effect: "Line offered only subject to those terms being amended", linePct: line });
  const signed = Math.round(line * signingFactor * 100) / 100;
  if (signingFactor < 1 && line > 0) steps.push({ rule: `Order over-subscribed at ${Math.round(subscription)}%`, effect: `Signed down by ${Math.round((1 - signingFactor) * 100)}%`, linePct: signed });

  const shareOfRisk = (order / 100) * signed;
  const ourSi = slip.sumInsured != null ? (slip.sumInsured * shareOfRisk) / 100 : null;
  const gross = slip.premium100 != null ? (slip.premium100 * shareOfRisk) / 100 : null;
  const net = gross != null && slip.brokeragePct != null ? gross * (1 - slip.brokeragePct / 100) : null;
  const recommendation: LondonMarketAnalysis["line"]["recommendation"] =
    line === 0 ? "decline_to_follow" : adequacy.status === "unknown" || failedTerms.length > 0 ? "refer" : line < cfg.maxLinePct ? "write_reduced" : "write";

  // --- What we keep after our outward reinsurance -------------------------
  const programme = programmeFor(slip.placement, cfg);
  const keep = (gross: number) => applyTreaty([gross], programme.settings);
  let retention: LondonMarketAnalysis["retention"];
  if (ourSi == null || ourSi === 0) {
    retention = { gross: ourSi, quotaShareCeded: null, netAfterQuotaShare: null, xolRecovery: null, retained: null, aboveXol: null, detail: ourSi === 0 ? "No line, so nothing retained." : "The slip states no sum insured." };
  } else {
    const t = keep(ourSi);
    retention = {
      gross: ourSi,
      quotaShareCeded: t.quotaShareCeded,
      netAfterQuotaShare: t.netAfterQuotaShare,
      xolRecovery: t.recovered,
      retained: t.retained,
      aboveXol: t.uncovered,
      detail: `${programme.name}, on a total loss of our line.${t.uncovered > 0 ? ` ${money(t.uncovered, ccy)} sits above the top layer and stays with us.` : ""}`,
    };
  }

  // --- Our line priced at each size ---------------------------------------
  const sizes = Array.from(new Set([...(cfg.lineOptionsPct ?? []), ...(line > 0 ? [line] : [])])).filter((x) => x > 0).sort((a, b) => a - b);
  const technical100 = d.executiveSummary.indicativePremium?.expected ?? null;
  const lineOptions: LineOption[] = sizes.map((w) => {
    const sgn = Math.round(w * signingFactor * 100) / 100;
    const share = (order / 100) * sgn;
    const si = slip.sumInsured != null ? (slip.sumInsured * share) / 100 : null;
    const g = slip.premium100 != null ? (slip.premium100 * share) / 100 : null;
    const n = g != null && slip.brokeragePct != null ? g * (1 - slip.brokeragePct / 100) : null;
    const tech = technical100 != null ? (technical100 * share) / 100 : null;
    const breaches: string[] = [];
    if (w > cfg.maxLinePct) breaches.push(`Above our maximum line of ${cfg.maxLinePct}%.`);
    if (si != null && si > cfg.maxGrossLineAmount) breaches.push(`Over our maximum gross line of ${money(cfg.maxGrossLineAmount, ccy)}.`);
    return {
      writtenPct: w,
      signedPct: sgn,
      shareOfRiskPct: Math.round(share * 100) / 100,
      sumInsured: si,
      grossPremium: g,
      netPremium: n,
      technicalPremium: tech,
      margin: g != null && tech != null ? g - tech : null,
      keepOnTotalLoss: si != null && si > 0 ? keep(si).retained : null,
      isSuggested: w === line,
      breaches,
    };
  });

  // --- Common losses, carried down to what we keep ------------------------
  const scenarios: LossScenario[] = [];
  const shareFrac = shareOfRisk / 100;
  const addScenario = (key: LossScenario["key"], label: string, basis: string, loss100: number) => {
    if (!(loss100 > 0) || shareFrac <= 0) return;
    const ourGross = loss100 * shareFrac;
    const t = keep(ourGross);
    scenarios.push({ key, label, basis, loss100, ourGross, treaty: t, paybackYears: net && net > 0 ? Math.round((t.retained / net) * 10) / 10 : null });
  };
  if (slip.sumInsured) addScenario("total_loss", "Total loss", `The whole ${money(slip.sumInsured, ccy)} sum insured on the slip.`, slip.sumInsured);
  const locs = d.cope.available ? d.cope.locations : [];
  const biggest = locs.reduce<(typeof locs)[number] | null>((b, l) => (!b || l.exposure.tiv > b.exposure.tiv ? l : b), null);
  if (biggest) addScenario("largest_site", "Largest single site", `${biggest.ref ?? biggest.address ?? "The largest site"} destroyed: ${money(biggest.exposure.tiv, ccy)} from the schedule of values.`, biggest.exposure.tiv);
  const floodSites = locs.filter((l) => /\b[23]\b/.test(l.exposure.floodZone ?? ""));
  const dmg = cfg.floodEventDamagePct ?? 25;
  if (floodSites.length > 0) {
    const tivFlood = floodSites.reduce((t, l) => t + l.exposure.tiv, 0);
    addScenario("flood_event", "Flood event", `${dmg}% damage at the ${floodSites.length} site(s) in flood zone 2 or 3 (${money(tivFlood, ccy)} sum insured), one event.`, (tivFlood * dmg) / 100);
  }
  const largest = d.loss.available ? d.loss.largestLoss : null;
  if (largest && largest.amount > 0) addScenario("largest_claim", "Repeat of the largest past claim", `${largest.claimRef ?? "The largest claim"}${largest.description ? ` (${largest.description})` : ""}: ${money(largest.amount, ccy)} incurred, from the loss run.`, largest.amount);

  const headlines: string[] = [];
  headlines.push(
    line === 0
      ? "Suggested: decline to follow at the leader's terms."
      : `Suggested written line ${line}%${signed !== line ? `, signed ${signed}%` : ""} — ${ourSi != null ? money(ourSi, ccy) : "an unstated amount"} of sum insured${gross != null ? ` for ${money(gross, ccy)} gross premium` : ""}.`
  );
  if (signingFactor < 1) headlines.push(`Written lines total ${Math.round(subscription)}% of the order; every line signs down to ${Math.round(signingFactor * 1000) / 10}% of what was written.`);
  else if (totalWritten < 100) headlines.push(`Written lines total ${Math.round(totalWritten)}% of the ${order}% order: ${Math.round(100 - totalWritten)}% of it is still to be placed, so our line would not sign down.`);
  if (adequacy.status !== "adequate") headlines.push(adequacy.detail);
  for (const t of failedTerms) headlines.push(`${t.check}: ${t.detail}`);
  if (retention.aboveXol) headlines.push(`Our line exceeds the reinsurance programme by ${money(retention.aboveXol, ccy)}.`);
  if (programme.source === "illustrative" && cfg.treaty) headlines.push(programme.note);

  return {
    placement: slip.placement,
    slipDocument: slip.fileName,
    umr: slip.umr,
    insured: slip.insured,
    reinsured: slip.reinsured,
    leader: slip.leader,
    currency: ccy,
    sumInsured: slip.sumInsured,
    premium100: slip.premium100,
    ratePerMille: slip.sumInsured && slip.premium100 ? Math.round((slip.premium100 / slip.sumInsured) * 1000 * 1000) / 1000 : null,
    panel: { lines: slip.lines, leaderLinePct: leaderLine, totalWrittenPct: totalWritten, orderPct: order, subscriptionPct: subscription, signingFactor, ourMarketOnSlip: slip.lines.some((l) => l.market.includes(cfg.ourMarket.split(" (")[0])) },
    terms,
    adequacy,
    line: { steps, writtenPct: line, signedPct: signed, shareOfRiskPct: Math.round(shareOfRisk * 100) / 100, sumInsured: ourSi, grossPremium: gross, netPremium: net, recommendation },
    retention,
    programme,
    lineOptions,
    scenarios,
    headlines,
    convention: `Written lines are percentages of the order hereon (${order}%). Our share of the whole risk is the order multiplied by our signed line. A suggestion only: the underwriter writes and stamps the line.`,
  };
}

/**
 * The treaty when it covers this placement; otherwise the illustrative
 * programme, labelled as such. A treaty that excludes inward reinsurance must
 * never appear to protect a facultative line.
 */
export function programmeFor(placement: MrcSlip["placement"], cfg: LondonMarketConfig): LondonMarketAnalysis["programme"] {
  const t = cfg.treaty;
  if (t && placement !== "unknown" && t.appliesTo.includes(placement)) {
    return { source: "treaty", name: t.name, settings: t, note: `${t.name} covers ${placement === "facultative" ? "inward facultative" : "open-market"} business.` };
  }
  const ri = cfg.reinsurance;
  const settings: TreatySettings = {
    name: "Illustrative programme",
    appliesTo: ["open_market", "facultative"],
    quotaSharePct: ri.quotaSharePct,
    // One layer and no event limit: the simple view does not model one.
    layers: [{ name: "Excess of loss", attachment: ri.xolRetention, limit: ri.xolLimit, eventLimit: ri.xolLimit, reinstatements: 0 }],
  };
  const why = t
    ? `${t.name} does not cover ${placement === "facultative" ? "inward reinsurance" : "this placement"}, so this line is shown against the illustrative programme (quota share and one excess-of-loss layer, no event limit modelled).`
    : "No treaty is set for this line, so the illustrative programme is used (quota share and one excess-of-loss layer, no event limit modelled).";
  return { source: "illustrative", name: `${ri.quotaSharePct}% quota share, then ${money(ri.xolLimit)} xs ${money(ri.xolRetention)}`, settings, note: why };
}
