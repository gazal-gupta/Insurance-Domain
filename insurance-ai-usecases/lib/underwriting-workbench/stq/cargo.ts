/**
 * Marine cargo: what moves, how, where through, and how much sits still.
 *
 * A cargo account is two exposures. In transit, the question is the most that
 * can be lost in one conveyance — a ship, an aircraft, a lorry, a train — and
 * whether any lane passes through a territory this line will not touch. At
 * rest, it is how much stock accumulates at one warehouse. Both are tested
 * against the line's own limits (Admin Studio), row by row, with the row each
 * figure came from.
 *
 * No model is called. A per-conveyance limit breached, or a lane through a
 * sanctioned territory, is a fact in a cell; a model asked to spot one could
 * miss it, and a missed sanctioned route is not a pricing error but a breach.
 */

import type { CargoTransit, ConveyanceMode } from "@/lib/underwriting-workbench/intake/cargo-declaration";
import type { SubmissionIntake } from "@/lib/underwriting-workbench/intake/types";
import type { EvidenceRef, StqConfig } from "./types";

export interface CargoSettings {
  /** Most we accept in any one conveyance, by mode (£). */
  conveyanceLimits: Record<Exclude<ConveyanceMode, "unknown">, number>;
  /** Most we accept in stock at any one location (£). */
  locationLimit: number;
  /** Goods a thief targets — words matched in the commodity cell. */
  theftAttractive: string[];
  /** Packing that leaves goods exposed — words matched in the packing cell. */
  poorPacking: string[];
}

export const MODE_LABEL: Record<ConveyanceMode, string> = {
  sea: "Sea",
  air: "Air",
  road: "Road",
  rail: "Rail",
  post: "Post / courier",
  unknown: "Not stated",
};

export interface AssessedTransit extends CargoTransit {
  limit: number | null;
  overLimit: boolean;
  /** Restricted territories this lane touches: origin, destination or via. */
  restricted: string[];
  theftAttractive: boolean;
  poorPacking: boolean;
}

export interface CargoAnalysis {
  available: boolean;
  unavailableReason: string | null;
  document: string | null;
  transits: AssessedTransit[];
  byMode: { mode: ConveyanceMode; label: string; transits: number; sendings: number; maxConveyance: number | null; limit: number | null }[];
  totals: {
    transits: number;
    annualSendings: number;
    largestConveyance: { value: number; ref: string | null; mode: ConveyanceMode } | null;
    /** Share of annual sendings in theft-attractive goods. */
    theftAttractiveSharePct: number | null;
  };
  breaches: { kind: "conveyance" | "route" | "stock"; text: string; evidence: EvidenceRef }[];
  stock: {
    available: boolean;
    document: string | null;
    locations: number;
    totalStock: number;
    limit: number;
    largest: { ref: string | null; address: string | null; value: number } | null;
    /** Every location, as scheduled. */
    items: { ref: string | null; address: string | null; value: number }[];
    overLimit: { ref: string | null; address: string | null; value: number }[];
  };
  headlines: string[];
  warnings: string[];
}

const money = (n: number) => (n >= 1e6 ? `£${(n / 1e6).toFixed(1)}m` : `£${Math.round(n).toLocaleString("en-GB")}`);
const has = (text: string | null, words: string[]) => {
  const t = (text ?? "").toLowerCase();
  return words.some((w) => w.trim() && new RegExp(`\\b${w.trim().toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(t));
};

export function analyseCargo(intake: SubmissionIntake | null, config: Pick<StqConfig, "cargo" | "compliance">): CargoAnalysis {
  const cfg = config.cargo!;
  const restrictedList = config.compliance.restrictedCountries;
  const decl = intake?.cargoDeclarations?.[0] ?? null;
  const sched = intake?.schedules?.[0] ?? null;

  const stockLocs = (sched?.locations ?? []).map((l) => ({ ref: l.ref, address: l.address, value: l.tiv ?? 0 }));
  const largest = stockLocs.reduce<(typeof stockLocs)[number] | null>((b, l) => (!b || l.value > b.value ? l : b), null);
  const stockOver = stockLocs.filter((l) => l.value > cfg.locationLimit);
  const stock: CargoAnalysis["stock"] = {
    available: !!sched && stockLocs.length > 0,
    document: sched?.fileName ?? null,
    locations: stockLocs.length,
    totalStock: stockLocs.reduce((t, l) => t + l.value, 0),
    limit: cfg.locationLimit,
    largest,
    items: stockLocs,
    overLimit: stockOver,
  };

  if (!decl || decl.transits.length === 0) {
    return {
      available: false,
      unavailableReason: decl ? "The cargo declaration was found, but no transit could be read from it." : "No cargo declaration was supplied, so transits, conveyance limits and routes could not be assessed.",
      document: decl?.fileName ?? null,
      transits: [],
      byMode: [],
      totals: { transits: 0, annualSendings: 0, largestConveyance: null, theftAttractiveSharePct: null },
      breaches: [],
      stock,
      headlines: [],
      warnings: decl?.warnings ?? [],
    };
  }

  const transits: AssessedTransit[] = decl.transits.map((t) => {
    const limit = t.mode === "unknown" ? null : cfg.conveyanceLimits[t.mode] ?? null;
    const places = [t.origin, t.destination, ...t.via].filter(Boolean) as string[];
    const restricted = restrictedList.filter((c) => places.some((p) => p.toLowerCase().includes(c.toLowerCase())));
    return {
      ...t,
      limit,
      overLimit: limit != null && t.maxConveyance != null && t.maxConveyance > limit,
      restricted,
      theftAttractive: has(t.commodity, cfg.theftAttractive),
      poorPacking: has(t.packing, cfg.poorPacking),
    };
  });

  const sendings = transits.reduce((s, t) => s + (t.annualSendings ?? 0), 0);
  const modes = Array.from(new Set(transits.map((t) => t.mode)));
  const byMode = modes
    .map((m) => {
      const ts = transits.filter((t) => t.mode === m);
      const maxes = ts.map((t) => t.maxConveyance).filter((x): x is number => x != null);
      return {
        mode: m,
        label: MODE_LABEL[m],
        transits: ts.length,
        sendings: ts.reduce((s, t) => s + (t.annualSendings ?? 0), 0),
        maxConveyance: maxes.length ? Math.max(...maxes) : null,
        limit: m === "unknown" ? null : cfg.conveyanceLimits[m] ?? null,
      };
    })
    .sort((a, b) => b.sendings - a.sendings);
  const biggest = transits.reduce<AssessedTransit | null>((b, t) => (t.maxConveyance != null && (!b || t.maxConveyance > (b.maxConveyance ?? 0)) ? t : b), null);
  const theftSendings = transits.filter((t) => t.theftAttractive).reduce((s, t) => s + (t.annualSendings ?? 0), 0);

  const ev = (t: AssessedTransit, value: string): EvidenceRef => ({ document: decl.fileName, locator: t.locator, value });
  const breaches: CargoAnalysis["breaches"] = [];
  for (const t of transits) {
    const lane = `${t.ref ?? "Transit"} ${t.origin ?? "?"} → ${t.destination ?? "?"}`;
    if (t.overLimit)
      breaches.push({ kind: "conveyance", text: `${lane}: up to ${money(t.maxConveyance!)} in one ${MODE_LABEL[t.mode].toLowerCase()} conveyance, over our ${money(t.limit!)} limit.`, evidence: ev(t, `${money(t.maxConveyance!)} any one conveyance`) });
    if (t.restricted.length > 0)
      breaches.push({ kind: "route", text: `${lane} passes through ${t.restricted.join(", ")}, a territory this line does not write.`, evidence: ev(t, [t.origin, ...t.via, t.destination].filter(Boolean).join(" → ")) });
  }
  for (const l of stockOver)
    breaches.push({ kind: "stock", text: `${l.ref ?? "A location"}${l.address ? ` (${l.address})` : ""} holds up to ${money(l.value)} of stock, over our ${money(cfg.locationLimit)} limit at one location.`, evidence: { document: sched!.fileName, locator: `location ${l.ref ?? "(no ref)"}`, value: money(l.value) } });

  const headlines: string[] = [];
  headlines.push(`${transits.length} transit lane(s), ${money(sendings)} of annual sendings, mostly by ${byMode[0]?.label.toLowerCase() ?? "unstated conveyance"}.`);
  const conv = breaches.filter((b) => b.kind === "conveyance").length;
  const route = breaches.filter((b) => b.kind === "route").length;
  if (conv > 0) headlines.push(`${conv} lane(s) put more in one conveyance than our limit allows.`);
  if (route > 0) headlines.push(`${route} lane(s) pass through a restricted territory: this blocks the quote through compliance.`);
  if (stockOver.length > 0) headlines.push(`${stockOver.length} location(s) hold more stock than our limit at one location.`);
  const share = sendings > 0 ? Math.round((theftSendings / sendings) * 1000) / 10 : null;
  if (share != null && share > 0) headlines.push(`${share}% of sendings are goods a thief targets.`);
  if (transits.some((t) => t.poorPacking)) headlines.push(`${transits.filter((t) => t.poorPacking).length} lane(s) use packing that leaves goods exposed.`);
  if (conv === 0 && route === 0 && stockOver.length === 0) headlines.push("Every conveyance, route and location is within our limits.");

  return {
    available: true,
    unavailableReason: null,
    document: decl.fileName,
    transits,
    byMode,
    totals: {
      transits: transits.length,
      annualSendings: sendings,
      largestConveyance: biggest ? { value: biggest.maxConveyance!, ref: biggest.ref, mode: biggest.mode } : null,
      theftAttractiveSharePct: share,
    },
    breaches,
    stock,
    headlines,
    warnings: decl.warnings,
  };
}

/** Every reason the cargo settings cannot be saved. Empty means they can. */
export function validateCargoSettings(c: CargoSettings): string[] {
  const errs: string[] = [];
  const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
  for (const m of ["sea", "air", "road", "rail", "post"] as const) {
    const v = c.conveyanceLimits?.[m];
    if (!isNum(v) || v <= 0) errs.push(`Cargo: the ${MODE_LABEL[m].toLowerCase()} conveyance limit must be above zero.`);
  }
  if (!isNum(c.locationLimit) || c.locationLimit <= 0) errs.push("Cargo: the limit at any one location must be above zero.");
  if (!Array.isArray(c.theftAttractive) || c.theftAttractive.some((w) => typeof w !== "string" || !w.trim())) errs.push("Cargo: theft-attractive goods must be a list of words.");
  if (!Array.isArray(c.poorPacking) || c.poorPacking.some((w) => typeof w !== "string" || !w.trim())) errs.push("Cargo: exposed packing must be a list of words.");
  return errs;
}
