// The living case file.
//
// One claim, one stored case, many versions of its dossier. The first version
// is the pack as notified. Each later one is produced when a document arrives:
// the whole pack is read again, the new dossier is compared with the last, and
// the open case is moved onto it without undoing anything a person decided.
//
// Every route goes through here, so the rules about what is saved, when a
// version is cut and what an action writes back live in one place.

import { PackFile } from "@/lib/claim-workbench/nts/intake";
import { OnNtsProgress, runNtsPipeline } from "@/lib/claim-workbench/nts/pipeline";
import { loadNtsConfig } from "@/lib/claim-workbench/nts/sample-pack";
import { applyAction, CaseAction, CaseFile, gateStatuses, GateStatus, openCase, rebaseCase } from "@/lib/claim-workbench/nts/workflow";
import { caseStore, ClaimCase, latest, StoredDocument } from "@/lib/claim-workbench/nts/store";
import { diffDossiers } from "@/lib/claim-workbench/nts/diff";
import { buildUwFeedback, uwFeedbackStore } from "@/lib/claim-workbench/nts/uw-feedback";
import { MarketResult } from "@/lib/claim-workbench/nts/types";
import { SanctionsList } from "@/lib/bordereaux-workbench/screening/uksl";

export class CaseNotFound extends Error {}

function toStored(files: PackFile[], addedBy: StoredDocument["addedBy"], sinceVersion: number, at: string): StoredDocument[] {
  return files.map((f) => ({ fileName: f.fileName, mimeType: f.mimeType, base64: f.buffer.toString("base64"), addedAt: at, addedBy, sinceVersion }));
}

function toPack(docs: StoredDocument[]): PackFile[] {
  return docs.map((d) => ({ fileName: d.fileName, mimeType: d.mimeType, buffer: Buffer.from(d.base64, "base64") }));
}

export async function createCase(opts: {
  files: PackFile[];
  claimRef?: string;
  source: ClaimCase["source"];
  isSynthetic: boolean;
  useModel?: boolean;
  inboxId?: string | null;
  asOf?: string;
  loadRegister?: () => SanctionsList;
  onProgress?: OnNtsProgress;
}): Promise<ClaimCase> {
  const result = await runNtsPipeline({
    files: opts.files,
    claimRef: opts.claimRef,
    useModel: opts.useModel,
    isSamplePack: opts.isSynthetic,
    asOf: opts.asOf,
    loadRegister: opts.loadRegister,
    onProgress: opts.onProgress,
  });
  const now = new Date().toISOString();
  const { dossier, settlement } = result;
  const record: ClaimCase = {
    claimRef: result.claimRef,
    policyNumber: dossier.underwritingFile.policy.policyNumber,
    submissionRef: dossier.underwritingFile.submissionRef,
    source: opts.source,
    isSynthetic: opts.isSynthetic,
    createdAt: now,
    updatedAt: now,
    inboxId: opts.inboxId ?? null,
    documents: toStored(opts.files, opts.source, 1, now),
    versions: [{ version: 1, at: now, trigger: `Notified with ${opts.files.length} document(s).`, dossier, settlement, diff: null }],
    caseFile: openCase(dossier),
  };
  // A case with this reference is replaced: re-running a sample pack starts it again.
  await caseStore.save(record);
  return record;
}

/**
 * A document has arrived on an open claim. The pack is re-read in full —
 * a certificate can change a condition, a corrected estimate can change every
 * figure — and the difference is recorded as a new version.
 */
export async function addDocuments(
  claimRef: string,
  files: PackFile[],
  opts: { addedBy?: StoredDocument["addedBy"]; useModel?: boolean; asOf?: string; loadRegister?: () => SanctionsList; onProgress?: OnNtsProgress } = {}
): Promise<ClaimCase> {
  const record = await caseStore.load(claimRef);
  if (!record) throw new CaseNotFound(`No case ${claimRef}.`);
  if (record.caseFile.closed) throw new Error(`${claimRef} is closed. A document cannot be added to a closed claim.`);
  if (files.length === 0) throw new Error("No documents supplied.");

  const prev = latest(record);
  const version = prev.version + 1;
  const now = new Date().toISOString();
  const incoming = new Set(files.map((f) => f.fileName));
  const replaced = record.documents.filter((d) => incoming.has(d.fileName)).map((d) => d.fileName);
  const documents = [...record.documents.filter((d) => !incoming.has(d.fileName)), ...toStored(files, opts.addedBy ?? "upload", version, now)];

  const result = await runNtsPipeline({
    files: toPack(documents),
    claimRef,
    useModel: opts.useModel,
    isSamplePack: record.isSynthetic,
    asOf: opts.asOf,
    loadRegister: opts.loadRegister,
    onProgress: opts.onProgress,
  });
  const diff = diffDossiers(prev.dossier, result.dossier, prev.version, version);
  if (replaced.length > 0) diff.summary += ` ${replaced.length} existing document(s) were replaced by a newer copy: ${replaced.join(", ")}.`;

  record.documents = documents;
  record.versions.push({ version, at: now, trigger: `${files.length} document(s) received: ${files.map((f) => f.fileName).join(", ")}.`, dossier: result.dossier, settlement: result.settlement, diff });
  record.caseFile = rebaseCase(record.caseFile, result.dossier, version, diff.summary, now);
  record.updatedAt = now;
  await caseStore.save(record);
  return record;
}

export async function actOnCase(claimRef: string, action: CaseAction, opts: { loadRegister?: () => SanctionsList; now?: string } = {}): Promise<ClaimCase> {
  const record = await caseStore.load(claimRef);
  if (!record) throw new CaseNotFound(`No case ${claimRef}.`);
  const config = await loadNtsConfig();
  const dossier = latest(record).dossier;

  // Throws GateRefused, which the caller reports; nothing is saved in that case.
  record.caseFile = applyAction(record.caseFile, dossier, config, action, opts);
  record.updatedAt = opts.now ?? new Date().toISOString();

  if (action.type === "release_uw_feedback" && record.caseFile.uwFeedback) {
    await uwFeedbackStore.save(buildUwFeedback(dossier, action.actor, record.caseFile.uwFeedback.note, record.isSynthetic, record.caseFile.uwFeedback.at));
  }
  await caseStore.save(record);
  return record;
}

/** The bordereau row as it stands now: approved reserve and confirmed payments, not the recommendation. */
export function liveBordereauRow(record: ClaimCase): MarketResult["bordereauRow"] {
  const d = latest(record).dossier;
  const c = record.caseFile;
  const pct = d.market.ourShare?.pct ?? 100;
  const paid = c.payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const reserve = c.reserve.approved ?? (d.quantum.available ? d.quantum.recommendedReserve : null);
  const outstanding = reserve == null ? null : Math.max(0, reserve - paid);
  const status = c.closed ? "Closed" : c.state === "REPUDIATED" ? "Repudiated" : c.reserve.approved != null ? "Open — reserve approved" : "Open — reserve recommended, not yet approved";
  return d.market.bordereauRow.map((cell) => {
    switch (cell.column) {
      case "Outstanding Reserve 100%":
        return { ...cell, value: outstanding };
      case "Paid 100%":
        return { ...cell, value: paid };
      case "Outstanding Reserve Our Share":
        return { ...cell, value: outstanding == null ? null : Math.round((outstanding * pct) / 100) };
      case "Claim Status":
        return { ...cell, value: status };
      default:
        return cell;
    }
  });
}

export interface CaseView {
  claimRef: string;
  source: ClaimCase["source"];
  isSynthetic: boolean;
  createdAt: string;
  updatedAt: string;
  documents: { fileName: string; addedAt: string; addedBy: string; sinceVersion: number }[];
  versions: { version: number; at: string; trigger: string; diff: ClaimCase["versions"][number]["diff"] }[];
  version: number;
  dossier: ClaimCase["versions"][number]["dossier"];
  settlement: ClaimCase["versions"][number]["settlement"];
  caseFile: CaseFile;
  gates: GateStatus[];
  bordereauRow: MarketResult["bordereauRow"];
}

/** What the screen needs: the chosen version in full, the others as headlines, no document bytes. */
export function viewOf(record: ClaimCase, version?: number): CaseView {
  const chosen = record.versions.find((v) => v.version === version) ?? latest(record);
  const current = latest(record);
  return {
    claimRef: record.claimRef,
    source: record.source,
    isSynthetic: record.isSynthetic,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    documents: record.documents.map((d) => ({ fileName: d.fileName, addedAt: d.addedAt, addedBy: d.addedBy, sinceVersion: d.sinceVersion })),
    versions: record.versions.map((v) => ({ version: v.version, at: v.at, trigger: v.trigger, diff: v.diff })),
    version: chosen.version,
    dossier: chosen.dossier,
    settlement: chosen.settlement,
    caseFile: record.caseFile,
    // Gates are always read against the current dossier; an old version is for reading, not for acting on.
    gates: gateStatuses(record.caseFile, current.dossier),
    bordereauRow: liveBordereauRow(record),
  };
}
