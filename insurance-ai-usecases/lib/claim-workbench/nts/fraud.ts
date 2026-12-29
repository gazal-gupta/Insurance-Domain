// Fraud indicators — reasons to look, computed from findings already made.
//
// The fraud workbench (UC3) scores a claim with a five-agent model pipeline
// and an entity graph held in the database. That is the right tool for an SIU
// investigator and the wrong dependency for a claim dossier: it needs a model
// and a database, and a dossier has to exist without either.
//
// So this step does the part that needs neither. Eight indicators, each a
// fact about the documents or the underwriting file that claims-fraud practice
// treats as worth a second pair of eyes, each with its evidence. The score is
// the weight of those present over the weight of those that could be assessed.
// It decides one thing: whether a person must record an SIU decision before
// any payment. It never decides the claim, and it says so on the result.

import {
  ControlsResult,
  CoverageResult,
  EvidenceRef,
  FraudIndicator,
  FraudResult,
  IndicatorStatus,
  NtsContext,
  QuantumResult,
  TriggerResult,
  ValidationResult,
} from "@/lib/claim-workbench/nts/types";
import { daysBetween, formatDate, hasPhrase, money } from "@/lib/claim-workbench/nts/text";

export function runFraudIndicators(
  ctx: NtsContext,
  r: { validation: ValidationResult; coverage: CoverageResult; quantum: QuantumResult; triggers: TriggerResult; controls: ControlsResult }
): FraudResult {
  const { config, facts, pack, uw } = ctx;
  const cur = uw.policy.currency;
  const w = config.fraud.weights;
  const indicators: FraudIndicator[] = [];
  const add = (id: string, title: string, status: IndicatorStatus, detail: string, evidence: EvidenceRef[] = []) =>
    indicators.push({ id, title, status, weight: w[id] ?? 0, detail, evidence });

  // FI-1 The same item claimed twice.
  if (!r.quantum.available) {
    add("FI-1", "An item claimed more than once", "NOT_ASSESSED", "No itemised estimate was supplied.");
  } else if (r.quantum.duplicateLines.length > 0) {
    add(
      "FI-1",
      "An item claimed more than once",
      "PRESENT",
      `${r.quantum.duplicateLines.length} estimate line(s) totalling ${money(r.quantum.totalDuplicates, cur)} repeat an earlier line exactly. Most often a keying error — which is why it is asked about rather than assumed.`,
      r.quantum.duplicateLines.map((d) => ({ document: pack.estimate?.fileName ?? "estimate", locator: `row ${d.row} (repeats row ${d.duplicateOfRow})`, value: `${d.description} — ${money(d.amount, cur)}` }))
    );
  } else {
    add("FI-1", "An item claimed more than once", "ABSENT", "No estimate line repeats another.");
  }

  // FI-2 Loss soon after inception.
  const early = r.controls.checks.find((c) => c.id === "CT-4");
  if (!early || early.status === "NOT_RUN") add("FI-2", "Loss shortly after inception", "NOT_ASSESSED", "The date of loss is not stated.");
  else add("FI-2", "Loss shortly after inception", early.status === "REVIEW" ? "PRESENT" : "ABSENT", early.detail, early.evidence);

  // FI-3 A prior loss of the same kind at the same place, still open.
  const repeat = r.triggers.triggers.find((t) => t.id === "UT-5");
  if (!repeat || repeat.status === "NOT_ASSESSED") {
    add("FI-3", "Earlier loss of the same cause at the same location still open", "NOT_ASSESSED", "The loss record could not be compared.");
  } else {
    const open = repeat.status === "TRIGGERED" ? repeat.underwritingEvidence.filter((e) => /\bopen\b/i.test(e.value)) : [];
    add(
      "FI-3",
      "Earlier loss of the same cause at the same location still open",
      open.length > 0 ? "PRESENT" : "ABSENT",
      open.length > 0
        ? `An earlier loss of the same cause at this location was still open when this one happened. Overlap between the two claims — the same damage presented twice — has to be excluded.`
        : repeat.status === "TRIGGERED"
          ? "There is an earlier loss of the same cause at this location, but it is closed."
          : "No earlier loss of the same cause at this location.",
      open
    );
  }

  // FI-4 Loss just after a compliance deadline lapsed.
  const lapsed = uw.policy.conditions
    .filter((c) => c.dueDate && facts.date_of_loss && r.coverage.conditions.find((x) => x.conditionId === c.id)?.status === "Potential breach")
    .map((c) => ({ c, days: daysBetween(c.dueDate as string, facts.date_of_loss as string) }))
    .filter((x) => x.days >= 0 && x.days <= config.fraud.deadlineProximityDays);
  if (!facts.date_of_loss) {
    add("FI-4", "Loss shortly after a compliance deadline lapsed", "NOT_ASSESSED", "The date of loss is not stated.");
  } else if (lapsed.length > 0) {
    add(
      "FI-4",
      "Loss shortly after a compliance deadline lapsed",
      "PRESENT",
      lapsed.map((x) => `${x.c.id} fell due on ${formatDate(x.c.dueDate as string)}; the loss was ${x.days} day(s) later, with the work not done.`).join(" ") +
        " Proximity is a timing fact. On its own it is as consistent with bad luck as with anything else.",
      lapsed.flatMap((x) => r.coverage.conditions.find((y) => y.conditionId === x.c.id)?.evidence ?? [])
    );
  } else {
    add("FI-4", "Loss shortly after a compliance deadline lapsed", "ABSENT", `No term of the policy fell due, unmet, in the ${config.fraud.deadlineProximityDays} days before the loss.`);
  }

  // FI-5 Pressure for rapid payment at notification.
  const fnol = pack.documents.find((d) => d.kind === "fnol" && d.text);
  if (!fnol?.text) {
    add("FI-5", "Pressure for rapid payment at first notification", "NOT_ASSESSED", "No notification text was available.");
  } else {
    const lines = fnol.text.split(/\r?\n/);
    // The phrase has to sit with a request for money, not anywhere in the letter.
    const sentences = fnol.text.replace(/\r?\n/g, " ").split(/(?<=[.!?])\s+/);
    const hit = sentences.find((s) => /\b(payment|pay|funds)\b/i.test(s) && config.fraud.pressurePhrases.some((p) => hasPhrase(s, p)));
    if (hit) {
      const head = hit.trim().split(" ").slice(0, 4).join(" ");
      const line = lines.findIndex((l) => l.includes(head));
      add("FI-5", "Pressure for rapid payment at first notification", "PRESENT", "The notification asks for payment with urgency before any investigation. Common and usually legitimate after a business interruption; noted because it is also how a claim is hurried past scrutiny.", [
        { document: fnol.fileName, locator: line >= 0 ? `line ${line + 1}` : "body", value: hit.trim() },
      ]);
    } else {
      add("FI-5", "Pressure for rapid payment at first notification", "ABSENT", "The notification does not press for payment.");
    }
  }

  // FI-6 Values under-declared at placement.
  const values = r.triggers.triggers.find((t) => t.id === "UT-4");
  if (!values || values.status === "NOT_ASSESSED") add("FI-6", "Values under-declared at placement", "NOT_ASSESSED", "No value at risk is stated in the pack.");
  else add("FI-6", "Values under-declared at placement", values.status === "TRIGGERED" ? "PRESENT" : "ABSENT", values.status === "TRIGGERED" ? values.detail : "Declared values cover the value at risk stated.", values.claimEvidence);

  // FI-7 The documents contradict each other.
  const conflicts = r.validation.findings.filter((f) => ["VC003", "VC004", "VC005"].includes(f.rule_id));
  const failed = conflicts.filter((f) => f.status === "fail");
  if (conflicts.every((f) => f.status === "not_applicable")) {
    add("FI-7", "Accounts of the loss differ between documents", "NOT_ASSESSED", "Too few documents state the same facts to compare them.");
  } else {
    add(
      "FI-7",
      "Accounts of the loss differ between documents",
      failed.length > 0 ? "PRESENT" : "ABSENT",
      failed.length > 0 ? failed.map((f) => `${f.rule_id}: ${f.detail}`).join(" ") : "Insured, date of loss and location agree across every document that states them.",
      failed.flatMap((f) => f.evidence)
    );
  }

  // FI-8 No independent record of the event.
  const independentRequired = config.requiredDocuments.find((d) => d.kind === "incident_report");
  const needsIndependent = independentRequired?.requiredForCauses == null || (r.coverage.causeCategory != null && independentRequired.requiredForCauses.includes(r.coverage.causeCategory));
  const independent = pack.documents.find((d) => d.kind === "incident_report");
  if (!needsIndependent) {
    add("FI-8", "No independent record of the event", "NOT_ASSESSED", "An emergency-service record is not expected for this cause of loss.");
  } else {
    add(
      "FI-8",
      "No independent record of the event",
      independent ? "ABSENT" : "PRESENT",
      independent ? `${independent.fileName} is an independent record of the event.` : "Nothing in the pack records the event other than the insured's own account and the adjuster's report of it.",
      independent ? [{ document: independent.fileName, locator: "document", value: "emergency-service incident report" }] : []
    );
  }

  const assessed = indicators.filter((i) => i.status !== "NOT_ASSESSED");
  const present = indicators.filter((i) => i.status === "PRESENT");
  const assessedWeight = assessed.reduce((s, i) => s + i.weight, 0);
  const score = assessedWeight > 0 ? Math.round((present.reduce((s, i) => s + i.weight, 0) / assessedWeight) * 100) : 0;
  const threshold = config.fraud.referralThreshold;
  const band: FraudResult["band"] = score >= threshold ? "HIGH" : score >= threshold / 2 ? "ELEVATED" : "LOW";

  const siuNarrative = [
    `Claim under policy ${uw.policy.policyNumber} (${facts.insured_name ?? uw.policy.insuredName}); ${facts.cause_of_loss ?? "cause not stated"} on ${formatDate(facts.date_of_loss)} at ${facts.loss_location ?? "location not stated"}.`,
    r.quantum.available ? `Claimed ${money(r.quantum.totalClaimed, cur)}.` : "",
    present.length > 0 ? `Indicators present: ${present.map((i) => `${i.id} ${i.title} — ${i.detail}`).join(" | ")}` : "No fraud indicator is present.",
    facts.third_parties.length > 0 ? `Third parties named: ${facts.third_parties.join(", ")}.` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return {
    score,
    band,
    indicators,
    presentCount: present.length,
    referralRecommended: score >= threshold,
    threshold,
    siuNarrative,
    limitations: [
      "Indicators are computed from this claim's own documents and the underwriting file. Nothing is compared across other claims, parties, bank accounts or addresses — that is the fraud workbench's entity-link analysis, which needs its database.",
      "A score is a count of reasons to look. It is not a probability of fraud and no indicator is evidence of dishonesty.",
      "At or above the threshold a person must record an SIU decision before any payment; the score itself changes nothing else.",
    ],
  };
}
