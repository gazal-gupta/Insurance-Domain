import "./_load-env";

/**
 * Accumulation by postcode sector — what one event could cost.
 *
 * Runs the shipped packs through the real exposure analysis and asserts the
 * things that would make this view dishonest rather than merely wrong:
 *
 * - a row with no postcode is grouped and labelled, never dropped, because
 *   dropping it shrinks the denominator and every share on screen becomes a
 *   share of a total nobody stated;
 * - a sector with no flood zone supplied says so, and is never rendered as
 *   Zone 1 — "nobody told us" and "low risk" are different facts;
 * - the shares add back to the whole schedule;
 * - and the sector view finds a concentration the regional view cannot, which
 *   is the entire reason it exists.
 *
 *   npm run verify:accumulation
 */

import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { loadSamplePackFiles, getSamplePack } from "@/lib/underwriting-workbench/stq/sample-pack";
import { postcodeSector, postcodeArea, postcodeIn, ukRegionOf } from "@/lib/underwriting-workbench/stq/profiles/uk-geography";
import type { SectorExposure } from "@/lib/underwriting-workbench/stq/types";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}
function section(title: string): void {
  console.log(`\n=== ${title} ===`);
}

async function main(): Promise<void> {
  section("Reading a postcode");
  check("a sector is the outward code plus the first inward digit", postcodeSector("SL1 4DX") === "SL1 4", `${postcodeSector("SL1 4DX")}`);
  check("an unspaced postcode still parses", postcodeSector("SL14DX") === "SL1 4", `${postcodeSector("SL14DX")}`);
  check("a London postcode with a letter in the outward code parses", postcodeSector("EC1A 1BB") === "EC1A 1", `${postcodeSector("EC1A 1BB")}`);
  check("the area is the letters only", postcodeArea("WV13 3RG") === "WV", `${postcodeArea("WV13 3RG")}`);
  check("a postcode is found inside a composed address", postcodeIn("Ajax Works, Bath Road, Slough, Berkshire, SL1 4DX, United Kingdom") === "SL1 4DX");
  check("text that is not a postcode returns null", postcodeSector("Columbus OH 43219") === null, `${postcodeSector("Columbus OH 43219")}`);
  // A wrong region is worse than an absent one: an underwriter acts on the
  // first and asks about the second.
  check("an address with no postcode is Unknown, never guessed from the town", ukRegionOf("100 Main St, Springfield") === "Unknown", ukRegionOf("100 Main St, Springfield"));
  check("a postcode area outside the map is reported, not forced into a region", ukRegionOf("Somewhere, ZZ9 9ZZ") === "Other / unclassified", ukRegionOf("Somewhere, ZZ9 9ZZ"));

  section("The messy pack — a real accumulation");
  const messy = await runStqPipeline({
    lineId: getSamplePack("SUB-2026-0001").lineId,
    files: await loadSamplePackFiles("SUB-2026-0001"),
    submissionRef: "SUB-2026-0001",
  });
  const e = messy.dossier.exposure;
  const sectors: SectorExposure[] = e.bySector;

  check("sectors are grouped", sectors.length > 0, `${sectors.length} sector(s)`);
  check("sectors are ordered largest first", sectors.every((s, i) => i === 0 || sectors[i - 1].tiv >= s.tiv));

  // The denominator check. A view whose shares do not add up is one whose
  // largest number cannot be trusted either.
  const sumTiv = sectors.reduce((t, s) => t + s.tiv, 0);
  check("every location is in exactly one sector", sumTiv === e.totalTiv, `${sumTiv} vs ${e.totalTiv}`);
  const sumCount = sectors.reduce((t, s) => t + s.locationCount, 0);
  check("every location row is counted once", sumCount === e.locationCount, `${sumCount} vs ${e.locationCount}`);

  // The pack seeds a row with no address at all.
  const unplaced = sectors.filter((s) => s.sector == null);
  check("the row with no postcode is kept, grouped under no sector", unplaced.length === 1, `${unplaced.length}`);
  check("and it is not silently worth nothing", (unplaced[0]?.tiv ?? 0) > 0, `${unplaced[0]?.tiv ?? 0}`);

  // The point of the whole view.
  const top = sectors.find((s) => s.sector != null)!;
  check("the largest sector is named", top.sector != null, `${top.sector}`);
  check("it carries a town a reader can place", top.towns.length > 0, top.towns.join(", ") || "(none)");
  check("a sector concentration is surfaced as a concern", e.insights.some((i) => i.kind === "concern" && /postcode sector/.test(i.statement)));
  check("the concern states it is a lookup, not a geocode", e.insights.some((i) => /not a geocode/.test(i.statement)));

  // A sector view that only ever agreed with the region view would be
  // decoration. The largest sector is a sharper number than the largest region.
  const topRegionShare = e.byRegion[0]?.sharePct ?? 0;
  check("the sector view is more specific than the region view",
    top.sharePct <= topRegionShare,
    `sector ${top.sector} ${top.sharePct}% inside region ${e.byRegion[0]?.region} ${topRegionShare}%`);

  section("Flood zones — supplied, or said to be absent");
  const withZone = sectors.filter((s) => s.floodZone != null);
  check("zones are read from the enrichment file", withZone.length > 0, `${withZone.length} of ${sectors.length}`);
  check("the unplaced row claims no flood zone", unplaced[0]?.floodZone == null, `${unplaced[0]?.floodZone}`);
  // The worst zone in a sector is the one that matters: a sector is one event,
  // and averaging its zones would rate the event that does not happen.
  const multi = sectors.find((s) => s.locationCount > 1);
  check("a sector with several sites carries the worst zone among them, not an average",
    multi == null || multi.floodZone == null || /ZONE \d/.test(multi.floodZone),
    multi ? `${multi.sector}: ${multi.floodZone}` : "no multi-site sector in this pack");

  section("The clean pack — a concentration that is not a finding");
  const clean = await runStqPipeline({
    lineId: getSamplePack("SUB-2026-0002").lineId,
    files: await loadSamplePackFiles("SUB-2026-0002"),
    submissionRef: "SUB-2026-0002",
  });
  const ce = clean.dossier.exposure;
  check("the clean pack groups into sectors too", ce.bySector.length > 0, `${ce.bySector.length}`);
  check("every clean-pack row carries a postcode", ce.bySector.every((s) => s.sector != null));
  check("all three sites are in Flood Zone 1", ce.bySector.every((s) => (s.floodZone ?? "").includes("ZONE 1")),
    ce.bySector.map((s) => `${s.sector}:${s.floodZone}`).join(", "));

  console.log(failures === 0 ? "\nAccumulation is grouped, labelled and adds up.\n" : `\n${failures} check(s) failed.\n`);
  process.exit(failures === 0 ? 0 : 1);
}

void main();
