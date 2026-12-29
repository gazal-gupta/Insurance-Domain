import type { BordereauBasis, Finding } from "../binders/types";
import { fileFinding, money, rowFinding } from "./findings";
import type { NormalisedTable } from "./mapping";
import { numberOf, textOf } from "./mapping";

// Agent 8 — Claims↔Risk Reconciliation & Leakage. Deterministic.
//
// Set reconciliation between two files. A claim with no matching risk is a
// factual absence, not a judgement, and the answer must not change between runs
// of the same pair of files.
//
// The basis guard at the top is not defensive padding. On a cumulative claims
// bordereau, paid-to-date is a running total: adding months double-counts every
// prior period, and a risk reference recurring each month is correct rather
// than duplicated. Running the movement checks against a cumulative file
// produces confident, wrong numbers — so the agent refuses instead.

export interface ReconciliationResult {
  findings: Finding[];
  claimsMatched: number;
  claimsOrphaned: number;
  totalIncurred: number | null;
  notAssessed: string[];
}

export function reconcile(
  claims: NormalisedTable,
  risks: NormalisedTable,
  claimsBasis: BordereauBasis,
  claimsSheet: string
): ReconciliationResult {
  const findings: Finding[] = [];
  const notAssessed: string[] = [];

  if (claimsBasis === "unknown") {
    findings.push(
      fileFinding({
        type: "reconciliation",
        severity: "critical",
        ruleId: "RC-BASIS-UNKNOWN",
        message:
          "The claims bordereau's basis could not be determined from its headers. Movement and incurred figures were NOT computed: " +
          "summing a cumulative file double-counts every prior period, and treating a recurring claim reference as a duplicate " +
          "condemns a correct file. Confirm the basis with the coverholder.",
      })
    );
    notAssessed.push("Incurred totals were not computed because the claims basis is unknown.");
  }

  // Index the risk file once. Certificate reference is the join key both
  // bordereaux are required to carry.
  const riskByRef = new Map<string, { sumInsured: number | null; inception: string | null; expiry: string | null }>();
  for (const row of risks.rows) {
    const ref = textOf(row, "CR0029");
    if (!ref) continue;
    riskByRef.set(ref, {
      sumInsured: numberOf(row, "CR0052"),
      inception: textOf(row, "CR0030"),
      expiry: textOf(row, "CR0031"),
    });
  }

  let claimsMatched = 0;
  let claimsOrphaned = 0;
  let totalIncurred = 0;
  const incurredComputable = claimsBasis === "incremental";

  for (const row of claims.rows) {
    const claimRef = textOf(row, "CR0104");
    const certRef = textOf(row, "CR0029");
    const paid = numberOf(row, "CR0126");
    const reserve = numberOf(row, "CR0130");
    const lossDate = textOf(row, "CR0119");

    const incurred = (paid ?? 0) + (reserve ?? 0);
    if (incurredComputable) totalIncurred += incurred;

    if (!certRef) {
      findings.push(
        rowFinding({
          type: "reconciliation",
          severity: "major",
          ruleId: "RC-NO-CERT-REF",
          message: `Claim ${claimRef ?? "(unreferenced)"} carries no certificate reference, so it cannot be matched to a risk.`,
          sheet: claimsSheet,
          row,
          fieldId: "CR0104",
        })
      );
      claimsOrphaned += 1;
      continue;
    }

    const risk = riskByRef.get(certRef);
    if (!risk) {
      // The classic delegated-authority leakage finding: a claim is being paid
      // on a risk the carrier was never told about.
      findings.push(
        rowFinding({
          type: "reconciliation",
          severity: "critical",
          ruleId: "RC-ORPHAN-CLAIM",
          message: `Claim ${claimRef ?? "(unreferenced)"} is against certificate ${certRef}, which does not appear in the risk bordereau. A claim is being handled on a risk that was never reported.`,
          sheet: claimsSheet,
          row,
          fieldId: "CR0029",
        })
      );
      claimsOrphaned += 1;
      continue;
    }

    claimsMatched += 1;

    if (risk.sumInsured !== null && incurred > risk.sumInsured) {
      findings.push(
        rowFinding({
          type: "reconciliation",
          severity: "critical",
          ruleId: "RC-EXCEEDS-SUM-INSURED",
          message: `Claim ${claimRef ?? ""} incurred ${money(incurred)} (paid ${money(paid ?? 0)} plus reserve ${money(reserve ?? 0)}) exceeds the ${money(risk.sumInsured)} sum insured reported for certificate ${certRef}.`,
          sheet: claimsSheet,
          row,
          fieldId: "CR0130",
        })
      );
    }

    if (lossDate && risk.inception && lossDate < risk.inception) {
      findings.push(
        rowFinding({
          type: "reconciliation",
          severity: "critical",
          ruleId: "RC-LOSS-BEFORE-INCEPTION",
          message: `Claim ${claimRef ?? ""} has a date of loss of ${lossDate}, before certificate ${certRef} incepted on ${risk.inception}.`,
          sheet: claimsSheet,
          row,
          fieldId: "CR0119",
        })
      );
    }

    if (lossDate && risk.expiry && lossDate > risk.expiry) {
      findings.push(
        rowFinding({
          type: "reconciliation",
          severity: "critical",
          ruleId: "RC-LOSS-AFTER-EXPIRY",
          message: `Claim ${claimRef ?? ""} has a date of loss of ${lossDate}, after certificate ${certRef} expired on ${risk.expiry}.`,
          sheet: claimsSheet,
          row,
          fieldId: "CR0119",
        })
      );
    }
  }

  return {
    findings,
    claimsMatched,
    claimsOrphaned,
    totalIncurred: incurredComputable ? totalIncurred : null,
    notAssessed,
  };
}
