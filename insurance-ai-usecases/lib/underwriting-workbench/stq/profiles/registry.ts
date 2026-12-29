// Submission-to-Quote profiles, one per product line.
//
// Kept in its own registry rather than as a field on LineConfig so a line can
// exist in UC4's assessment engine without yet having an STQ profile — which is
// the honest state of four of the six lines today.
//
// Adding a class of business to Submission-to-Quote is: write a JSON config
// under data/underwriting-workbench/stq/, add a profile here with whatever
// domain functions that line needs, and register it. No pipeline code changes.

import { ukRegionOf, UK_CAT_REGIONS } from "@/lib/underwriting-workbench/stq/profiles/uk-geography";
import { ConfigStamp, StqConfig, StqProfile } from "@/lib/underwriting-workbench/stq/types";
import { effectiveConfig } from "@/lib/underwriting-workbench/stq/config-store";
import { promises as fs } from "fs";
import path from "path";

const configCache = new Map<string, StqConfig>();

/** The shipped file, untouched. Admin Studio shows it beside the live one. */
export async function loadShippedConfig(fileName: string): Promise<StqConfig> {
  const cached = configCache.get(fileName);
  if (cached) return cached;
  const raw = await fs.readFile(
    path.join(process.cwd(), "data", "underwriting-workbench", "stq", fileName),
    "utf8"
  );
  const parsed = JSON.parse(raw) as StqConfig;
  configCache.set(fileName, parsed);
  return parsed;
}

/**
 * What a run uses: the latest version an admin saved, else the shipped file.
 * Read per call (the store keeps a ten-second cache) rather than captured at
 * load, so a saved change reaches the next run without a restart.
 */
async function loadStqConfigStamped(fileName: string): Promise<{ config: StqConfig; stamp: ConfigStamp }> {
  const shipped = await loadShippedConfig(fileName);
  const eff = await effectiveConfig(shipped.lineId, shipped);
  return { config: eff.config, stamp: { version: eff.version, source: eff.source } };
}

async function loadStqConfig(fileName: string): Promise<StqConfig> {
  return (await loadStqConfigStamped(fileName)).config;
}

// ---------------------------------------------------------------------------
// Commercial Property
// ---------------------------------------------------------------------------

export const propertyStqProfile: StqProfile = {
  lineId: "property",
  isWired: true,
  loadConfig: () => loadStqConfig("property.json"),
  loadConfigWithStamp: () => loadStqConfigStamped("property.json"),
  regionOf: (address) => ukRegionOf(address),
  catRegions: UK_CAT_REGIONS,
  notes:
    "Fully wired for UK commercial property. Region grouping reads the postcode out of the address and maps its area to a market region — a lookup, not a geocode, and adequate only to group a concentration view. A location's real flood position turns on a few metres of elevation, which a postcode area cannot see. Peril ratings come only from an enrichment file supplied with the pack and are labelled simulated wherever shown.",
};

// ---------------------------------------------------------------------------
// Cyber
// ---------------------------------------------------------------------------

export const cyberStqProfile: StqProfile = {
  lineId: "cyber",
  isWired: true,
  loadConfig: () => loadStqConfig("cyber.json"),
  loadConfigWithStamp: () => loadStqConfigStamped("cyber.json"),
  // No regionOf and no catRegions: a cyber risk has no schedule of locations,
  // so the exposure section reports as unavailable rather than inventing one.
  notes:
    "Wired as a second line to prove the configuration pattern transfers. Cyber has no schedule of values, so exposure analysis reports unavailable by design and the triage weights lean on data quality, coverage and appetite uncertainty instead.",
};

// ---------------------------------------------------------------------------
// Marine Cargo
// ---------------------------------------------------------------------------

export const marineCargoStqProfile: StqProfile = {
  lineId: "marine_cargo",
  isWired: true,
  loadConfig: () => loadStqConfig("marine_cargo.json"),
  loadConfigWithStamp: () => loadStqConfigStamped("marine_cargo.json"),
  // The stock-locations schedule is read like a schedule of values, so
  // warehouses group by UK postcode and flood region exactly as property does.
  regionOf: (address) => ukRegionOf(address),
  catRegions: UK_CAT_REGIONS,
  notes:
    "Wired for UK marine cargo and stock throughput. Transits come from the cargo declaration and are tested against per-conveyance limits and the restricted-territory list; stock locations are read as a schedule, so warehouse accumulation and flood regions use the property geography — a postcode lookup, not a geocode. Hull is not modelled.",
};

// ---------------------------------------------------------------------------
// Declared, not yet wired
// ---------------------------------------------------------------------------

/**
 * Lines whose extension path is visible but whose STQ configuration has not
 * been written. They are listed rather than omitted so the gap is on screen,
 * and requesting one returns this profile, which the pipeline refuses to run.
 */
function stub(lineId: string, label: string): StqProfile {
  return {
    lineId,
    isWired: false,
    loadConfig: async () => {
      throw new Error(
        `No Submission-to-Quote configuration exists for ${label}. Write data/underwriting-workbench/stq/${lineId}.json and register a profile before running this line.`
      );
    },
    loadConfigWithStamp: async () => {
      throw new Error(`No Submission-to-Quote configuration exists for ${label}.`);
    },
    notes: `Stub — declared so the extension path is visible. ${label} has no required-document list, validation tolerances, triage weights or baseline times yet.`,
  };
}

export const STQ_PROFILES: Record<string, StqProfile> = {
  property: propertyStqProfile,
  cyber: cyberStqProfile,
  marine_cargo: marineCargoStqProfile,
  casualty: stub("casualty", "General Casualty"),
  lloyds_syndicate: stub("lloyds_syndicate", "Lloyd's Syndicate"),
  energy: stub("energy", "Energy & Power"),
  specialty: stub("specialty", "Specialty Lines"),
};

export function getStqProfile(lineId: string): StqProfile {
  const profile = STQ_PROFILES[lineId];
  if (!profile) throw new Error(`Unknown product line: ${lineId}`);
  return profile;
}

export const WIRED_STQ_LINES = Object.values(STQ_PROFILES).filter((p) => p.isWired).map((p) => p.lineId);
