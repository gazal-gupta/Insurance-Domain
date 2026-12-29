// The shipped sample claim pack.
//
// Loaded from disk so the demonstration runs against the same bytes the
// verification script asserts on.

import { promises as fs } from "fs";
import path from "path";
import { PackFile } from "@/lib/claim-workbench/nts/intake";
import { NtsConfig } from "@/lib/claim-workbench/nts/types";

const CLAIM_ROOT = path.join(process.cwd(), "data", "claim-workbench", "nts", "claims");
const CONFIG_ROOT = path.join(process.cwd(), "data", "claim-workbench", "nts");

export interface SampleClaimPack {
  ref: string;
  policyNumber: string;
  submissionRef: string;
  label: string;
  description: string;
  /** Documents held back to demonstrate the outstanding-evidence path. */
  lateArrivalFiles: string[];
}

export const SAMPLE_CLAIM_PACKS: SampleClaimPack[] = [
  {
    ref: "CLM-2027-0001",
    policyNumber: "POL-2026-0001",
    submissionRef: "SUB-2026-0001",
    label: "ABC Manufacturing Ltd — fire at the Houston facility",
    description:
      "A claim on the risk the Submission-to-Quote sample bound. The fire starts in the Building B switchgear that the engineering survey had recommended be replaced and that underwriting made a condition of cover. The estimate carries a duplicated line and an unallocated one, contents are under-declared against the value at risk, and the fire protection certificate is said to follow under separate cover. Entirely synthetic.",
    lateArrivalFiles: ["05_Fire_Protection_Inspection_Certificate.txt"],
  },
  {
    ref: "CLM-2027-0002",
    policyNumber: "POL-2026-0001",
    submissionRef: "SUB-2026-0001",
    label: "ABC Manufacturing Ltd — storm damage at the New Orleans facility",
    description:
      "A cleaner claim on the same policy, at a different location: hurricane damage to the roof and cladding. The estimate reconciles, the fire protection certificate is in the pack, and the switchgear term does not apply because it concerns another site. It still routes to a person — the loss repeats a 2024 storm claim at the same location. Entirely synthetic.",
    lateArrivalFiles: [],
  },
];

export function getSampleClaimPack(ref: string): SampleClaimPack {
  const pack = SAMPLE_CLAIM_PACKS.find((p) => p.ref === ref);
  if (!pack) throw new Error(`Unknown sample claim pack: ${ref}`);
  return pack;
}

async function readDir(dir: string): Promise<PackFile[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files: PackFile[] = [];
  for (const entry of entries.filter((e) => e.isFile()).sort((a, b) => a.name.localeCompare(b.name))) {
    files.push({ fileName: entry.name, buffer: await fs.readFile(path.join(dir, entry.name)) });
  }
  return files;
}

/** Reads the pack's documents. The _late_arrival folder is excluded by default. */
export async function loadSampleClaimFiles(ref: string, opts: { includeLateArrival?: boolean } = {}): Promise<PackFile[]> {
  const dir = path.join(CLAIM_ROOT, ref);
  const files = await readDir(dir);
  if (opts.includeLateArrival) {
    try {
      files.push(...(await readDir(path.join(dir, "_late_arrival"))));
    } catch {
      // Nothing held back for this pack.
    }
  }
  return files;
}

export async function loadNtsConfig(lineId = "property"): Promise<NtsConfig> {
  const raw = await fs.readFile(path.join(CONFIG_ROOT, `${lineId}.json`), "utf8");
  const { _note, ...config } = JSON.parse(raw) as NtsConfig & { _note?: string };
  void _note;
  return config;
}
