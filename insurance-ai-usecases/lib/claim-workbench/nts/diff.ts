// What a new document changed.
//
// When a late certificate or a corrected estimate arrives, the pack is read
// again from scratch and the two dossiers are compared here, finding by
// finding. An adjuster who has already read version 1 should not have to read
// version 2 to learn that one condition moved and the reserve did not.

import { ClaimDossier } from "@/lib/claim-workbench/nts/types";
import { money } from "@/lib/claim-workbench/nts/text";

export interface DossierChange {
  area: "Recommendation" | "Coverage" | "Policy terms" | "Validation" | "Quantum" | "Trigger points" | "Controls" | "Fraud indicators" | "Triage";
  item: string;
  before: string;
  after: string;
}

export interface DossierDiff {
  fromVersion: number;
  toVersion: number;
  documentsAdded: string[];
  changes: DossierChange[];
  reserveBefore: number | null;
  reserveAfter: number | null;
  summary: string;
}

function byId<T>(items: T[], key: (t: T) => string): Map<string, T> {
  return new Map(items.map((i) => [key(i), i]));
}

export function diffDossiers(prev: ClaimDossier, next: ClaimDossier, fromVersion: number, toVersion: number): DossierDiff {
  const cur = next.executiveSummary.currency;
  const changes: DossierChange[] = [];
  const push = (area: DossierChange["area"], item: string, before: string, after: string) => {
    if (before !== after) changes.push({ area, item, before, after });
  };

  push("Recommendation", "Status", prev.executiveSummary.recommendation.status.replace(/_/g, " "), next.executiveSummary.recommendation.status.replace(/_/g, " "));
  push("Coverage", "Position", prev.coverage.position, next.coverage.position);

  const prevChecks = byId(prev.coverage.checks, (c) => c.id);
  for (const c of next.coverage.checks) push("Coverage", c.id, prevChecks.get(c.id)?.status ?? "not present", c.status);

  const prevConditions = byId(prev.coverage.conditions, (c) => c.conditionId);
  for (const c of next.coverage.conditions) push("Policy terms", c.conditionId, prevConditions.get(c.conditionId)?.status ?? "not present", c.status);

  const prevFindings = byId(prev.validation.findings, (f) => f.rule_id);
  for (const f of next.validation.findings) push("Validation", f.rule_id, prevFindings.get(f.rule_id)?.status ?? "not present", f.status);
  push("Validation", "Verdict", prev.validation.verdict, next.validation.verdict);

  const reserveBefore = prev.quantum.available ? prev.quantum.recommendedReserve : null;
  const reserveAfter = next.quantum.available ? next.quantum.recommendedReserve : null;
  const show = (n: number | null) => (n == null ? "not measured" : money(n, cur));
  push("Quantum", "Recommended reserve", show(reserveBefore), show(reserveAfter));
  push("Quantum", "Ceiling", show(prev.quantum.available ? prev.quantum.ceilingReserve : null), show(next.quantum.available ? next.quantum.ceilingReserve : null));
  push("Quantum", "Total claimed", show(prev.quantum.available ? prev.quantum.totalClaimed : null), show(next.quantum.available ? next.quantum.totalClaimed : null));

  const prevTriggers = byId(prev.triggers.triggers, (t) => t.id);
  for (const t of next.triggers.triggers) push("Trigger points", `${t.id} ${t.title}`, prevTriggers.get(t.id)?.status ?? "not present", t.status);

  const prevControls = byId(prev.controls.checks, (c) => c.id);
  for (const c of next.controls.checks) push("Controls", c.id, prevControls.get(c.id)?.status ?? "not present", c.status);

  const prevIndicators = byId(prev.fraud.indicators, (i) => i.id);
  for (const i of next.fraud.indicators) push("Fraud indicators", `${i.id} ${i.title}`, prevIndicators.get(i.id)?.status ?? "not present", i.status);
  push("Fraud indicators", "Score", `${prev.fraud.score}/100`, `${next.fraud.score}/100`);

  push("Triage", "Band", `${prev.triage.band} (${prev.triage.complexityScore})`, `${next.triage.band} (${next.triage.complexityScore})`);

  const before = new Set(prev.documents.map((d) => d.fileName));
  const documentsAdded = next.documents.filter((d) => !before.has(d.fileName)).map((d) => d.fileName);

  const reserveLine = reserveBefore === reserveAfter ? "the reserve is unchanged" : `the reserve moved from ${show(reserveBefore)} to ${show(reserveAfter)}`;
  const summary =
    changes.length === 0
      ? `${documentsAdded.length} document(s) added (${documentsAdded.join(", ") || "none"}); nothing in the dossier changed.`
      : `${documentsAdded.length} document(s) added (${documentsAdded.join(", ") || "none"}); ${changes.length} finding(s) changed and ${reserveLine}.`;

  return { fromVersion, toVersion, documentsAdded, changes, reserveBefore, reserveAfter, summary };
}
