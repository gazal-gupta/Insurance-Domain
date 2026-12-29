// The loop back to underwriting.
//
// A claim tests what underwriting relied on, and the findings are worth most
// to the person who will price the renewal. This builds the record that goes
// back: each trigger point that fired, with the rule it relates to and the
// evidence; the loss itself, as the next line of the loss run; and where the
// record now stands against the loss-history rules.
//
// It is written to the underwriting submission's own feedback file only when a
// person releases it at the workflow gate. Claims do not get to rewrite the
// underwriting record on a pipeline's say-so.

import { ClaimDossier, EvidenceRef, UwRule } from "@/lib/claim-workbench/nts/types";
import { recordStore } from "@/lib/claim-workbench/nts/store";
import { Actor } from "@/lib/claim-workbench/nts/workflow";

export interface UwFeedbackRecord {
  id: string;
  submissionRef: string;
  policyNumber: string;
  claimRef: string;
  insured: string | null;
  releasedAt: string;
  releasedBy: Actor;
  note: string | null;
  /** The claim as the next entry on the loss run. */
  lossRecord: { dateOfLoss: string | null; cause: string | null; location: string | null; reserve: number | null; currency: string; status: string };
  findings: { triggerId: string; title: string; rules: UwRule[]; finding: string; underwritingAction: string | null; claimEvidence: EvidenceRef[]; underwritingEvidence: EvidenceRef[] }[];
  renewalActions: string[];
  isSynthetic: boolean;
}

const store = recordStore<UwFeedbackRecord>("uw-feedback");

/** The part of a routed action addressed to the underwriter. */
function underwritingPart(action: string | null): string | null {
  if (!action) return null;
  const m = action.match(/Underwriting:\s*(.+)$/);
  return m ? m[1].trim() : null;
}

export function buildUwFeedback(d: ClaimDossier, releasedBy: Actor, note: string | null, isSynthetic: boolean, now = new Date().toISOString()): UwFeedbackRecord {
  const fired = d.triggers.triggers.filter((t) => t.status === "TRIGGERED" && t.route !== "Claims technical");
  return {
    id: `${d.underwritingFile.submissionRef}__${d.claimRef}`,
    submissionRef: d.underwritingFile.submissionRef,
    policyNumber: d.underwritingFile.policy.policyNumber,
    claimRef: d.claimRef,
    insured: d.facts.insured_name,
    releasedAt: now,
    releasedBy,
    note,
    lossRecord: {
      dateOfLoss: d.facts.date_of_loss,
      cause: d.facts.cause_of_loss,
      location: d.facts.loss_location,
      reserve: d.quantum.available ? d.quantum.recommendedReserve : null,
      currency: d.executiveSummary.currency,
      status: "Open",
    },
    findings: fired.map((t) => ({
      triggerId: t.id,
      title: t.title,
      rules: t.uwRules,
      finding: t.detail,
      underwritingAction: underwritingPart(t.action),
      claimEvidence: t.claimEvidence,
      underwritingEvidence: t.underwritingEvidence,
    })),
    renewalActions: d.triggers.underwritingFeedback,
    isSynthetic,
  };
}

export const uwFeedbackStore = {
  save: (r: UwFeedbackRecord) => store.save(r.id, r),
  list: async (submissionRef?: string) => {
    const all = await store.list();
    return all.filter((r) => !submissionRef || r.submissionRef === submissionRef).sort((a, b) => b.releasedAt.localeCompare(a.releasedAt));
  },
};
