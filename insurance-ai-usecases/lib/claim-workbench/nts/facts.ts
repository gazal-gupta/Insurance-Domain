// Claim facts — from labelled document fields, with or without a model.
//
// The identifying facts of a claim (policy number, date of loss, location) are
// almost always written as labelled lines somewhere in the pack. Those are read
// here in code. When a model is available it reads the prose as well, and the
// two are merged with a fixed precedence: a labelled field beats the model's
// reading of the same fact. A date typed next to "Date of Loss:" is not
// something to hand to a model for a second opinion.
//
// With no model at all, the labelled fields alone still give a usable set of
// facts, which is what lets every deterministic step run.

import { ClaimDocKind, ClaimFacts, ClaimPack, NtsConfig } from "@/lib/claim-workbench/nts/types";
import { findAllFields, findField, parseAmount, parseDate } from "@/lib/claim-workbench/nts/text";

/** Documents in the order their statements are preferred for a headline fact. */
const PREFERENCE: ClaimDocKind[] = ["fnol", "adjuster_report", "incident_report"];

function firstValue(pack: ClaimPack, labels: string[]): string | null {
  for (const kind of PREFERENCE) {
    const hit = findField(pack.documents, labels, [kind]);
    if (hit) return hit.field.value;
  }
  return null;
}

export function buildDeterministicFacts(pack: ClaimPack, config: NtsConfig): ClaimFacts {
  const insured = firstValue(pack, ["insured", "policyholder"]);
  const policyNumber = firstValue(pack, ["policy number", "policy no", "policy ref"]);
  const dateOfLoss = parseDate(firstValue(pack, ["date of loss", "loss date", "date of incident"]));
  const lossLocation = firstValue(pack, ["loss location", "incident address", "premises"]);
  const locationRef = firstValue(pack, ["location id", "location ref"]);
  const cause = firstValue(pack, ["cause of loss", "supposed cause", "incident type"]);
  const origin = firstValue(pack, ["origin of loss", "area of origin"]);
  const estimated = parseAmount(firstValue(pack, ["estimated loss", "estimate of loss"]));

  // The notification date is the date on the notification itself.
  const fnolDate = findField(pack.documents, ["date"], ["fnol"]);
  const dateNotified = fnolDate && /^date$/i.test(fnolDate.field.label) ? parseDate(fnolDate.field.value) : null;

  const thirdParties: string[] = [];
  for (const hit of findAllFields(pack.documents, config.controls.thirdPartyLabels)) {
    if (!thirdParties.includes(hit.field.value)) thirdParties.push(hit.field.value);
  }

  const key_facts: ClaimFacts["key_facts"] = [];
  const add = (label: string, value: string | null) => {
    if (value) key_facts.push({ label, value });
  };
  add("Insured", insured);
  add("Policy number", policyNumber);
  add("Loss location", lossLocation);
  add("Location ID", locationRef);
  add("Cause of loss", cause);
  add("Origin of loss", origin);
  if (estimated != null) add("Estimated loss (as notified)", estimated.toLocaleString("en-GB"));

  const missing_info = config.requiredFields
    .filter(({ field }) => {
      const v = { insured_name: insured, policy_number: policyNumber, date_of_loss: dateOfLoss, loss_location: lossLocation, cause_of_loss: cause }[
        field as string
      ];
      return v == null || v === "";
    })
    .map(({ label }) => label);

  return {
    insured_name: insured,
    policy_number: policyNumber,
    date_of_loss: dateOfLoss,
    date_notified: dateNotified,
    loss_location: lossLocation,
    location_ref: locationRef,
    cause_of_loss: cause,
    origin_of_loss: origin,
    estimated_loss: estimated,
    third_parties: thirdParties,
    key_facts,
    missing_info,
    // Labelled fields are read exactly, but only the labelled ones are read:
    // confidence reflects coverage of the required facts, not interpretation.
    extraction_confidence: Math.round(((config.requiredFields.length - missing_info.length) / Math.max(config.requiredFields.length, 1)) * 100),
    source: "document_fields",
  };
}

/** What the model returns; narrower than ClaimFacts because the rest is ours to set. */
export interface ModelFacts {
  insured_name: string | null;
  policy_number: string | null;
  date_of_loss: string | null;
  date_notified: string | null;
  loss_location: string | null;
  cause_of_loss: string | null;
  origin_of_loss: string | null;
  estimated_loss: number | null;
  third_parties: string[];
  key_facts: { label: string; value: string }[];
  missing_info: string[];
  extraction_confidence: number;
}

/**
 * Labelled fields win where they exist. The model contributes what only prose
 * carries — additional key facts, gaps it noticed, third parties named in a
 * narrative — and fills identifying facts only where no label supplied one.
 */
export function mergeFacts(model: ModelFacts, fields: ClaimFacts): ClaimFacts {
  const thirdParties = [...fields.third_parties];
  for (const t of model.third_parties) {
    if (t && !thirdParties.some((x) => x.toLowerCase() === t.toLowerCase())) thirdParties.push(t);
  }

  const keyFacts = [...fields.key_facts];
  for (const f of model.key_facts) {
    if (!keyFacts.some((k) => k.label.toLowerCase() === f.label.toLowerCase())) keyFacts.push(f);
  }

  const merged: ClaimFacts = {
    insured_name: fields.insured_name ?? model.insured_name,
    policy_number: fields.policy_number ?? model.policy_number,
    date_of_loss: fields.date_of_loss ?? parseDate(model.date_of_loss),
    date_notified: fields.date_notified ?? parseDate(model.date_notified),
    loss_location: fields.loss_location ?? model.loss_location,
    location_ref: fields.location_ref,
    cause_of_loss: fields.cause_of_loss ?? model.cause_of_loss,
    origin_of_loss: fields.origin_of_loss ?? model.origin_of_loss,
    estimated_loss: fields.estimated_loss ?? model.estimated_loss,
    third_parties: thirdParties,
    key_facts: keyFacts,
    missing_info: model.missing_info,
    extraction_confidence: model.extraction_confidence,
    source: "model",
  };
  return merged;
}
