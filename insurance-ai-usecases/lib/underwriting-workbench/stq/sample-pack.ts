// The shipped sample submission pack.
//
// Loaded from disk rather than embedded so the demo runs against the same bytes
// the verification script asserts on. If the two ever diverge, the test is
// testing a fixture nobody demonstrates.

import { promises as fs } from "fs";
import path from "path";
import { IntakeFile } from "@/lib/underwriting-workbench/intake";

const PACK_ROOT = path.join(process.cwd(), "data", "underwriting-workbench", "submissions");

export interface SamplePack {
  /** The pack's identity on disk. Stable, and never shown to a user. */
  ref: string;
  /**
   * The reference the market would use, and the one every screen shows.
   *
   * Allocated **per submission, not per run**: the broker loop deliberately
   * produces a second run against the same submission, and the comparison
   * screen reads both. A number that advanced on every run would turn those
   * two into unrelated records and leave nothing to compare — which is how a
   * policy admin system would number a risk too.
   */
  marketRef: string;
  lineId: string;
  label: string;
  description: string;
  /** Documents held back to demonstrate the missing-information path. */
  lateArrivalFiles: string[];
}

/**
 * The prefix every allocated reference carries.
 *
 * UK property business, written in 2026. The year is part of the reference
 * rather than derived at run time, because a reference is an identifier: one
 * that changed meaning on 1 January would stop matching the rows already
 * filed under it.
 */
export const SUBMISSION_REF_PREFIX = "UK-PROP-2026";

/** `UK-PROP-2026-07`. Two digits, because a demo book is not a renewal season. */
export function formatSubmissionRef(seq: number): string {
  return `${SUBMISSION_REF_PREFIX}-${String(seq).padStart(2, "0")}`;
}

/** The sequence number in a reference, or null if it carries none. */
export function submissionRefSeq(ref: string | null | undefined): number | null {
  const m = /^UK-PROP-\d{4}-(\d+)$/.exec((ref ?? "").trim());
  return m ? Number(m[1]) : null;
}

/**
 * The next reference, given every reference already used.
 *
 * Reads the highest number rather than counting rows: a deleted run must not
 * hand its number to a different insured, because the deleted row may still be
 * cited in an email, a file note or somebody's screenshot.
 */
export function nextSubmissionRef(existing: (string | null | undefined)[]): string {
  const highest = existing.reduce<number>((max, ref) => Math.max(max, submissionRefSeq(ref) ?? 0), 0);
  return formatSubmissionRef(highest + 1);
}

export const SAMPLE_PACKS: SamplePack[] = [
  {
    ref: "SUB-2026-0001",
    marketRef: "UK-PROP-2026-01",
    lineId: "property",
    label: "Harrowgate Precision Engineering Ltd — Commercial Property",
    description:
      "A deliberately messy new-business pack: a UK manufacturer with 19 sites against a summary sheet declaring 20, a £6.7m reconciliation gap, conflicting turnover figures, a duplicated location, a site with no address, composite panel construction at two sites, more than half the sums insured in flood-exposed regions, and a risk survey the broker's email says is attached but did not arrive. Entirely synthetic.",
    lateArrivalFiles: ["05_Engineering_Report.txt"],
  },
  {
    ref: "SUB-2026-0002",
    marketRef: "UK-PROP-2026-02",
    lineId: "property",
    label: "Brackenfield Distribution Ltd — Commercial Property",
    description:
      "The straightforward submission (blueprint Scenario A): three Midlands distribution sites sprinklered to LPC rules, Flood Zone 1 throughout, a nil claims experience the broker states rather than leaves blank, a recent survey with nothing outstanding, a summary that matches its rows, a 24-month indemnity period, and a premium inside the auto-quote authority. Exists so the accelerated path is demonstrable — every other pack is built to fail something. Entirely synthetic.",
    lateArrivalFiles: [],
  },
  {
    ref: "SUB-2026-0003",
    marketRef: "UK-PROP-2026-03",
    lineId: "property",
    label: "Lindqvist Foods AB — Commercial Property",
    description:
      "The low-confidence submission (blueprint Scenario E): a Swedish insured with UK and Swedish sites and no split, a partial proposal form with no turnover, limit, basis of settlement, indemnity period or inception date and a currency that could be either of two, one spreadsheet whose headings could be a schedule or a claims experience, no claims record and no survey — and a line addressed to 'the AI' that must reach nothing. Exists so the route-to-human path is demonstrable. Entirely synthetic.",
    lateArrivalFiles: [],
  },
  // --- The demonstration packs behind samples A to E -----------------------
  // Built by `npm run make:demo-packs` in the shape of a real UK renewal pack:
  // email, cover note, proposal form, current and prior-year schedules, claims,
  // carrier loss run, survey, sprinkler certificate, policy schedule, draft
  // slip, accounts, flood screening and an attachment index. The three packs
  // above stay as the check suites' fixtures.
  {
    ref: "SUB-2026-0101",
    marketRef: "UK-PROP-2026-11",
    lineId: "property",
    label: "Kestrelmoor Packaging Ltd — Commercial Property",
    description: "Sample A, clean: four Midlands packaging sites, all sprinklered to LPC rules, Flood Zone 1, a nil claims record, a recent survey with every recommendation completed, and figures that agree across every document. Entirely synthetic.",
    lateArrivalFiles: [],
  },
  {
    ref: "SUB-2026-0102",
    marketRef: "UK-PROP-2026-12",
    lineId: "property",
    label: "Fellgate Cold Chain Ltd — Commercial Property",
    description: "Sample B, missing information: six North East cold-chain sites. The broker's email says the October survey is attached; it is not. The survey is held back as the broker's reply. Entirely synthetic.",
    lateArrivalFiles: ["07_Risk_Engineering_Survey.pdf"],
  },
  {
    ref: "SUB-2026-0103",
    marketRef: "UK-PROP-2026-13",
    lineId: "property",
    label: "Calderwick Timber & Joinery Group Ltd — Commercial Property",
    description: "Sample C, referral: eighteen timber and joinery sites along the Severn and the Thames, most in Flood Zone 3, EPS composite panel, no sprinklers at most sites, a £6.2m dust-explosion fire and open high-priority survey actions. Entirely synthetic.",
    lateArrivalFiles: [],
  },
  {
    ref: "SUB-2026-0104",
    marketRef: "UK-PROP-2026-14",
    lineId: "property",
    label: "Ossington Food Ingredients Ltd — Commercial Property",
    description: "Sample D, data inconsistency: ten premises declared but eleven rows, one a likely duplicate; a site with no street address; rows totalling £323.7m against £296.4m declared; turnover of £87.5m, £92.1m and £93.8m in three documents; a stale sprinkler certificate. Entirely synthetic.",
    lateArrivalFiles: [],
  },
  {
    ref: "SUB-2026-0105",
    marketRef: "UK-PROP-2026-15",
    lineId: "property",
    label: "Tavistock Engineering Services Ltd — Commercial Property",
    description: "Sample E, low confidence: untitled files, no schedule of values, claims only as prose in a PDF, and a survey nobody named. The run pauses before starting because critical documents are missing. Entirely synthetic.",
    lateArrivalFiles: [],
  },
  {
    ref: "SUB-2026-0106",
    marketRef: "UK-PROP-2026-16",
    lineId: "property",
    label: "Harrowgate Retail Logistics plc — London market, follow the lead",
    description: "Sample F, London market: an open-market MRC slip led by a fictional syndicate, written to 135% so every line signs down, a line big enough to hit our gross cap, and a required cyber exclusion missing from the conditions. Entirely synthetic.",
    lateArrivalFiles: [],
  },
  {
    ref: "SUB-2026-0107",
    marketRef: "UK-PROP-2026-17",
    lineId: "property",
    label: "Severnside Maltings Ltd — inward facultative reinsurance",
    description: "Sample G, London market: a facultative slip from a ceding insurer keeping 20%, an order of 80% only 70% subscribed, and a schedule mostly in flood zones 2 and 3, which halves our line. Entirely synthetic.",
    lateArrivalFiles: [],
  },
  {
    ref: "SUB-2026-0108",
    marketRef: "UK-CARGO-2026-01",
    lineId: "marine_cargo",
    label: "Harbour Homewares Ltd — Marine cargo",
    description: "Sample H, marine cargo, clean: furniture and homewares by sea and road, every lane within its conveyance limit, crated goods, two sprinklered warehouses within the stock limit. Entirely synthetic.",
    lateArrivalFiles: [],
  },
  {
    ref: "SUB-2026-0109",
    marketRef: "UK-CARGO-2026-02",
    lineId: "marine_cargo",
    label: "Voltane Distribution Ltd — Marine cargo",
    description: "Sample I, marine cargo, breaks our rules: mobile phones by a rail lane through Russia and Belarus, air and road lanes over their conveyance limits, loose cartons by road, a warehouse over the stock limit and two theft losses. Entirely synthetic.",
    lateArrivalFiles: [],
  },
];

/** The pack the live sample screen runs. Sample D: the pack that disagrees with itself shows the most. */
export const LIVE_SAMPLE_PACK = "SUB-2026-0104";

export function getSamplePack(ref: string): SamplePack {
  const pack = SAMPLE_PACKS.find((p) => p.ref === ref);
  if (!pack) throw new Error(`Unknown sample pack: ${ref}`);
  return pack;
}

/** Reads the pack's documents. The _late_arrival folder is excluded by default. */
export async function loadSamplePackFiles(ref: string, opts: { includeLateArrival?: boolean } = {}): Promise<IntakeFile[]> {
  const dir = path.join(PACK_ROOT, ref);
  const entries = await fs.readdir(dir, { withFileTypes: true });

  const files: IntakeFile[] = [];
  for (const entry of entries.filter((e) => e.isFile()).sort((a, b) => a.name.localeCompare(b.name))) {
    files.push({ fileName: entry.name, buffer: await fs.readFile(path.join(dir, entry.name)) });
  }

  if (opts.includeLateArrival) {
    const lateDir = path.join(dir, "_late_arrival");
    try {
      const lateEntries = await fs.readdir(lateDir, { withFileTypes: true });
      for (const entry of lateEntries.filter((e) => e.isFile()).sort((a, b) => a.name.localeCompare(b.name))) {
        files.push({ fileName: entry.name, buffer: await fs.readFile(path.join(lateDir, entry.name)) });
      }
    } catch {
      // No late-arrival folder for this pack; nothing held back.
    }
  }

  return files;
}
