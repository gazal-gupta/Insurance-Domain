// The case store — where a claim lives between visits.
//
// A local file store, one JSON file per record, under .data/ (gitignored).
// The hosted database for this repository is paused, and a claim that vanishes
// on refresh is not a workflow; a folder of files is the smallest thing that
// makes a case durable and inspectable. Every caller goes through this module,
// so moving to Postgres is a change here and nowhere else.
//
// What this is not: it has no locking, no access control and no backup. Two
// people acting on one claim in the same second can overwrite each other. That
// is acceptable for a single-user demonstration and is said here so nobody
// mistakes it for more.

import { promises as fs } from "fs";
import path from "path";
import { ClaimDossier, SettlementPackage } from "@/lib/claim-workbench/nts/types";
import { CaseFile } from "@/lib/claim-workbench/nts/workflow";
import { DossierDiff } from "@/lib/claim-workbench/nts/diff";

const ROOT = process.env.NTS_STORE_DIR ?? path.join(process.cwd(), ".data", "claim-workbench", "nts");

export class StoreUnavailable extends Error {}

export interface StoredDocument {
  fileName: string;
  mimeType?: string;
  base64: string;
  addedAt: string;
  addedBy: "sample" | "upload" | "email";
  /** The dossier version in which this document was first read. */
  sinceVersion: number;
}

export interface CaseVersion {
  version: number;
  at: string;
  /** What caused this version: first notification, or a document arriving. */
  trigger: string;
  dossier: ClaimDossier;
  settlement: SettlementPackage;
  /** Null for the first version. */
  diff: DossierDiff | null;
}

export interface ClaimCase {
  claimRef: string;
  policyNumber: string | null;
  submissionRef: string;
  source: "sample" | "upload" | "email";
  isSynthetic: boolean;
  createdAt: string;
  updatedAt: string;
  inboxId: string | null;
  documents: StoredDocument[];
  versions: CaseVersion[];
  caseFile: CaseFile;
}

/** File names are built from references people can type, so they are reduced to a safe alphabet. */
function safe(id: string): string {
  const cleaned = id.replace(/[^A-Za-z0-9._-]/g, "_");
  if (!cleaned || cleaned.startsWith(".")) throw new Error(`Not a usable record id: "${id}".`);
  return cleaned;
}

async function writeJson(collection: string, id: string, value: unknown): Promise<void> {
  const dir = path.join(ROOT, collection);
  try {
    await fs.mkdir(dir, { recursive: true });
    const file = path.join(dir, `${safe(id)}.json`);
    // Write-then-rename, so a crash mid-write cannot leave half a record.
    const tmp = `${file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(value), "utf8");
    await fs.rename(tmp, file);
  } catch (err) {
    throw new StoreUnavailable(`The case store could not be written (${err instanceof Error ? err.message : String(err)}). On a read-only host nothing is kept between requests.`);
  }
}

async function readJson<T>(collection: string, id: string): Promise<T | null> {
  try {
    return JSON.parse(await fs.readFile(path.join(ROOT, collection, `${safe(id)}.json`), "utf8")) as T;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

async function readAll<T>(collection: string): Promise<T[]> {
  let names: string[];
  try {
    names = await fs.readdir(path.join(ROOT, collection));
  } catch {
    return [];
  }
  const out: T[] = [];
  for (const name of names.filter((n) => n.endsWith(".json"))) {
    try {
      out.push(JSON.parse(await fs.readFile(path.join(ROOT, collection, name), "utf8")) as T);
    } catch {
      // A record that cannot be parsed is skipped rather than failing the list.
    }
  }
  return out;
}

async function remove(collection: string, id: string): Promise<void> {
  try {
    await fs.unlink(path.join(ROOT, collection, `${safe(id)}.json`));
  } catch {
    // already gone
  }
}

export const caseStore = {
  save: (c: ClaimCase) => writeJson("cases", c.claimRef, c),
  load: (claimRef: string) => readJson<ClaimCase>("cases", claimRef),
  list: () => readAll<ClaimCase>("cases"),
  remove: (claimRef: string) => remove("cases", claimRef),
};

export function recordStore<T>(collection: string) {
  return {
    save: (id: string, value: T) => writeJson(collection, id, value),
    load: (id: string) => readJson<T>(collection, id),
    list: () => readAll<T>(collection),
    remove: (id: string) => remove(collection, id),
  };
}

export function latest(c: ClaimCase): CaseVersion {
  return c.versions[c.versions.length - 1];
}
