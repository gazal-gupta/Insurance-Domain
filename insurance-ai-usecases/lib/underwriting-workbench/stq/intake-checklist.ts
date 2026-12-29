// The intake checklist — has the broker sent everything this line requires?
//
// Runs the moment documents are classified, before validation, exposure, loss
// or any model call. Complete means the submission may continue to the
// underwriter; incomplete means the broker is told exactly what is still
// outstanding, in words.
//
// No model is called, and no model decides whether to send. The list of
// required documents is the line's own JSON config, the documents present are
// whatever intake classified, and the difference between them is the request.
// "Missing" is decided by findMissingDocuments(), the same function the deep
// validation step uses, so the two can never disagree.

import { composeBrokerEmail } from "./broker-email";
import { DOCUMENT_KIND_LABEL } from "./doc-kinds";
import { DocumentKind } from "@/lib/underwriting-workbench/intake/types";
import { findMissingDocuments } from "@/lib/underwriting-workbench/stq/document-checklist";
import { getStqProfile } from "@/lib/underwriting-workbench/stq/profiles/registry";
import { MissingDocument, RequiredDocument } from "@/lib/underwriting-workbench/stq/types";

export interface ChecklistItem extends RequiredDocument {
  received: boolean;
}

export type IntakeChecklist =
  | {
      available: true;
      lineId: string;
      items: ChecklistItem[];
      missing: MissingDocument[];
      /** Nothing a quote cannot do without is outstanding. */
      criticalComplete: boolean;
      /** Everything the line asks for has arrived. */
      complete: boolean;
    }
  | {
      available: false;
      lineId: string;
      /** Said on screen: no checklist is not the same as a complete one. */
      reason: string;
    };

export async function evaluateIntakeChecklist(
  lineId: string,
  documents: { kind: DocumentKind }[]
): Promise<IntakeChecklist> {
  let profile;
  try {
    profile = getStqProfile(lineId);
  } catch (err) {
    return { available: false, lineId, reason: err instanceof Error ? err.message : "Unknown product line." };
  }
  if (!profile.isWired) {
    return { available: false, lineId, reason: `No document checklist is configured for ${lineId} yet.` };
  }

  const config = await profile.loadConfig();
  const missing = findMissingDocuments(config.requiredDocuments, documents);
  const missingKinds = new Set(missing.map((m) => m.kind));
  return {
    available: true,
    lineId,
    items: config.requiredDocuments.map((rd) => ({ ...rd, received: !missingKinds.has(rd.kind) })),
    missing,
    criticalComplete: !missing.some((m) => m.critical),
    complete: missing.length === 0,
  };
}

/**
 * The email back to the broker. Written in words, never in kinds or codes,
 * and says why each item is needed because a broker who understands why
 * replies faster.
 */
export function renderChecklistRequest(
  missing: MissingDocument[],
  opts: { reference?: string | null; insured?: string | null; brokerName?: string | null; received?: { fileName: string; kind: string }[] } = {}
): { subject: string; text: string; html: string } {
  return composeBrokerEmail({
    reference: opts.reference,
    insured: opts.insured,
    brokerName: opts.brokerName,
    received: (opts.received ?? []).map((r) => ({ fileName: r.fileName, kindLabel: DOCUMENT_KIND_LABEL[r.kind] ?? "other document" })),
    asks: missing.map((m) => ({ item: `The ${m.label}`, why: m.why, urgency: m.critical ? "blocking" : "important" })),
  });
}
