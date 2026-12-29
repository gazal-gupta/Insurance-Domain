// Underwriting trigger points — where the claim tests what underwriting relied on.
//
// A risk is written on a set of assumptions: these locations, these values,
// this protection, this loss record, these controls, and these recommendations
// being dealt with. A claim is the first time any of them is checked against
// what actually happened. Each trigger asks one such question, names the
// underwriting rule it relates to, and shows the evidence from both files side
// by side — the claim pack and the underwriting submission.
//
// A trigger is not a coverage decision and not an allegation. It routes a
// question to the person who can answer it: claims technical, the underwriter,
// or both. Every one of them is a comparison done in code; a model is not asked
// whether an outstanding recommendation "relates to" a fire.

import {
  EvidenceRef,
  NtsContext,
  TriggerPoint,
  TriggerResult,
  UwRule,
} from "@/lib/claim-workbench/nts/types";
import { classifyCause, causeLabel } from "@/lib/claim-workbench/nts/cause";
import { connectionToLoss, locationEvidence, matchLocation } from "@/lib/claim-workbench/nts/coverage";
import { ruleOf } from "@/lib/claim-workbench/nts/underwriting-file";
import {
  findField,
  formatDate,
  hasPhrase,
  money,
  monthsBetween,
  normaliseRef,
  parseAmount,
  parseDate,
} from "@/lib/claim-workbench/nts/text";

export function runTriggers(ctx: NtsContext): TriggerResult {
  const { facts, uw, pack, config } = ctx;
  const policy = uw.policy;
  const cur = policy.currency;
  const rules = (...ids: string[]): UwRule[] => ids.map((id) => ruleOf(uw, id));
  const { location } = matchLocation(ctx);
  const triggers: TriggerPoint[] = [];
  const feedback: string[] = [];

  // --- UT-1: the location underwriting rated -----------------------------------
  {
    const description = "Is the loss at a location underwriting was shown and rated?";
    const claimEvidence: EvidenceRef[] = [];
    const locField = findField(pack.documents, ["loss location", "incident address", "premises"]);
    if (locField) claimEvidence.push({ document: locField.document.fileName, locator: `line ${locField.field.line}`, value: locField.field.value });

    if (uw.locations.length === 0 || (!facts.loss_location && !facts.location_ref)) {
      triggers.push({ id: "UT-1", title: "Loss location against the schedule", description, status: "NOT_ASSESSED", detail: "Either the Statement of Values could not be read or the claim does not state where the loss happened.", uwRules: rules("PR-1"), route: "Both", action: null, claimEvidence, underwritingEvidence: [] });
    } else if (!location) {
      triggers.push({
        id: "UT-1",
        title: "Loss location against the schedule",
        description,
        status: "TRIGGERED",
        detail: `The loss location is not among the ${uw.locations.length} location(s) on the Statement of Values. No value was declared for it and no premium was rated on it.`,
        uwRules: rules("PR-1"),
        route: "Both",
        action: "Claims technical: establish whether the location is insured at all. Underwriting: confirm whether the schedule was complete at binding.",
        claimEvidence,
        underwritingEvidence: [{ document: uw.sovFileName ?? "Statement of Values", locator: `${uw.locations.length} location row(s) read`, value: "no matching location" }],
      });
      feedback.push("A loss was notified at a location not on the Statement of Values — the schedule needs to be reconciled with the insured's estate before renewal.");
    } else {
      triggers.push({
        id: "UT-1",
        title: "Loss location against the schedule",
        description,
        status: "CLEAR",
        detail: `${location.ref ?? "The location"} is on the Statement of Values at a total insured value of ${money(location.tiv ?? 0, cur)}.`,
        uwRules: rules("PR-1"),
        route: "Both",
        action: null,
        claimEvidence,
        underwritingEvidence: [locationEvidence(ctx, location, location.address ?? "")],
      });
    }
  }

  // --- UT-2: a recommendation that was outstanding at binding -------------------
  {
    const description = "Does the loss arise from something the engineering survey had already recommended be put right?";
    const originField = findField(pack.documents, ["origin of loss", "area of origin"]);
    const claimEvidence: EvidenceRef[] = originField ? [{ document: originField.document.fileName, locator: `line ${originField.field.line}`, value: originField.field.value }] : [];
    const outstanding = uw.recommendations.filter((r) => {
      if (r.status !== "OUTSTANDING") return false;
      // A recommendation for a different surveyed premises says nothing about this loss.
      if (location?.ref && r.property && /\bLOC\w+/i.test(r.property)) return normaliseRef(r.property).includes(normaliseRef(location.ref));
      return true;
    });

    if (!uw.surveyFileName || !facts.origin_of_loss) {
      triggers.push({ id: "UT-2", title: "Loss against outstanding survey recommendations", description, status: "NOT_ASSESSED", detail: !uw.surveyFileName ? "No engineering report is on the underwriting file." : "The claim pack does not state where the loss originated.", uwRules: rules("MC-4", "RF-1"), route: "Both", action: null, claimEvidence, underwritingEvidence: [] });
    } else {
      const matched = outstanding
        .map((r) => ({ r, shared: connectionToLoss(r.text, facts.origin_of_loss) }))
        .filter((m) => m.shared.length >= config.triggers.recommendationMinOverlap);

      if (matched.length === 0) {
        triggers.push({
          id: "UT-2",
          title: "Loss against outstanding survey recommendations",
          description,
          status: "CLEAR",
          detail: `${outstanding.length} recommendation(s) were outstanding for this location at binding; none concerns the stated origin of the loss.`,
          uwRules: rules("MC-4", "RF-1"),
          route: "Both",
          action: null,
          claimEvidence,
          underwritingEvidence: outstanding.map((r) => r.evidence),
        });
      } else {
        const m = matched[0];
        // The term, if any, that underwriting imposed on the back of the same rule.
        const term = policy.conditions.find((c) => connectionToLoss(c.text, facts.origin_of_loss).length >= config.triggers.recommendationMinOverlap);
        triggers.push({
          id: "UT-2",
          title: "Loss against outstanding survey recommendations",
          description,
          status: "TRIGGERED",
          detail:
            `The loss is recorded as originating in "${facts.origin_of_loss}". Recommendation ${m.r.number} of the engineering survey — "${m.r.text}"${m.r.priority ? ` (priority ${m.r.priority}` : ""}${m.r.raised ? `${m.r.priority ? ", " : " ("}first raised ${m.r.raised})` : m.r.priority ? ")" : ""} — was outstanding when the risk was bound and concerns the same equipment (shared terms: ${m.shared.join(", ")}).` +
            (term ? ` Underwriting bound the risk subject to ${term.id}, which required the work to be completed${term.dueDate ? ` by ${formatDate(term.dueDate)}` : ""}.` : " No term requiring the work appears on the binding record."),
          uwRules: rules("MC-4", "RF-1"),
          route: "Both",
          action: term
            ? `Claims technical: consider ${term.id} and Insurance Act 2015 s.11 before any coverage position is communicated. Underwriting: the subjectivity was not closed out — review how outstanding subjectivities are tracked after binding.`
            : "Claims technical: no term was imposed, so the outstanding recommendation is unlikely to affect cover. Underwriting: review why a high-priority recommendation was accepted without a term.",
          claimEvidence,
          underwritingEvidence: [m.r.evidence],
        });
        feedback.push(
          `The loss arose from equipment that engineering recommendation ${m.r.number} had flagged${m.r.raised ? ` since ${m.r.raised}` : ""}.${term ? ` ${term.id} required it to be replaced${term.dueDate ? ` by ${formatDate(term.dueDate)}` : ""} and it was not — subjectivity follow-up after binding failed.` : " No term was imposed at binding."}`
        );
      }
    }
  }

  // --- UT-3: the protection underwriting gave credit for ------------------------
  {
    const description = "Did the fire protection underwriting relied on operate as declared?";
    const labels = config.triggers.protectionLabels;
    const read = (wanted: string[]) => findField(pack.documents, wanted, ["incident_report", "adjuster_report"]);
    const outcome = (value: string | undefined): "operated" | "failed" | "unknown" => {
      if (!value) return "unknown";
      // Failure wording first: "did not operate" contains "operate".
      if (config.triggers.protectionFailedValues.some((v) => hasPhrase(value, v))) return "failed";
      if (config.triggers.protectionOperatedValues.some((v) => hasPhrase(value, v))) return "operated";
      return "unknown";
    };

    const sprinkler = read(labels.sprinkler);
    const alarm = read(labels.alarm);
    const sprinklerOutcome = outcome(sprinkler?.field.value);
    const alarmOutcome = outcome(alarm?.field.value);
    const claimEvidence: EvidenceRef[] = [sprinkler, alarm]
      .filter((h): h is NonNullable<typeof h> => h != null)
      .map((h) => ({ document: h.document.fileName, locator: `line ${h.field.line}`, value: `${h.field.label}: ${h.field.value}` }));

    const declared = uw.declaredControls.filter((c) => hasPhrase(c.text, "sprinkler") || hasPhrase(c.text, "fire monitoring") || hasPhrase(c.text, "fire alarm"));
    const underwritingEvidence: EvidenceRef[] = [
      ...(location ? [locationEvidence(ctx, location, `Sprinklered: ${location.sprinklered === true ? "Yes" : location.sprinklered === false ? "No" : "not stated"}`)] : []),
      ...declared.map((c) => c.evidence),
    ];

    const reliedOnSprinklers = location?.sprinklered === true;
    const failures: string[] = [];
    if (reliedOnSprinklers && sprinklerOutcome === "failed") failures.push(`sprinklers: "${sprinkler?.field.value}"`);
    if (alarmOutcome === "failed") failures.push(`fire alarm: "${alarm?.field.value}"`);

    if (failures.length > 0) {
      triggers.push({
        id: "UT-3",
        title: "Fire protection at the loss",
        description,
        status: "TRIGGERED",
        detail: `Underwriting rated the location as protected, but the incident record shows otherwise — ${failures.join("; ")}.`,
        uwRules: rules("MC-1", "MC-2"),
        route: "Both",
        action: "Claims technical: establish why the protection did not operate and whether the maintenance term was complied with. Underwriting: the Protection Systems credit given at binding was not borne out.",
        claimEvidence,
        underwritingEvidence,
      });
      feedback.push(`Fire protection credited at binding did not operate at the loss (${failures.join("; ")}).`);
    } else if (sprinklerOutcome === "unknown" && alarmOutcome === "unknown") {
      triggers.push({ id: "UT-3", title: "Fire protection at the loss", description, status: "NOT_ASSESSED", detail: "No document in the pack records how the sprinklers or the fire alarm behaved.", uwRules: rules("MC-1", "MC-2"), route: "Both", action: null, claimEvidence, underwritingEvidence });
    } else {
      triggers.push({
        id: "UT-3",
        title: "Fire protection at the loss",
        description,
        status: "CLEAR",
        detail: `The incident record is consistent with what underwriting was told: ${[sprinkler ? `sprinklers "${sprinkler.field.value}"` : null, alarm ? `fire alarm "${alarm.field.value}"` : null].filter(Boolean).join("; ")}.`,
        uwRules: rules("MC-1", "MC-2"),
        route: "Both",
        action: null,
        claimEvidence,
        underwritingEvidence,
      });
    }
  }

  // --- UT-4: the values underwriting was shown ----------------------------------
  {
    const description = "Were the values declared to underwriting adequate against the value at risk on the day of the loss?";
    const shortfalls: { label: string; declared: number; atRisk: number; evidence: EvidenceRef }[] = [];
    let anyStated = false;
    if (location) {
      const declaredFor = { buildings: location.buildingValue, contents: location.contentsValue, business_interruption: location.businessInterruption } as const;
      for (const key of Object.keys(declaredFor) as (keyof typeof declaredFor)[]) {
        const hit = findField(pack.documents, config.quantum.valueAtRiskLabels[key] ?? []);
        const atRisk = hit ? parseAmount(hit.field.value) : null;
        const declared = declaredFor[key];
        if (!hit || atRisk == null || declared == null) continue;
        anyStated = true;
        if (atRisk > declared) {
          shortfalls.push({ label: key.replace(/_/g, " "), declared, atRisk, evidence: { document: hit.document.fileName, locator: `line ${hit.field.line}`, value: hit.field.value } });
        }
      }
    }

    if (!location || !anyStated) {
      triggers.push({ id: "UT-4", title: "Declared values against value at risk", description, status: "NOT_ASSESSED", detail: !location ? "The loss location was not matched to the schedule." : "The claim pack states no value at risk for any section.", uwRules: rules("PR-1"), route: "Both", action: null, claimEvidence: [], underwritingEvidence: [] });
    } else if (shortfalls.length === 0) {
      triggers.push({ id: "UT-4", title: "Declared values against value at risk", description, status: "CLEAR", detail: "Every value at risk stated in the pack is within the value declared on the Statement of Values.", uwRules: rules("PR-1"), route: "Both", action: null, claimEvidence: [], underwritingEvidence: [locationEvidence(ctx, location, `TIV ${money(location.tiv ?? 0, cur)}`)] });
    } else {
      triggers.push({
        id: "UT-4",
        title: "Declared values against value at risk",
        description,
        status: "TRIGGERED",
        detail: shortfalls.map((s) => `${s.label}: declared ${money(s.declared, cur)}, at risk ${money(s.atRisk, cur)} — ${((s.declared / s.atRisk) * 100).toFixed(1)}% insured, a shortfall of ${money(s.atRisk - s.declared, cur)}`).join("; ") + ". The premium was rated on the declared figure.",
        uwRules: rules("PR-1"),
        route: "Both",
        action: "Claims technical: apply average where the policy provides for it. Underwriting: require a revaluation of the schedule — one location under-declared suggests the rest should be tested.",
        claimEvidence: shortfalls.map((s) => s.evidence),
        underwritingEvidence: shortfalls.map((s) => locationEvidence(ctx, location, `${s.label} declared at ${money(s.declared, cur)}`)),
      });
      feedback.push(`Declared values at ${location.ref ?? "the loss location"} were short of the value at risk (${shortfalls.map((s) => `${s.label} ${((s.declared / s.atRisk) * 100).toFixed(0)}% insured`).join(", ")}) — revalue the schedule before renewal.`);
    }
  }

  // --- UT-5: the loss record underwriting priced --------------------------------
  {
    const description = "Is this a repeat of a loss already on the record underwriting priced?";
    const causeCategory = classifyCause(facts.cause_of_loss, config);
    const lossDate = facts.date_of_loss;
    if (!lossDate || !uw.lossRunFileName) {
      triggers.push({ id: "UT-5", title: "Repeat loss and loss history", description, status: "NOT_ASSESSED", detail: !uw.lossRunFileName ? "No loss run is on the underwriting file." : "The date of loss is not stated.", uwRules: rules("LH-4", "AD-4"), route: "Underwriting feedback", action: null, claimEvidence: [], underwritingEvidence: [] });
    } else {
      const windowStart = `${Number(lossDate.slice(0, 4)) - config.triggers.lossHistoryYears}${lossDate.slice(4)}`;
      const inWindow = uw.priorLosses.filter((l) => l.dateOfLoss && l.dateOfLoss >= windowStart && l.dateOfLoss < lossDate);
      const lossEvidence = (l: (typeof inWindow)[number]): EvidenceRef => ({
        document: uw.lossRunFileName as string,
        locator: `row ${l.row}`,
        value: `${l.claimRef ?? "(no ref)"} — ${formatDate(l.dateOfLoss)}, ${l.cause ?? "cause not stated"}, ${l.location ?? "location not stated"}, incurred ${money(l.incurred ?? 0, cur)}, ${l.status}`,
      });

      // Same place: the loss run's own location wording must appear in the schedule address.
      const repeats = inWindow.filter(
        (l) => l.location && location?.address && hasPhrase(location.address, l.location) && causeCategory != null && classifyCause(l.cause, config) === causeCategory
      );
      const large = inWindow.filter((l) => (l.incurred ?? 0) > config.triggers.largeLossThreshold);

      if (repeats.length > 0) {
        const open = repeats.filter((l) => /open/i.test(l.status));
        triggers.push({
          id: "UT-5",
          title: "Repeat loss and loss history",
          description,
          status: "TRIGGERED",
          detail:
            `${repeats.length} earlier ${causeLabel(causeCategory)} loss(es) at the same location in the ${config.triggers.lossHistoryYears} years before this one: ${repeats.map((l) => `${l.claimRef} on ${formatDate(l.dateOfLoss)} (${l.description ?? "no description"}), incurred ${money(l.incurred ?? 0, cur)}, ${l.status}`).join("; ")}.` +
            ` With this claim there are ${large.length + 1} losses over ${money(config.triggers.largeLossThreshold, cur)} in the window.` +
            (open.length > 0 ? ` ${open.map((l) => l.claimRef).join(", ")} was still open when the risk was bound.` : ""),
          uwRules: rules("LH-4", "AD-4"),
          route: "Both",
          action: "Claims technical: establish whether the earlier loss was fully reinstated, and whether any part of this claim overlaps with it. Underwriting: AD-4 turns on risk improvement between events — on this evidence there was none at the point of origin.",
          claimEvidence: [],
          underwritingEvidence: repeats.map(lossEvidence),
        });
        feedback.push(`Second ${causeLabel(causeCategory)} loss at ${location?.ref ?? "this location"} within ${config.triggers.lossHistoryYears} years; ${large.length + 1} losses over ${money(config.triggers.largeLossThreshold, cur)} in the window engage AD-4 at renewal.`);
      } else {
        triggers.push({
          id: "UT-5",
          title: "Repeat loss and loss history",
          description,
          status: "CLEAR",
          detail: `${inWindow.length} loss(es) on the record in the ${config.triggers.lossHistoryYears} years before this one; none is a ${causeLabel(causeCategory)} loss at the same location.`,
          uwRules: rules("LH-4", "AD-4"),
          route: "Underwriting feedback",
          action: null,
          claimEvidence: [],
          underwritingEvidence: large.map(lossEvidence),
        });
      }
    }
  }

  // --- UT-6: what the applicant declared ----------------------------------------
  for (const [i, check] of Array.from(config.triggers.representationChecks.entries())) {
    const id = config.triggers.representationChecks.length > 1 ? `UT-6.${i + 1}` : "UT-6";
    const title = `Application representation — ${check.title.toLowerCase()}`;
    const description = "Do the claim documents bear out a risk control the applicant declared?";
    const declared = uw.declaredControls.find((c) => hasPhrase(c.text, check.applicationPhrase));
    const hit = findField(pack.documents, check.claimLabels);
    const lastDone = hit ? parseDate(hit.field.value) : null;
    const claimEvidence: EvidenceRef[] = hit ? [{ document: hit.document.fileName, locator: `line ${hit.field.line}`, value: `${hit.field.label}: ${hit.field.value}` }] : [];
    const underwritingEvidence = declared ? [declared.evidence] : [];
    const uwRules = rules(...check.uwRules);

    if (!declared || !lastDone || !facts.date_of_loss) {
      triggers.push({
        id, title, description, status: "NOT_ASSESSED",
        detail: !declared ? `The application does not declare "${check.applicationPhrase}".` : !lastDone ? "The claim pack does not record when this control was last exercised." : "The date of loss is not stated.",
        uwRules, route: "Both", action: null, claimEvidence, underwritingEvidence,
      });
      continue;
    }

    const age = monthsBetween(lastDone, facts.date_of_loss);
    if (age > check.maxAgeMonths) {
      triggers.push({
        id, title, description, status: "TRIGGERED",
        detail:
          `The application declares "${declared.text}". The claim documents record the last one on ${formatDate(lastDone)} — ${age} months before the loss, against the ${check.maxAgeMonths} the declaration implies. ` +
          `Note what this is and is not: ${check.uwRules.join(", ")} itself may still be met, so this is not a rule failure; it is a declared control that the documents do not bear out, which goes to the fair presentation of the risk (Insurance Act 2015, s.3).`,
        uwRules,
        route: "Both",
        action: "Claims technical: obtain the inspection records before forming any view — a remedy for a qualifying breach of fair presentation depends on what the underwriter would have done, which is evidence only the underwriter can give. Underwriting: record what difference the true position would have made to terms.",
        claimEvidence,
        underwritingEvidence,
      });
      feedback.push(`The application declared "${declared.text}"; the last recorded one was ${age} months before the loss. Verify declared controls at renewal rather than accepting them as stated.`);
    } else {
      triggers.push({
        id, title, description, status: "CLEAR",
        detail: `The application declares "${declared.text}" and the claim documents record the last one on ${formatDate(lastDone)}, ${age} month(s) before the loss.`,
        uwRules, route: "Both", action: null, claimEvidence, underwritingEvidence,
      });
    }
  }

  return {
    triggers,
    triggeredCount: triggers.filter((t) => t.status === "TRIGGERED").length,
    underwritingFeedback: feedback,
  };
}
