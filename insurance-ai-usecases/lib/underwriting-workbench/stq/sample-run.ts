// Building an StqContext from a submission pack on disk, without a model.
//
// Two callers need this — the verification script and the evaluation suite —
// and they must agree. Two copies of "how a pack becomes a context" drift, and
// the drift shows up as an eval that passes while the verify script fails, or
// worse, the reverse.

import fs from "node:fs";
import path from "node:path";
import { ingestSubmission } from "@/lib/underwriting-workbench/intake";
import { isSpreadsheet } from "@/lib/underwriting-workbench/intake/sheet";
import { readDeclaredTotals } from "@/lib/underwriting-workbench/stq/declared-totals";
import { getStqProfile } from "@/lib/underwriting-workbench/stq/profiles/registry";
import { buildDeterministicExtraction } from "@/lib/underwriting-workbench/stq/deterministic-extraction";
import { getLine } from "@/lib/underwriting-workbench/lines/registry";
import { DeclaredTotals, ExternalRiskData, StqContext } from "@/lib/underwriting-workbench/stq/types";
import { ExtractionOutput } from "@/lib/underwriting-workbench/lines/types";

const PACK_ROOT = path.join("data", "underwriting-workbench", "submissions");

export function samplePackDir(packRef: string): string {
  return path.join(PACK_ROOT, packRef);
}

/**
 * `extraction` is injected so a caller can hold model output constant. Omitted,
 * the deterministic extraction is used and the whole thing runs with no model.
 */
export async function buildSampleContext(opts: {
  packRef: string;
  lineId: string;
  extraction?: ExtractionOutput;
  includeLateArrival?: boolean;
}): Promise<StqContext> {
  const dir = samplePackDir(opts.packRef);

  const readDir = (d: string): { fileName: string; buffer: Buffer }[] =>
    fs
      .readdirSync(d)
      .filter((f) => fs.statSync(path.join(d, f)).isFile())
      .sort()
      .map((fileName) => ({ fileName, buffer: fs.readFileSync(path.join(d, fileName)) }));

  const all = readDir(dir);
  if (opts.includeLateArrival) {
    const lateDir = path.join(dir, "_late_arrival");
    if (fs.existsSync(lateDir)) all.push(...readDir(lateDir));
  }

  const enrichment = all.filter((f) => /external.*risk/i.test(f.fileName));
  const documents = all.filter((f) => !/external.*risk/i.test(f.fileName));

  const intake = await ingestSubmission(documents);

  const declaredTotals: DeclaredTotals[] = [];
  for (const f of documents) {
    if (!isSpreadsheet(f.fileName)) continue;
    declaredTotals.push(...(await readDeclaredTotals(f.fileName, f.buffer)));
  }

  let externalRisk: ExternalRiskData | null = null;
  if (enrichment[0]) {
    const parsed = JSON.parse(enrichment[0].buffer.toString("utf8")) as {
      locations: ExternalRiskData["locations"];
    };
    externalRisk = { fileName: enrichment[0].fileName, locations: parsed.locations, simulated: true };
  }

  const profile = getStqProfile(opts.lineId);
  return {
    line: getLine(opts.lineId),
    config: await profile.loadConfig(),
    profile,
    intake,
    declaredTotals,
    externalRisk,
    extraction: opts.extraction ?? buildDeterministicExtraction(intake),
    submissionText: intake.narrativeText,
  };
}
