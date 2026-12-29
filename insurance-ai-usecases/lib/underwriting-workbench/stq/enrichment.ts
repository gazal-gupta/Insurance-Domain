// Enrichment — what we know about this risk that the broker did not send us.
//
// Three sources, and the difference between them is the whole point:
//
//   internal_book        our own prior decisions on this applicant. Real.
//   submission_document  facts parsed out of a document in the pack. Real.
//   simulated_file       peril ratings from a file shipped with the demo. NOT real.
//   live_service         a hazard or data API. There is no such integration here.
//
// A peril rating from a file and one from a modelling service look identical on
// screen. So every fact carries its source kind, the dossier counts them, and
// anything simulated says so wherever it appears. Getting this wrong is how a
// POC ends up quoted in a board paper as evidence of a capability nobody built.

import {
  EnrichedFact,
  EnrichmentResult,
  EnrichmentSourceKind,
  StqContext,
} from "@/lib/underwriting-workbench/stq/types";
import { InternalHistory } from "@/lib/underwriting-workbench/agents/internal-history";

function money(n: number): string {
  return n.toLocaleString("en-GB", { maximumFractionDigits: 0 });
}

export function runEnrichment(ctx: StqContext, internalHistory: InternalHistory | null): EnrichmentResult {
  const facts: EnrichedFact[] = [];

  // --- Our own book --------------------------------------------------------
  if (internalHistory && internalHistory.priorCount > 0) {
    facts.push({
      label: "Previous submissions from this applicant",
      value: `${internalHistory.priorCount} prior submission(s)${internalHistory.priorDeclineCount > 0 ? `, including ${internalHistory.priorDeclineCount} decline(s)` : ""}`,
      sourceKind: "internal_book",
      source: "uw_submissions (our own book)",
      simulated: false,
      evidence: internalHistory.notes.map((n) => ({
        document: "internal book",
        locator: "prior submission",
        value: n,
      })),
      underwritingRelevance:
        internalHistory.priorDeclineCount > 0
          ? "This applicant has been declined before. Read the prior rationale before spending time on this submission."
          : "Prior submissions give a basis for comparison on pricing and terms.",
    });
  }

  // --- Facts parsed out of the pack ---------------------------------------
  const survey = ctx.intake?.surveyReports ?? [];
  for (const r of survey) {
    const outstanding = r.recommendations.filter((x) => x.status === "outstanding" || x.status === "in_progress");
    facts.push({
      label: `Risk engineering position${r.propertyRef ? ` — ${r.propertyRef}` : ""}`,
      value: `${r.overallGrade ?? "grade not stated"}; ${outstanding.length} outstanding recommendation(s)${r.inspectionDate ? `; inspected ${r.inspectionDate}` : ""}`,
      sourceKind: "submission_document",
      source: r.fileName,
      simulated: false,
      evidence: outstanding.slice(0, 4).map((x) => ({
        document: r.fileName,
        locator: `${x.ref}${x.priority !== "unstated" ? ` · ${x.priority} priority` : ""}`,
        value: x.text,
      })),
      underwritingRelevance:
        outstanding.length > 0
          ? "Outstanding engineering recommendations are a referral trigger under the appetite guidelines."
          : "The surveyor's actions are all closed, which supports the risk-control position.",
    });
  }

  const fin = ctx.intake?.financials ?? [];
  for (const f of fin) {
    if (!f.revenue) continue;
    const margin =
      f.ebitda && f.revenue.value > 0 ? Math.round((f.ebitda.value / f.revenue.value) * 1000) / 10 : null;
    facts.push({
      label: "Financial profile",
      value: `Revenue ${f.revenue.raw}${f.periodLabel ? ` (${f.periodLabel})` : ""}${margin != null ? `, EBITDA margin ${margin}%` : ""}${f.revenueGrowthPct != null ? `, growth ${f.revenueGrowthPct}%` : ""}`,
      sourceKind: "submission_document",
      source: f.fileName,
      simulated: false,
      evidence: [
        { document: f.fileName, locator: f.revenue.label, value: f.revenue.raw },
        ...(f.ebitda ? [{ document: f.fileName, locator: f.ebitda.label, value: f.ebitda.raw }] : []),
      ],
      underwritingRelevance:
        "Sizes the risk and sense-checks the declared business-interruption values against the turnover they derive from.",
    });
  }

  // --- Simulated peril data ------------------------------------------------
  const external = ctx.externalRisk;
  if (external && external.locations.length > 0) {
    const perils = new Set<string>();
    for (const rec of external.locations) {
      for (const k of Object.keys(rec)) if (k !== "location_id") perils.add(k.replace(/_/g, " "));
    }
    facts.push({
      label: "Per-location peril ratings",
      value: `${external.locations.length} location(s) rated for ${Array.from(perils).join(", ")}`,
      sourceKind: "simulated_file",
      source: external.fileName,
      simulated: true,
      evidence: [
        {
          document: external.fileName,
          locator: "supplied with the submission pack",
          value: "simulated enrichment data — not a hazard modelling service",
        },
      ],
      underwritingRelevance:
        "Drives the peril concentration view. Because the ratings are simulated, treat any conclusion drawn from them as illustrative rather than as a modelled position.",
    });
  }

  const counts = facts.reduce(
    (acc, f) => {
      acc[f.sourceKind] += 1;
      return acc;
    },
    { internal_book: 0, submission_document: 0, simulated_file: 0, live_service: 0 } as Record<
      EnrichmentSourceKind,
      number
    >
  );

  return { facts, counts, noLiveExternalData: counts.live_service === 0 };
}

/** Compact shape for the agents, with the simulated flag preserved. */
export function enrichmentForAgents(result: EnrichmentResult): Record<string, unknown> | null {
  if (result.facts.length === 0) return null;
  return {
    facts: result.facts.map((f) => ({
      label: f.label,
      value: f.value,
      source: f.source,
      simulated: f.simulated,
      relevance: f.underwritingRelevance,
    })),
    no_live_external_data: result.noLiveExternalData,
    note: "Anything marked simulated came from a file shipped with the demo, not from an external service. Do not describe it as verified or externally sourced.",
  };
}

export { money as formatEnrichmentMoney };
