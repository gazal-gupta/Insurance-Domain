// Coverage verification — against the underwriting file, not a summary of it.
//
// Each check is a comparison between the claim pack and what the risk was
// written on: the period on the binding record, the location row on the
// Statement of Values underwriting was shown, the perils bound, and the terms
// imposed at binding with the underwriting rule each one serves.
//
// Nothing here declines a claim. A FAIL is a statement about two documents
// ("the date of loss is after the period ends"); what follows from it is an
// adjuster's decision, and the recommendation layer routes it to one.
//
// The policy is construed under English law, so a term that was not complied
// with is not treated as an automatic bar. Section 11 of the Insurance Act 2015
// stops an insurer relying on a breached term where the breach could not have
// increased the risk of the loss that actually happened. The condition test
// therefore reports two separate things: whether the term was complied with,
// and whether the term has anything to do with this loss. The second is an
// indicator for the adjuster — it is not, and cannot be, a legal conclusion.

import {
  CheckStatus,
  ClaimDocument,
  ConditionAssessment,
  CoverageCheck,
  CoveragePosition,
  CoverageResult,
  DerivedInsight,
  EvidenceRef,
  NtsContext,
  PolicyCondition,
  UwLocation,
} from "@/lib/claim-workbench/nts/types";
import { classifyCause, causeLabel } from "@/lib/claim-workbench/nts/cause";
import { ruleOf } from "@/lib/claim-workbench/nts/underwriting-file";
import {
  daysBetween,
  distinctiveTokens,
  findField,
  formatDate,
  hasPhrase,
  monthsBetween,
  normaliseName,
  normaliseRef,
  parseDate,
  sameAddress,
} from "@/lib/claim-workbench/nts/text";

function fieldEvidence(hit: { document: ClaimDocument; field: { line: number; value: string } }): EvidenceRef {
  return { document: hit.document.fileName, locator: `line ${hit.field.line}`, value: hit.field.value };
}

/**
 * The underwriting schedule row the loss happened at. Location id first — it is
 * unambiguous — then the address. Shared by quantum and the trigger points so
 * all three measure against the same row.
 */
export function matchLocation(ctx: NtsContext): { location: UwLocation | null; matchedBy: "location id" | "address" | null } {
  const { facts, uw } = ctx;
  if (facts.location_ref) {
    const wanted = normaliseRef(facts.location_ref);
    const byRef = uw.locations.find((l) => l.ref && normaliseRef(l.ref) === wanted);
    if (byRef) return { location: byRef, matchedBy: "location id" };
  }
  if (facts.loss_location) {
    const byAddress = uw.locations.find((l) => sameAddress(l.address, facts.loss_location));
    if (byAddress) return { location: byAddress, matchedBy: "address" };
  }
  return { location: null, matchedBy: null };
}

export function locationEvidence(ctx: NtsContext, location: UwLocation, value: string): EvidenceRef {
  return {
    document: ctx.uw.sovFileName ?? "Statement of Values",
    locator: `location ${location.ref ?? "(no id)"}, schedule row ${location.row}`,
    value,
  };
}

/** How many distinctive words a term shares with where the loss started. */
export function connectionToLoss(text: string, origin: string | null): string[] {
  if (!origin) return [];
  const a = distinctiveTokens(text);
  const b = new Set(distinctiveTokens(origin));

  // "Building A" and "Building B" share every word but the one that matters.
  const unit = (s: string) => s.match(/\bbuilding\s+([a-z0-9]{1,2})\b/i)?.[1]?.toLowerCase() ?? null;
  const ua = unit(text);
  const ub = unit(origin);
  if (ua && ub && ua !== ub) return [];

  return a.filter((t) => b.has(t));
}

function matchValue(value: string, candidates: string[] | undefined): boolean {
  return (candidates ?? []).some((c) => hasPhrase(value, c));
}

function assessCondition(ctx: NtsContext, condition: PolicyCondition): ConditionAssessment {
  const { pack, facts, uw, config } = ctx;
  const base = {
    conditionId: condition.id,
    conditionText: condition.text,
    uwRules: condition.uwRules.map((id) => ruleOf(uw, id)),
    origin: condition.origin,
  };
  const lossDate = facts.date_of_loss;

  // A term about one location is not engaged by a loss at another. Asking the
  // insured to evidence it would be asking for a document that proves nothing.
  if (condition.appliesToLocation) {
    const { location } = matchLocation(ctx);
    if (location?.ref && normaliseRef(location.ref) !== normaliseRef(condition.appliesToLocation)) {
      return {
        ...base,
        status: "Not applicable",
        detail: `This term concerns ${condition.appliesToLocation}; the loss is at ${location.ref}.`,
        evidence: [locationEvidence(ctx, location, location.address ?? "")],
        evidenceRequired: null,
      };
    }
  }

  // Documents in the pack offered as evidence of this particular condition.
  const certificates = pack.documents.filter(
    (d) => d.kind === "condition_evidence" && d.text && (condition.evidenceMatch ?? []).some((p) => hasPhrase(d.text as string, p))
  );
  const certificateDate = (doc: ClaimDocument) => {
    const hit = findField([doc], condition.dateLabels ?? []);
    return hit ? { iso: parseDate(hit.field.value), evidence: fieldEvidence(hit) } : null;
  };

  if (condition.mode === "certificate") {
    if (!lossDate) {
      return { ...base, status: "Not assessed", detail: "The date of loss is not stated, so the age of any certificate at the loss cannot be measured.", evidence: [], evidenceRequired: condition.evidenceLabel };
    }
    for (const doc of certificates) {
      const dated = certificateDate(doc);
      if (!dated?.iso) continue;
      const age = monthsBetween(dated.iso, lossDate);
      if (dated.iso > lossDate) continue; // issued after the loss: says nothing about the position at the loss
      if (age <= (condition.maxAgeMonths ?? 12)) {
        return {
          ...base,
          status: "Evidenced",
          detail: `${doc.fileName} is dated ${formatDate(dated.iso)}, ${age} month(s) before the loss — within the ${condition.maxAgeMonths}-month requirement.`,
          evidence: [dated.evidence],
          evidenceRequired: null,
        };
      }
      return {
        ...base,
        status: "Potential breach",
        detail: `The most recent certificate supplied (${doc.fileName}) is dated ${formatDate(dated.iso)}, ${age} months before the loss — older than the ${condition.maxAgeMonths} months the term allows.`,
        evidence: [dated.evidence],
        evidenceRequired: condition.evidenceLabel,
      };
    }
    return {
      ...base,
      status: "Not evidenced",
      detail: `No ${condition.evidenceLabel} is in the claim pack. Absence of the document is not evidence of a breach; it is a document to ask for.`,
      evidence: [],
      evidenceRequired: condition.evidenceLabel,
    };
  }

  // --- completion ------------------------------------------------------------
  const due = condition.dueDate ?? null;
  const status = findField(pack.documents, condition.statusLabels ?? []);

  for (const doc of certificates) {
    const dated = certificateDate(doc);
    if (dated?.iso && (!due || dated.iso <= due)) {
      return {
        ...base,
        status: "Evidenced",
        detail: `${doc.fileName} records completion on ${formatDate(dated.iso)}${due ? `, on or before the ${formatDate(due)} required` : ""}.`,
        evidence: [dated.evidence],
        evidenceRequired: null,
      };
    }
  }

  if (!status) {
    return {
      ...base,
      status: "Not evidenced",
      detail: `No document in the pack states whether the work was done, and no ${condition.evidenceLabel} has been supplied.`,
      evidence: [],
      evidenceRequired: condition.evidenceLabel,
    };
  }

  // Breach wording is tested first: "not completed" contains "completed".
  if (matchValue(status.field.value, condition.breachValues)) {
    if (due && lossDate && lossDate <= due) {
      return {
        ...base,
        status: "Not evidenced",
        detail: `${status.document.fileName} records "${status.field.value}", but the loss on ${formatDate(lossDate)} was on or before the ${formatDate(due)} by which the work was due, so the term had not yet fallen due.`,
        evidence: [fieldEvidence(status)],
        evidenceRequired: null,
      };
    }

    const shared = connectionToLoss(condition.text, facts.origin_of_loss);
    const connected = shared.length >= config.triggers.recommendationMinOverlap;
    const late = due && lossDate ? ` The work was due by ${formatDate(due)}; the loss was ${daysBetween(due, lossDate)} day(s) later, on ${formatDate(lossDate)}.` : "";
    const s11 = facts.origin_of_loss
      ? connected
        ? ` Insurance Act 2015 s.11 indicator: the loss is recorded as originating in "${facts.origin_of_loss}", which is the subject of this term (shared terms: ${shared.join(", ")}). On the documents, non-compliance appears connected with the loss that occurred. That is an indicator for the adjuster, not a finding — whether the insurer may rely on the term is a decision for a person, normally with coverage counsel.`
        : ` Insurance Act 2015 s.11 indicator: the stated origin of the loss ("${facts.origin_of_loss}") does not appear to be the subject of this term. If non-compliance could not have increased the risk of this loss, the insurer may not be able to rely on it.`
      : " The origin of the loss is not stated, so whether this term is connected with the loss could not be indicated.";

    return {
      ...base,
      status: "Potential breach",
      detail: `${status.document.fileName} records the position as "${status.field.value}".${late}${s11}`,
      evidence: [fieldEvidence(status)],
      evidenceRequired: condition.evidenceLabel,
    };
  }

  if (matchValue(status.field.value, condition.satisfiedValues)) {
    return {
      ...base,
      status: "Not evidenced",
      detail: `${status.document.fileName} records the position as "${status.field.value}", but the ${condition.evidenceLabel} has not been supplied. A statement that work was done is not the certificate the term asks for.`,
      evidence: [fieldEvidence(status)],
      evidenceRequired: condition.evidenceLabel,
    };
  }

  return {
    ...base,
    status: "Not assessed",
    detail: `${status.document.fileName} records "${status.field.value}", which could not be read as either done or not done.`,
    evidence: [fieldEvidence(status)],
    evidenceRequired: condition.evidenceLabel,
  };
}

export function runCoverage(ctx: NtsContext): CoverageResult {
  const { facts, uw, pack, config } = ctx;
  const policy = uw.policy;
  const policySource = `Policy ${policy.policyNumber} (binding record)`;
  const checks: CoverageCheck[] = [];
  const insights: DerivedInsight[] = [];

  const add = (id: string, description: string, status: CheckStatus, detail: string, evidence: EvidenceRef[] = []) =>
    checks.push({ id, description, status, detail, evidence });

  // --- CV-1: the right policy, the right insured ------------------------------
  const policyField = findField(pack.documents, ["policy number", "policy no"]);
  const d1 = "The claim must be made under this policy, by the insured it names.";
  if (!facts.policy_number) {
    add("CV-1", d1, "NOT_RUN", "No policy number is stated in the claim pack.");
  } else if (normaliseRef(facts.policy_number) !== normaliseRef(policy.policyNumber)) {
    add("CV-1", d1, "FAIL", `The claim quotes policy ${facts.policy_number}; the policy on file is ${policy.policyNumber}.`, policyField ? [fieldEvidence(policyField)] : []);
  } else if (facts.insured_name && normaliseName(facts.insured_name) !== normaliseName(policy.insuredName)) {
    add("CV-1", d1, "REVIEW", `The policy number matches, but the claim names "${facts.insured_name}" and the policy insures "${policy.insuredName}".`, policyField ? [fieldEvidence(policyField)] : []);
  } else {
    add("CV-1", d1, "PASS", `Policy ${policy.policyNumber}, insured ${policy.insuredName} — bound from underwriting submission ${policy.submissionRef}.`, [
      ...(policyField ? [fieldEvidence(policyField)] : []),
      { document: policySource, locator: "policy number", value: policy.policyNumber },
    ]);
  }

  // --- CV-2: in force at the date of loss -------------------------------------
  const lossField = findField(pack.documents, ["date of loss", "loss date", "date of incident"]);
  const d2 = "The loss must have happened within the period of insurance.";
  const periodEvidence: EvidenceRef = { document: policySource, locator: "period of insurance", value: `${formatDate(policy.periodFrom)} to ${formatDate(policy.periodTo)}` };
  if (!facts.date_of_loss) {
    add("CV-2", d2, "NOT_RUN", "No date of loss is stated in the claim pack.", [periodEvidence]);
  } else if (facts.date_of_loss < policy.periodFrom || facts.date_of_loss > policy.periodTo) {
    add("CV-2", d2, "FAIL", `The date of loss, ${formatDate(facts.date_of_loss)}, is outside the period ${formatDate(policy.periodFrom)} to ${formatDate(policy.periodTo)}.`, [...(lossField ? [fieldEvidence(lossField)] : []), periodEvidence]);
  } else {
    const day = daysBetween(policy.periodFrom, facts.date_of_loss) + 1;
    add("CV-2", d2, "PASS", `The loss on ${formatDate(facts.date_of_loss)} was day ${day} of the period ${formatDate(policy.periodFrom)} to ${formatDate(policy.periodTo)}.`, [...(lossField ? [fieldEvidence(lossField)] : []), periodEvidence]);
  }

  // --- CV-3: an insured location ---------------------------------------------
  const { location, matchedBy } = matchLocation(ctx);
  const locField = findField(pack.documents, ["loss location", "incident address", "premises"]);
  const d3 = "The loss must have happened at a location on the Statement of Values the risk was written on.";
  if (uw.locations.length === 0) {
    add("CV-3", d3, "NOT_RUN", "The underwriting Statement of Values could not be read, so the loss location could not be checked against it.");
  } else if (!facts.loss_location && !facts.location_ref) {
    add("CV-3", d3, "NOT_RUN", "The claim pack does not state where the loss happened.");
  } else if (!location) {
    add("CV-3", d3, "FAIL", `"${facts.loss_location ?? facts.location_ref}" was not found among the ${uw.locations.length} location(s) on the underwriting Statement of Values.`, locField ? [fieldEvidence(locField)] : []);
  } else {
    add("CV-3", d3, "PASS", `Matched by ${matchedBy} to ${location.ref ?? "an unnumbered row"} — ${location.address}; ${location.occupancy ?? "occupancy not stated"}, ${location.construction ?? "construction not stated"}${location.yearBuilt ? `, built ${location.yearBuilt}` : ""}.`, [
      ...(locField ? [fieldEvidence(locField)] : []),
      locationEvidence(ctx, location, location.address ?? ""),
    ]);
  }

  // --- CV-4: an insured peril, not excluded -----------------------------------
  const causeField = findField(pack.documents, ["cause of loss", "supposed cause", "incident type"]);
  const causeCategory = classifyCause(facts.cause_of_loss, config);
  const causeSource: CoverageResult["causeSource"] = !facts.cause_of_loss ? "not_stated" : causeField ? "document_field" : "model";
  const d4 = "The cause of the loss must be a peril the policy insures and must not fall within an exclusion.";
  const causeEvidence = causeField ? [fieldEvidence(causeField)] : [];
  if (!facts.cause_of_loss) {
    add("CV-4", d4, "NOT_RUN", "No cause of loss is stated in the claim pack.");
  } else if (!causeCategory) {
    add("CV-4", d4, "REVIEW", `The stated cause, "${facts.cause_of_loss}", could not be classified against the perils insured (${policy.perils.join(", ")}).`, causeEvidence);
  } else {
    const wanted = (config.causePerils[causeCategory] ?? []).map((p) => p.toLowerCase());
    const peril = policy.perils.find((p) => wanted.includes(p.toLowerCase()));
    // Exclusions are looked for in every statement of cause, including the
    // fire service's, because that is where "wear and tear" would be written.
    const causeStatements = pack.documents.flatMap((d) => d.fields.filter((f) => /cause/i.test(f.label)).map((f) => ({ d, f })));
    const excluded = policy.exclusions.flatMap((x) => causeStatements.filter(({ f }) => hasPhrase(f.value, x)).map(({ d, f }) => ({ x, d, f })));
    if (!peril) {
      add("CV-4", d4, "FAIL", `The cause is ${causeLabel(causeCategory)}, which is not among the perils insured (${policy.perils.join(", ")}).`, causeEvidence);
    } else if (excluded.length > 0) {
      add("CV-4", d4, "REVIEW", `${peril} is an insured peril, but a statement of cause uses wording that is also an exclusion: ${excluded.map((e) => `"${e.x}" in ${e.d.fileName}`).join("; ")}.`, [
        ...causeEvidence,
        ...excluded.map((e) => ({ document: e.d.fileName, locator: `line ${e.f.line}`, value: e.f.value })),
      ]);
    } else {
      add("CV-4", d4, "PASS", `${peril} is an insured peril and no statement of cause in the pack uses the wording of an exclusion.`, [
        ...causeEvidence,
        { document: policySource, locator: "perils insured", value: policy.perils.join(", ") },
      ]);
    }
  }

  // --- CV-5: notified in time --------------------------------------------------
  const d5 = `The loss must be notified within ${policy.notificationDays} days.`;
  if (!facts.date_of_loss || !facts.date_notified) {
    add("CV-5", d5, "NOT_RUN", "Either the date of loss or the date of notification is not stated.");
  } else {
    const days = daysBetween(facts.date_of_loss, facts.date_notified);
    const notifiedDoc = pack.documents.find((d) => d.kind === "fnol");
    const evidence: EvidenceRef[] = notifiedDoc ? [{ document: notifiedDoc.fileName, locator: "date of the notification", value: formatDate(facts.date_notified) }] : [];
    if (days < 0) add("CV-5", d5, "REVIEW", `The notification is dated ${formatDate(facts.date_notified)}, before the stated date of loss (${formatDate(facts.date_of_loss)}).`, evidence);
    else if (days > policy.notificationDays) add("CV-5", d5, "REVIEW", `Notified ${days} days after the loss — outside the ${policy.notificationDays} days the policy allows. Late notification is a matter for the adjuster; prejudice has to be considered before it is relied on.`, evidence);
    else add("CV-5", d5, "PASS", `Notified on ${formatDate(facts.date_notified)}, ${days} day(s) after the loss.`, evidence);
  }

  // --- Terms the risk was bound on --------------------------------------------
  const conditions = policy.conditions.map((c) => assessCondition(ctx, c));

  for (const c of conditions) {
    if (c.status === "Potential breach") {
      insights.push({
        kind: "concern",
        statement: `${c.conditionId} — imposed at binding to give effect to ${c.uwRules.map((r) => r.id).join(", ")} — appears not to have been complied with at the date of loss.`,
        evidence: c.evidence,
      });
    }
  }
  if (location) {
    insights.push({
      kind: "fact",
      statement: `Underwriting was shown ${location.ref ?? "this location"} at a total insured value of ${policy.currency} ${(location.tiv ?? 0).toLocaleString("en-GB")}, ${location.sprinklered === true ? "sprinklered" : location.sprinklered === false ? "not sprinklered" : "sprinkler status not stated"}.`,
      evidence: [locationEvidence(ctx, location, `TIV ${(location.tiv ?? 0).toLocaleString("en-GB")}`)],
    });
  }

  // --- Position ----------------------------------------------------------------
  let position: CoveragePosition;
  if (checks.some((c) => c.status === "FAIL") || conditions.some((c) => c.status === "Potential breach")) {
    position = "Coverage query — adjuster decision required";
  } else if (checks.some((c) => c.status === "NOT_RUN")) {
    position = "Cover could not be verified";
  } else if (checks.some((c) => c.status === "REVIEW") || conditions.some((c) => c.status !== "Evidenced" && c.status !== "Not applicable")) {
    position = "Cover apparent — conditions to be evidenced";
  } else {
    position = "Cover confirmed on the documents";
  }

  return { position, location, causeCategory, causeSource, checks, conditions, insights };
}
