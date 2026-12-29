/**
 * Our outward reinsurance treaty, applied to a loss on our line.
 *
 * A quota share first, then per-risk excess-of-loss layers on what is left.
 * Each layer pays up to its limit for each risk, and no more than its event
 * limit for everything one event touches; a layer whose event limit runs out
 * leaves the rest with us, and the result says how much. Reinstatements are
 * stated, not costed: the premium to reinstate a layer is a term of the
 * treaty this workbench does not price.
 *
 * Arithmetic only, no model: what we keep after a loss is the figure capital
 * is held against, and it must be the same every time it is worked out.
 */

export interface TreatyLayer {
  /** "Layer 1". */
  name: string;
  /** The layer starts paying above this, per risk (after the quota share). */
  attachment: number;
  /** The most the layer pays for one risk. */
  limit: number;
  /** The most the layer pays for all risks hit by one event. */
  eventLimit: number;
  /** How many times the layer can be reinstated in the treaty year. */
  reinstatements: number;
}

export interface TreatySettings {
  /** A name for the screen, e.g. "2027 Property per risk excess of loss". Fictional. */
  name: string;
  /** Which placements the treaty covers. Inward reinsurance is commonly excluded. */
  appliesTo: ("open_market" | "facultative")[];
  quotaSharePct: number;
  /** In order, lowest first; each attaches where the one below exhausts. */
  layers: TreatyLayer[];
}

export interface LayerRecovery {
  name: string;
  attachment: number;
  limit: number;
  eventLimit: number;
  reinstatements: number;
  /** What the layer would pay, risk by risk, before the event limit. */
  perRiskTotal: number;
  /** What it pays, after the event limit. */
  paid: number;
  /** Left of the event limit for any other risk in the same event. */
  eventLimitRemaining: number;
  /** True when the event limit, not the per-risk limit, stopped the payment. */
  eventLimitBinding: boolean;
}

export interface TreatyResult {
  /** Our loss before any reinsurance. */
  gross: number;
  quotaShareCeded: number;
  netAfterQuotaShare: number;
  layers: LayerRecovery[];
  recovered: number;
  /** Retention plus anything above the top layer or beyond an event limit. */
  retained: number;
  /** Of what we keep, the part above the top layer or cut off by an event limit. */
  uncovered: number;
}

/**
 * Apply the treaty to one event. `riskLosses` is our gross loss on each risk
 * the event touched — one entry for a single account, several when one event
 * reaches several risks we hold.
 */
export function applyTreaty(riskLosses: number[], t: TreatySettings): TreatyResult {
  const qs = t.quotaSharePct / 100;
  const gross = riskLosses.reduce((a, b) => a + b, 0);
  const netPerRisk = riskLosses.map((l) => l * (1 - qs));
  const net = netPerRisk.reduce((a, b) => a + b, 0);
  const layers: LayerRecovery[] = t.layers.map((L) => {
    const perRiskTotal = netPerRisk.reduce((sum, l) => sum + Math.min(Math.max(l - L.attachment, 0), L.limit), 0);
    const paid = Math.min(perRiskTotal, L.eventLimit);
    return {
      name: L.name,
      attachment: L.attachment,
      limit: L.limit,
      eventLimit: L.eventLimit,
      reinstatements: L.reinstatements,
      perRiskTotal,
      paid,
      eventLimitRemaining: Math.max(L.eventLimit - paid, 0),
      eventLimitBinding: perRiskTotal > L.eventLimit,
    };
  });
  const recovered = layers.reduce((a, l) => a + l.paid, 0);
  const firstAttachment = t.layers[0]?.attachment ?? Infinity;
  const retentionPart = netPerRisk.reduce((a, l) => a + Math.min(l, firstAttachment), 0);
  const retained = net - recovered;
  return {
    gross,
    quotaShareCeded: gross * qs,
    netAfterQuotaShare: net,
    layers,
    recovered,
    retained,
    uncovered: Math.max(retained - retentionPart, 0),
  };
}

/** Every reason a treaty cannot be saved. Empty means it can. */
export function validateTreaty(t: TreatySettings): string[] {
  const errs: string[] = [];
  const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
  if (typeof t.name !== "string" || !t.name.trim()) errs.push("Treaty: give it a name.");
  if (!Array.isArray(t.appliesTo) || t.appliesTo.length === 0 || t.appliesTo.some((p) => p !== "open_market" && p !== "facultative"))
    errs.push("Treaty: say which placements it covers (open market, facultative or both).");
  if (!isNum(t.quotaSharePct) || t.quotaSharePct < 0 || t.quotaSharePct >= 100) errs.push("Treaty: the quota share ceded must be from 0% to below 100%.");
  if (!Array.isArray(t.layers) || t.layers.length === 0) errs.push("Treaty: at least one layer is needed.");
  else
    t.layers.forEach((L, i) => {
      const n = `Treaty layer ${i + 1}`;
      if (!isNum(L.attachment) || L.attachment < 0) errs.push(`${n}: the attachment must be zero or more.`);
      if (!isNum(L.limit) || L.limit <= 0) errs.push(`${n}: the limit must be above zero.`);
      if (!isNum(L.eventLimit) || L.eventLimit < (isNum(L.limit) ? L.limit : 0)) errs.push(`${n}: the event limit must be at least the per-risk limit.`);
      if (!isNum(L.reinstatements) || L.reinstatements < 0 || !Number.isInteger(L.reinstatements)) errs.push(`${n}: reinstatements must be a whole number, zero or more.`);
      const below = t.layers[i - 1];
      if (below && isNum(below.attachment) && isNum(below.limit) && L.attachment !== below.attachment + below.limit)
        errs.push(`${n}: must attach where the layer below exhausts (${below.attachment + below.limit}), so there is no gap or overlap.`);
    });
  return errs;
}
