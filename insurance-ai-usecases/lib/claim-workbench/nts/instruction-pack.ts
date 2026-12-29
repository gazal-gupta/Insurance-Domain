// Instruction packs — the bundle that goes to counsel, an engineer or an adjuster.
//
// Instructing an expert is mostly assembly: who the parties are, what happened,
// what the policy says, which documents exist, and the specific questions. All
// of that is already in the dossier, so the pack is built from it in code.
//
// What each recipient is NOT given matters as much. A forensic engineer is
// asked what caused the fire, not told what answer would suit the insurer, so
// the engineer's pack carries no reserve, no coverage position and no trigger
// point. Coverage counsel gets everything, marked privileged. Each pack lists
// what was left out and why.

import { ClaimDossier } from "@/lib/claim-workbench/nts/types";
import { formatDate, money } from "@/lib/claim-workbench/nts/text";

export type PackKind = "coverage_counsel" | "forensic_engineer" | "loss_adjuster";

export const PACK_KINDS: { kind: PackKind; label: string; purpose: string }[] = [
  { kind: "coverage_counsel", label: "Coverage counsel", purpose: "Advice on whether insurers may rely on a policy term or a breach of fair presentation." },
  { kind: "forensic_engineer", label: "Forensic engineer", purpose: "Independent opinion on cause and origin." },
  { kind: "loss_adjuster", label: "Loss adjuster", purpose: "Verification of quantum and the outstanding documents." },
];

export interface InstructionPack {
  kind: PackKind;
  title: string;
  fileName: string;
  markdown: string;
  questionCount: number;
  excluded: string[];
}

function chronology(d: ClaimDossier, includeTerms: boolean): string[] {
  const p = d.underwritingFile.policy;
  const rows: { date: string; event: string }[] = [
    { date: p.periodFrom, event: `Policy ${p.policyNumber} incepts` },
    ...p.conditions.filter((c) => includeTerms && c.dueDate).map((c) => ({ date: c.dueDate as string, event: `${c.id} falls due` })),
  ];
  if (d.facts.date_of_loss) rows.push({ date: d.facts.date_of_loss, event: `Loss: ${d.facts.cause_of_loss ?? "cause not stated"} at ${d.facts.loss_location ?? "location not stated"}` });
  if (d.facts.date_notified) rows.push({ date: d.facts.date_notified, event: "Loss notified to insurers" });
  rows.push({ date: p.periodTo, event: "Policy expires" });
  return rows.sort((a, b) => a.date.localeCompare(b.date)).map((r) => `- ${formatDate(r.date)} — ${r.event}`);
}

export function buildInstructionPack(d: ClaimDossier, kind: PackKind): InstructionPack {
  const p = d.underwritingFile.policy;
  const cur = d.executiveSummary.currency;
  const label = PACK_KINDS.find((k) => k.kind === kind)?.label ?? kind;
  const questions: string[] = [];
  const excluded: string[] = [];
  const sections: string[] = [];

  const breaches = d.coverage.conditions.filter((c) => c.status === "Potential breach");
  const representations = d.triggers.triggers.filter((t) => t.id.startsWith("UT-6") && t.status === "TRIGGERED");

  if (kind === "coverage_counsel") {
    for (const c of breaches) {
      questions.push(`${c.conditionId}: on the evidence listed, was the term complied with at the date of loss?`);
      questions.push(`${c.conditionId}: having regard to section 11 of the Insurance Act 2015, can the insured show that non-compliance could not have increased the risk of the loss which actually occurred in the circumstances in which it occurred? What further evidence would decide the point?`);
    }
    for (const t of representations) {
      questions.push(`${t.title}: was there a breach of the duty of fair presentation, and if so was it a qualifying breach? What would insurers need to prove about what the underwriter would have done, and which remedy under Schedule 1 to the Insurance Act 2015 follows?`);
    }
    for (const c of d.coverage.checks.filter((x) => x.status === "FAIL" || x.status === "REVIEW")) questions.push(`${c.id}: ${c.detail} What is insurers' position?`);
    questions.push("Should rights be reserved, and in what terms, pending the answers above? Is there any risk of waiver or estoppel from steps already taken?");
    questions.push("Having regard to section 13A of the Insurance Act 2015, what must the file record to show that any delay while these points are investigated is reasonable?");
    if (d.market.reinsurance?.claimsCooperation) questions.push("What must be agreed with reinsurers under the claims co-operation clause before a position is communicated?");
  } else if (kind === "forensic_engineer") {
    questions.push("What was the cause of the loss, and where and how did it originate?");
    questions.push("What was the condition of the equipment or structure at the point of origin immediately before the loss?");
    const tested = d.facts.third_parties.length > 0;
    if (tested) questions.push(`What inspection, testing or maintenance was carried out on it in the 24 months before the loss, by whom (${d.facts.third_parties.join(", ")}), and should a competent inspection have identified the defect?`);
    questions.push("Would the loss have occurred, or been materially less severe, had any outstanding remedial work been completed? Please give reasons and state your confidence.");
    questions.push("Did the fire protection operate as designed? If any area was unprotected, did that contribute to the spread?");
    questions.push("What physical evidence should be preserved, and where is it now?");
    excluded.push("Reserve and quantum figures — not relevant to cause, and capable of colouring an independent opinion.");
    excluded.push("Insurers' coverage analysis, the underwriting trigger points and the fraud indicators — the expert is asked what happened, not what follows from it.");
    excluded.push("The underwriting file other than the engineering survey — so the opinion rests on the physical evidence.");
  } else {
    for (const dup of d.quantum.duplicateLines) questions.push(`Estimate row ${dup.row} ("${dup.description}", ${money(dup.amount, cur)}) appears to repeat row ${dup.duplicateOfRow}. Please confirm with the insured whether it is a separate item.`);
    for (const u of d.quantum.unallocatedLines) questions.push(`Estimate row ${u.row} ("${u.description}", ${money(u.amount, cur)}) is not allocated to a head of claim. Under which section is it claimed, and on what basis?`);
    for (const s of d.quantum.sections.filter((x) => x.valueAtRisk != null)) questions.push(`${s.label}: the value at risk is stated as ${money(s.valueAtRisk as number, cur)}. Please verify how it was arrived at and whether it is a reinstatement value.`);
    questions.push("Please verify each line of the estimate against a quotation or invoice and report any item you cannot support.");
    if (d.quantum.sections.some((s) => s.key === "business_interruption")) questions.push("Business interruption: please verify the gross profit rate, the period of interruption and what mitigation has been attempted.");
    for (const c of d.coverage.conditions.filter((x) => x.evidenceRequired && x.status !== "Evidenced" && x.status !== "Not applicable")) questions.push(`Please obtain the ${c.evidenceRequired}.`);
    excluded.push("Insurers' coverage analysis and any legal advice — privileged, and not needed to verify quantum.");
    excluded.push("The fraud indicators — reported to insurers' SIU, not to third parties.");
  }

  sections.push(`# Instruction to ${label.toLowerCase()} — ${d.claimRef}`);
  sections.push(
    kind === "coverage_counsel"
      ? "**PRIVILEGED AND CONFIDENTIAL — prepared for the purpose of obtaining legal advice.**"
      : "**CONFIDENTIAL — for the addressee only.**"
  );
  sections.push("_DRAFT assembled from the claim file for a person to review, complete and send. Nothing has been sent. Synthetic demonstration data._");

  sections.push("## Parties");
  sections.push(
    [
      `- Insured: ${d.facts.insured_name ?? p.insuredName}`,
      `- Insurer: ${p.insurer} (${p.market})`,
      `- Broker: ${p.broker}`,
      `- Policy: ${p.policyNumber}${p.umr ? `, UMR ${p.umr}` : ""}; governing law ${p.governingLaw}`,
      ...(d.facts.third_parties.length ? [`- Third parties named on the file: ${d.facts.third_parties.join(", ")}`] : []),
    ].join("\n")
  );

  sections.push("## The loss");
  sections.push(
    [
      `- Date of loss: ${formatDate(d.facts.date_of_loss)}`,
      `- Location: ${d.facts.loss_location ?? "not stated"}${d.coverage.location?.ref ? ` (${d.coverage.location.ref} on the Statement of Values)` : ""}`,
      `- Cause as notified: ${d.facts.cause_of_loss ?? "not stated"}`,
      `- Origin as reported: ${d.facts.origin_of_loss ?? "not stated"}`,
    ].join("\n")
  );

  sections.push("## Chronology");
  sections.push(chronology(d, kind !== "forensic_engineer").join("\n"));

  if (kind !== "forensic_engineer") {
    sections.push("## Policy terms in point");
    sections.push(
      [
        `- Period: ${formatDate(p.periodFrom)} to ${formatDate(p.periodTo)}; limit any one loss ${money(p.limitAnyOneLoss, cur)}; deductible ${money(p.deductible, cur)}`,
        ...d.coverage.conditions.map((c) => `- **${c.conditionId}** (${c.status}): ${c.conditionText}\n  - Why it was imposed: ${c.origin}\n  - Finding: ${c.detail}`),
      ].join("\n")
    );
  }

  if (kind === "coverage_counsel") {
    sections.push("## What the underwriting file shows");
    sections.push(d.triggers.triggers.filter((t) => t.status === "TRIGGERED").map((t) => `- **${t.id} ${t.title}** — ${t.detail}`).join("\n") || "- No underwriting trigger point fired.");
    sections.push("## Quantum (for context)");
    sections.push(
      d.quantum.available
        ? `- Claimed ${money(d.quantum.totalClaimed, cur)}; reserve supported by the documents ${money(d.quantum.recommendedReserve, cur)}; ceiling ${money(d.quantum.ceilingReserve, cur)}.`
        : "- No reserve has been measured."
    );
  }

  if (kind === "loss_adjuster") {
    sections.push("## The estimate as presented");
    sections.push(
      d.quantum.available
        ? d.quantum.sections.map((s) => `- ${s.label}: claimed ${money(s.claimed, cur)}${s.sumInsured != null ? `, sum insured ${money(s.sumInsured, cur)}` : ""}`).join("\n")
        : "- No itemised estimate has been supplied."
    );
  }

  sections.push("## Questions");
  sections.push(questions.map((q, i) => `${i + 1}. ${q}`).join("\n"));

  sections.push("## Documents enclosed");
  const docs = d.documents.map((x) => `- ${x.fileName} — ${x.kind.replace(/_/g, " ")}`);
  if (kind === "forensic_engineer") docs.push(...d.underwritingFile.documents.filter((x) => x.label === "Engineering report" && x.fileName).map((x) => `- ${x.fileName} — pre-loss engineering survey`));
  if (kind === "coverage_counsel") docs.push(...d.underwritingFile.documents.filter((x) => x.fileName).map((x) => `- ${x.fileName} — underwriting file: ${x.label.toLowerCase()}`), "- Binding record and policy wording");
  sections.push(docs.join("\n"));

  if (kind !== "forensic_engineer") {
    sections.push("## Evidence references");
    const refs = [
      ...d.coverage.conditions.flatMap((c) => c.evidence.map((e) => `- ${c.conditionId}: ${e.document}, ${e.locator} — "${e.value}"`)),
      ...(kind === "coverage_counsel" ? d.triggers.triggers.filter((t) => t.status === "TRIGGERED").flatMap((t) => [...t.claimEvidence, ...t.underwritingEvidence].map((e) => `- ${t.id}: ${e.document}, ${e.locator} — "${e.value}"`)) : []),
    ];
    sections.push(refs.join("\n") || "- None.");
  }

  sections.push("## Deliberately not included");
  sections.push(excluded.length ? excluded.map((x) => `- ${x}`).join("\n") : "- Nothing has been withheld from this pack.");

  return {
    kind,
    title: `Instruction to ${label.toLowerCase()} — ${d.claimRef}`,
    fileName: `${d.claimRef}_instruction_${kind}.md`,
    markdown: sections.join("\n\n") + "\n",
    questionCount: questions.length,
    excluded,
  };
}
