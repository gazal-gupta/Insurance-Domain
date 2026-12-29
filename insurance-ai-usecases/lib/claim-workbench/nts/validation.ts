// Cross-document validation — is this claim pack decision-ready?
//
// Every rule here is a comparison between things already read from the
// documents: the same policy number in each, the same date of loss, an estimate
// whose lines add up to the total it declares. None of it is judgement, so none
// of it goes to a model — a model asked to reconcile an estimate against its
// own total produces a confident, plausible, wrong answer.
//
// Each rule returns pass, fail or not-applicable with the values it compared,
// so a finding can be checked by opening the two documents it names.

import {
  ClaimDocument,
  CompletenessVerdict,
  EvidenceRef,
  MissingDocument,
  NtsContext,
  ValidationFinding,
  ValidationResult,
} from "@/lib/claim-workbench/nts/types";
import { classifyCause } from "@/lib/claim-workbench/nts/cause";
import { kindLabel } from "@/lib/claim-workbench/nts/intake";
import {
  findAllFields,
  money,
  normaliseName,
  normaliseRef,
  parseAmount,
  parseDate,
  sameAddress,
  formatDate,
} from "@/lib/claim-workbench/nts/text";

function ev(document: ClaimDocument, line: number, value: string): EvidenceRef {
  return { document: document.fileName, locator: `line ${line}`, value };
}

function finding(
  rule_id: string,
  rule_text: string,
  severity: ValidationFinding["severity"],
  status: ValidationFinding["status"],
  detail: string,
  evidence: EvidenceRef[] = []
): ValidationFinding {
  return { rule_id, rule_text, severity, status, detail, evidence };
}

/** Compares one fact across every document that states it. */
function consistency(
  ctx: NtsContext,
  rule_id: string,
  rule_text: string,
  severity: ValidationFinding["severity"],
  labels: string[],
  normalise: (v: string) => string,
  what: string,
  expected?: { value: string; source: string }
): ValidationFinding {
  const hits = findAllFields(ctx.pack.documents, labels);
  const evidence = hits.map((h) => ev(h.document, h.field.line, h.field.value));
  if (expected) evidence.push({ document: expected.source, locator: "binding record", value: expected.value });

  if (hits.length === 0) {
    return finding(rule_id, rule_text, severity, "not_applicable", `No document in the pack states the ${what}.`);
  }

  const distinct = new Map<string, string>();
  for (const h of hits) {
    const key = normalise(h.field.value);
    if (key && !distinct.has(key)) distinct.set(key, h.field.value);
  }
  if (expected) {
    const key = normalise(expected.value);
    if (key && !distinct.has(key)) distinct.set(key, expected.value);
  }

  if (distinct.size <= 1) {
    return finding(
      rule_id,
      rule_text,
      severity,
      "pass",
      `The ${what} is the same in all ${hits.length} document(s) that state it${expected ? " and matches the policy" : ""}: ${hits[0].field.value}.`,
      evidence
    );
  }
  return finding(
    rule_id,
    rule_text,
    severity,
    "fail",
    `The ${what} differs between documents: ${Array.from(distinct.values()).map((v) => `"${v}"`).join(" vs ")}.`,
    evidence
  );
}

export function runValidation(ctx: NtsContext): ValidationResult {
  const { pack, config, facts, uw } = ctx;
  const cur = uw.policy.currency;
  const findings: ValidationFinding[] = [];

  // --- VC001: required documents ---------------------------------------------
  const causeCategory = classifyCause(facts.cause_of_loss, config);
  const present = new Set(pack.documents.map((d) => d.kind));
  const missingDocuments: MissingDocument[] = [];
  for (const req of config.requiredDocuments) {
    if (req.requiredForCauses && (!causeCategory || !req.requiredForCauses.includes(causeCategory))) continue;
    if (!present.has(req.kind)) missingDocuments.push({ kind: req.kind, label: req.label, critical: req.critical, why: req.why });
  }
  const rule1 = "Every document the claim needs must be in the pack.";
  findings.push(
    missingDocuments.length === 0
      ? finding("VC001", rule1, "critical", "pass", `All required documents are present: ${pack.documents.filter((d) => d.kind !== "unknown").map((d) => kindLabel(d.kind)).join(", ")}.`)
      : finding(
          "VC001",
          rule1,
          missingDocuments.some((m) => m.critical) ? "critical" : "major",
          "fail",
          `Missing: ${missingDocuments.map((m) => `${m.label}${m.critical ? " (critical)" : ""}`).join("; ")}.`
        )
  );

  // --- VC002-VC005: the same fact in every document ---------------------------
  findings.push(
    consistency(
      ctx,
      "VC002",
      "The policy number must be the same in every document and must be the policy being claimed under.",
      "critical",
      ["policy number", "policy no"],
      normaliseRef,
      "policy number",
      { value: uw.policy.policyNumber, source: `Policy ${uw.policy.policyNumber}` }
    )
  );
  findings.push(
    consistency(
      ctx,
      "VC003",
      "The insured named in the claim must be the insured named on the policy.",
      "major",
      ["insured", "policyholder"],
      normaliseName,
      "insured name",
      { value: uw.policy.insuredName, source: `Policy ${uw.policy.policyNumber}` }
    )
  );
  findings.push(
    consistency(
      ctx,
      "VC004",
      "The date of loss must be the same in every document that states it.",
      "critical",
      ["date of loss", "loss date", "date of incident"],
      (v) => parseDate(v) ?? v.trim().toLowerCase(),
      "date of loss"
    )
  );

  const locationHits = findAllFields(pack.documents, ["loss location", "incident address", "premises"]);
  const rule5 = "The loss location must be the same premises in every document that states it.";
  if (locationHits.length < 2) {
    findings.push(finding("VC005", rule5, "major", "not_applicable", "Fewer than two documents state the loss location, so there is nothing to compare."));
  } else {
    const first = locationHits[0];
    const different = locationHits.filter((h) => !sameAddress(first.field.value, h.field.value));
    findings.push(
      different.length === 0
        ? finding("VC005", rule5, "major", "pass", `All ${locationHits.length} document(s) give the same loss location: ${first.field.value}.`, locationHits.map((h) => ev(h.document, h.field.line, h.field.value)))
        : finding(
            "VC005",
            rule5,
            "major",
            "fail",
            `${different.length} document(s) give a different loss location from "${first.field.value}": ${different.map((h) => `"${h.field.value}" (${h.document.fileName})`).join("; ")}.`,
            locationHits.map((h) => ev(h.document, h.field.line, h.field.value))
          )
    );
  }

  // --- VC006-VC008: the estimate ---------------------------------------------
  const est = pack.estimate;
  const rule6 = "The estimate's line items must add up to the total it declares.";
  const rule7 = "No line item may be claimed twice.";
  const rule8 = "Every line item must be allocated to a section of the policy.";

  if (!est) {
    for (const [id, text] of [["VC006", rule6], ["VC007", rule7], ["VC008", rule8]] as const) {
      findings.push(finding(id, text, "major", "not_applicable", "No itemised estimate was supplied."));
    }
  } else {
    // Duplicates: the same description and amount appearing again.
    const seen = new Map<string, number>();
    const duplicates: { row: number; of: number; description: string; amount: number }[] = [];
    for (const line of est.lines) {
      const key = `${line.description.trim().toLowerCase().replace(/\s+/g, " ")}|${line.amount}`;
      const firstRow = seen.get(key);
      if (firstRow != null) duplicates.push({ row: line.row, of: firstRow, description: line.description, amount: line.amount });
      else seen.set(key, line.row);
    }
    const duplicateTotal = duplicates.reduce((s, d) => s + d.amount, 0);

    if (!est.declaredTotal) {
      findings.push(finding("VC006", rule6, "major", "not_applicable", `The estimate declares no total; its ${est.lines.length} line(s) sum to ${money(est.computedTotal, cur)}.`));
    } else {
      const gap = est.computedTotal - est.declaredTotal.value;
      const tolerance = (config.validation.totalTolerancePct / 100) * est.declaredTotal.value;
      const evidence: EvidenceRef[] = [
        { document: est.fileName, locator: est.declaredTotal.locator, value: money(est.declaredTotal.value, cur) },
        { document: est.fileName, locator: `sheet ${est.sheetName}, ${est.lines.length} line items summed`, value: money(est.computedTotal, cur) },
      ];
      if (Math.abs(gap) <= tolerance) {
        findings.push(finding("VC006", rule6, "major", "pass", `The ${est.lines.length} line items sum to ${money(est.computedTotal, cur)}, matching the declared total.`, evidence));
      } else {
        const explained =
          duplicates.length > 0 && Math.abs(gap - duplicateTotal) <= tolerance
            ? ` The difference equals the duplicated line(s) found under VC007, which suggests the declared total is right and the duplicate is a keying error.`
            : "";
        findings.push(
          finding(
            "VC006",
            rule6,
            "major",
            "fail",
            `The line items sum to ${money(est.computedTotal, cur)} but the estimate declares ${money(est.declaredTotal.value, cur)} — a difference of ${money(Math.abs(gap), cur)}.${explained}`,
            evidence
          )
        );
      }
    }

    findings.push(
      duplicates.length === 0
        ? finding("VC007", rule7, "major", "pass", "No line item appears more than once.")
        : finding(
            "VC007",
            rule7,
            "major",
            "fail",
            `${duplicates.length} line(s) repeat an earlier line with the same description and amount, totalling ${money(duplicateTotal, cur)}: ${duplicates.map((d) => `row ${d.row} repeats row ${d.of} ("${d.description}", ${money(d.amount, cur)})`).join("; ")}.`,
            duplicates.flatMap((d) => [
              { document: est.fileName, locator: `sheet ${est.sheetName}, row ${d.of}`, value: `${d.description} — ${money(d.amount, cur)}` },
              { document: est.fileName, locator: `sheet ${est.sheetName}, row ${d.row}`, value: `${d.description} — ${money(d.amount, cur)}` },
            ])
          )
    );

    const unallocated = est.lines.filter((l) => l.section == null);
    findings.push(
      unallocated.length === 0
        ? finding("VC008", rule8, "major", "pass", `All ${est.lines.length} line items are allocated to a policy section.`)
        : finding(
            "VC008",
            rule8,
            "major",
            "fail",
            `${unallocated.length} line(s) totalling ${money(unallocated.reduce((s, l) => s + l.amount, 0), cur)} carry no section or one that is not on the policy: ${unallocated.map((l) => `row ${l.row} ("${l.description}"${l.sectionRaw ? `, section "${l.sectionRaw}"` : ", no section"})`).join("; ")}.`,
            unallocated.map((l) => ({ document: est.fileName, locator: `sheet ${est.sheetName}, row ${l.row}`, value: `${l.description} — ${money(l.amount, cur)}` }))
          )
    );
  }

  // --- VC009: what was notified against what was itemised ---------------------
  const rule9 = "The loss figure given at notification should be in line with the itemised estimate.";
  const notified = findAllFields(pack.documents, ["estimated loss", "estimate of loss"])[0];
  const notifiedAmount = notified ? parseAmount(notified.field.value) : null;
  const itemised = est ? est.declaredTotal?.value ?? est.computedTotal : null;
  if (notifiedAmount == null || itemised == null || itemised === 0) {
    findings.push(finding("VC009", rule9, "minor", "not_applicable", "Either no figure was given at notification or no estimate was supplied."));
  } else {
    const diffPct = (Math.abs(notifiedAmount - itemised) / itemised) * 100;
    const evidence = [ev(notified.document, notified.field.line, notified.field.value)];
    findings.push(
      diffPct <= config.validation.notifiedEstimateTolerancePct
        ? finding("VC009", rule9, "minor", "pass", `Notified at ${money(notifiedAmount, cur)}; itemised at ${money(itemised, cur)} — within ${config.validation.notifiedEstimateTolerancePct}%.`, evidence)
        : finding("VC009", rule9, "minor", "fail", `Notified at ${money(notifiedAmount, cur)} but itemised at ${money(itemised, cur)} — ${diffPct.toFixed(1)}% apart.`, evidence)
    );
  }

  // --- Required facts ---------------------------------------------------------
  const missingFields = config.requiredFields
    .filter(({ field }) => {
      const v = facts[field];
      return v == null || v === "";
    })
    .map(({ label }) => label);

  const failed = findings.filter((f) => f.status === "fail");
  const counts = {
    critical: failed.filter((f) => f.severity === "critical").length,
    major: failed.filter((f) => f.severity === "major").length,
    minor: failed.filter((f) => f.severity === "minor").length,
    passed: findings.filter((f) => f.status === "pass").length,
    notApplicable: findings.filter((f) => f.status === "not_applicable").length,
  };

  // Conflicting beats incomplete: documents that contradict each other on the
  // policy or the date cannot be fixed by sending more of them.
  const conflicting = failed.some((f) => ["VC002", "VC004"].includes(f.rule_id));
  let verdict: CompletenessVerdict;
  if (conflicting) verdict = "Conflicting";
  else if (missingDocuments.length > 0 || missingFields.length > 0) verdict = "Incomplete";
  else if (counts.critical + counts.major > 0 || pack.needsReview.length > 0) verdict = "Needs human review";
  else verdict = "Complete";

  const dataQualityScore = Math.max(
    0,
    100 - counts.critical * 25 - counts.major * 10 - counts.minor * 3 - missingFields.length * 5 - pack.needsReview.length * 5
  );

  return { verdict, findings, missingDocuments, missingFields, dataQualityScore, counts };
}

/** Kept here so the dossier and the information request describe a date the same way. */
export { formatDate };
