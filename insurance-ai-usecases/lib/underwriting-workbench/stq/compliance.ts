// Compliance checks.
//
// The one section of the dossier that invites more trust than it can carry. A
// green "sanctions: PASS" reads as a cleared name, and an underwriter who takes
// it that way is relying on something this does not do. So every check states
// its source, how current that source was, and what it does **not** cover —
// those limits travel with the finding rather than living in documentation.
//
// All deterministic. Screening a name against a register is a lookup, and a
// model asked to do it will produce a confident, fluent, occasionally invented
// answer — about the one question here with criminal consequences.

import {
  ComplianceCheck,
  ComplianceResult,
  ComplianceStatus,
  EvidenceRef,
  StqContext,
} from "@/lib/underwriting-workbench/stq/types";
import {
  findExact,
  loadSanctionsList,
  SanctionsList,
  SanctionsListStale,
  SanctionsListUnavailable,
  MAX_LIST_AGE_DAYS,
} from "@/lib/bordereaux-workbench/screening/uksl";

function money(n: number): string {
  return n.toLocaleString("en-GB", { maximumFractionDigits: 0 });
}

/**
 * Sanctions screening against the UK Sanctions List — the real
 * register, shared with UC5, not a mock.
 *
 * Exact normalised-name matching only. That is a floor: real screening needs
 * alias handling, fuzzy scoring and beneficial-ownership lookup, and a clean
 * result here does not mean a name is clear. Saying so on the check is the
 * difference between a useful control and a misleading one.
 */
function sanctionsCheck(
  ctx: StqContext,
  checkedAt: string,
  loadRegister: () => SanctionsList
): ComplianceCheck {
  const base = {
    id: "C001",
    description:
      "The insured must be screened against the UK Sanctions List of financial sanctions targets.",
    checkedAt,
    limitations: [
      "Exact normalised-name matching only — no alias, transliteration or fuzzy matching.",
      "Screens the named insured only; directors, parent companies and beneficial owners are not screened.",
      "A clean result is not a cleared name. It is one check against one register.",
    ],
  };

  const name = ctx.extraction.applicant_name;
  if (!name) {
    return {
      ...base,
      status: "NOT_RUN",
      detail: "No insured name was extracted, so there was nothing to screen.",
      source: "UK Sanctions List",
      sourceAsAt: null,
      evidence: [],
    };
  }

  try {
    const list = loadRegister();
    const hits = findExact(name, list);
    const evidence: EvidenceRef[] = hits.map((t) => ({
      document: "UK Sanctions List",
      locator: `group ${t.uniqueId} · ${t.regime}`,
      value: `${t.name}${t.country ? ` (${t.country})` : ""}`,
    }));

    if (hits.length > 0) {
      return {
        ...base,
        status: "FAIL",
        detail: `"${name}" matches ${hits.length} entry(ies) on the UK Sanctions List. This must be resolved by compliance before any further underwriting work — do not quote.`,
        source: "UK Sanctions List",
        sourceAsAt: list.publishedIso ?? list.fetchedIso.slice(0, 10),
        evidence,
      };
    }

    return {
      ...base,
      status: "PASS",
      detail: `No exact match for "${name}" among ${list.targets.length.toLocaleString("en-GB")} targets on the UK Sanctions List published ${list.publishedIso ?? list.fetchedIso.slice(0, 10)} (${list.ageDays} days old).`,
      source: "UK Sanctions List",
      sourceAsAt: list.publishedIso ?? list.fetchedIso.slice(0, 10),
      evidence: [],
    };
  } catch (err) {
    // A stale or absent list is reported as NOT_RUN, never as a pass. A
    // screening agent that silently uses a stale list produces a clean report
    // that means nothing, which is worse than no screening at all.
    const reason =
      err instanceof SanctionsListStale
        ? `The UK Sanctions List on disk is older than the ${MAX_LIST_AGE_DAYS}-day limit and was refused. Refresh it with: npm run fetch:sanctions`
        : err instanceof SanctionsListUnavailable
          ? "The UK Sanctions List is not present. Fetch it with: npm run fetch:sanctions"
          : `The UK Sanctions List could not be read: ${String(err)}`;
    return {
      ...base,
      status: "NOT_RUN",
      detail: `${reason} This submission has NOT been screened.`,
      source: "UK Sanctions List",
      sourceAsAt: null,
      evidence: [],
    };
  }
}

/** Restricted geography, from the line's configured list. */
function geographyCheck(ctx: StqContext, checkedAt: string): ComplianceCheck {
  const restricted = ctx.config.compliance.restrictedCountries;
  const base = {
    id: "C002",
    description: "No insured location may sit in a country this line is not permitted to write.",
    checkedAt,
    source: `${ctx.line.label} restricted-territory list (POC example, not an insurer's licensing position)`,
    sourceAsAt: null,
    limitations: [
      "Matches country names as written on the schedule; it does not resolve a location to a jurisdiction.",
      "Licensing, tax and regulatory permissions are not modelled.",
    ],
  };

  const schedule = ctx.intake?.schedules[0];
  // A cargo declaration's lanes are checked too: a transit through a
  // restricted territory is the same breach as a location in one, and the
  // routing cell is where it shows.
  const decl = ctx.intake?.cargoDeclarations?.[0];
  const transits = decl?.transits ?? [];
  if ((!schedule || schedule.locations.length === 0) && transits.length === 0) {
    return {
      ...base,
      status: "NOT_RUN",
      detail: "No schedule of locations was supplied, so territory could not be checked.",
      evidence: [],
    };
  }

  const touches = (text: string | null) => restricted.some((c) => (text ?? "").toLowerCase().includes(c.toLowerCase()));
  const hits = (schedule?.locations ?? []).filter((l) => touches(l.address));
  const laneHits = transits.filter((t) => [t.origin, t.destination, ...t.via].some((p) => touches(p)));

  if (hits.length > 0 || laneHits.length > 0) {
    return {
      ...base,
      description: transits.length > 0 ? "No insured location or transit lane may touch a country this line is not permitted to write." : base.description,
      status: "FAIL",
      detail: [
        hits.length > 0 ? `${hits.length} location(s) sit in a restricted territory` : null,
        laneHits.length > 0 ? `${laneHits.length} transit lane(s) pass through a restricted territory` : null,
      ]
        .filter(Boolean)
        .join("; ") + ` (${restricted.join(", ")}).`,
      evidence: [
        ...hits.slice(0, 6).map((l) => ({
          document: schedule!.fileName,
          locator: `location ${l.ref ?? "(no ref)"}`,
          value: l.address ?? "(no address)",
        })),
        ...laneHits.slice(0, 6).map((t) => ({
          document: decl!.fileName,
          locator: t.locator,
          value: [t.origin, ...t.via, t.destination].filter(Boolean).join(" → "),
        })),
      ],
    };
  }

  const parts = [
    schedule && schedule.locations.length > 0 ? `${schedule.locations.length} location(s)` : null,
    transits.length > 0 ? `${transits.length} transit lane(s)` : null,
  ].filter(Boolean);
  return {
    ...base,
    description: transits.length > 0 ? "No insured location or transit lane may touch a country this line is not permitted to write." : base.description,
    status: "PASS",
    detail: `None of the ${parts.join(" or ")} touch a restricted territory${restricted.length > 0 ? ` (${restricted.join(", ")})` : ""}.`,
    evidence: [],
  };
}

/**
 * Underwriting authority. Not a regulatory control — an internal one — but it
 * belongs here because it is the check that decides whether the person reading
 * this dossier is allowed to bind what it describes.
 */
function authorityCheck(
  ctx: StqContext,
  checkedAt: string,
  indicativePremium: number | null,
  totalTiv: number | null
): ComplianceCheck {
  const { premiumAuthorityLimit, tivAuthorityLimit } = ctx.config.compliance;
  const base = {
    id: "C003",
    description:
      "The risk must sit within the desk's delegated underwriting authority for premium and total insured value.",
    checkedAt,
    source: `${ctx.line.label} authority matrix (POC example, not an insurer's actual delegation)`,
    sourceAsAt: null,
    limitations: [
      "Premium and TIV only. Individual authority, class endorsements and referral matrices are not modelled.",
    ],
  };

  const breaches: string[] = [];
  const evidence: EvidenceRef[] = [];

  if (indicativePremium != null && indicativePremium > premiumAuthorityLimit) {
    breaches.push(
      `indicative premium ${money(indicativePremium)} exceeds the ${money(premiumAuthorityLimit)} desk limit`
    );
    evidence.push({ document: "pricing", locator: "indicative premium", value: money(indicativePremium) });
  }
  if (totalTiv != null && totalTiv > tivAuthorityLimit) {
    breaches.push(`total insured value ${money(totalTiv)} exceeds the ${money(tivAuthorityLimit)} desk limit`);
    evidence.push({ document: "schedule of values", locator: "total insured value", value: money(totalTiv) });
  }

  if (indicativePremium == null && totalTiv == null) {
    return {
      ...base,
      status: "NOT_RUN",
      detail: "Neither an indicative premium nor a total insured value was available to test against authority.",
      evidence: [],
    };
  }

  if (breaches.length > 0) {
    return {
      ...base,
      status: "REVIEW",
      detail: `Outside desk authority: ${breaches.join("; ")}. A senior underwriter must approve before terms are offered.`,
      evidence,
    };
  }

  return {
    ...base,
    status: "PASS",
    detail: `Within desk authority${indicativePremium != null ? ` (premium ${money(indicativePremium)} of ${money(premiumAuthorityLimit)})` : ""}${totalTiv != null ? `${indicativePremium != null ? "," : " ("}TIV ${money(totalTiv)} of ${money(tivAuthorityLimit)})` : ""}.`,
    evidence: [],
  };
}

/** Disclosure: material facts the submission is required to state. */
function disclosureCheck(ctx: StqContext, checkedAt: string): ComplianceCheck {
  const base = {
    id: "C004",
    description:
      "The submission must disclose prior losses, so the presentation of risk can be assessed as fair.",
    checkedAt,
    source: "Insurance Act 2015 fair presentation duty (POC interpretation, not legal advice)",
    sourceAsAt: null,
    limitations: [
      "Tests only whether a loss record is present, not whether the presentation is complete or accurate.",
      "Non-disclosure can only be established against facts the insured actually held.",
    ],
  };

  const hasLossRun = (ctx.intake?.lossRuns.length ?? 0) > 0;
  const declaredLosses = ctx.extraction.prior_losses.length;

  if (hasLossRun) {
    const run = ctx.intake!.lossRuns[0];
    return {
      ...base,
      status: "PASS",
      detail: `A loss record covering ${run.summary.years.length} year(s) was supplied with ${run.summary.claimCount} claim(s).`,
      evidence: [
        { document: run.fileName, locator: `${run.summary.claimCount} claim rows`, value: `${run.summary.years.join(", ")}` },
      ],
    };
  }

  if (declaredLosses > 0) {
    return {
      ...base,
      status: "REVIEW",
      detail: `${declaredLosses} prior loss(es) are described in the submission but no loss record was supplied to verify them. The presentation cannot be assessed as fair on narrative alone.`,
      evidence: [],
    };
  }

  return {
    ...base,
    status: "REVIEW",
    detail: "No loss record was supplied and no prior losses were declared. A nil-claims declaration should be obtained in writing.",
    evidence: [],
  };
}

const RANK: Record<ComplianceStatus, number> = { PASS: 0, NOT_RUN: 1, REVIEW: 2, FAIL: 3 };

export function runCompliance(
  ctx: StqContext,
  opts: {
    indicativePremium?: number | null;
    totalTiv?: number | null;
    /**
     * How to obtain the register. Defaults to reading it from disk.
     *
     * The *source* is injected rather than a loaded value, so a test can
     * reproduce an unavailable or stale register deterministically. Asserting
     * on the register's absence instead — by simply not providing one — passes
     * locally and fails in CI, which fetches the real list before running.
     */
    loadRegister?: () => SanctionsList;
  } = {}
): ComplianceResult {
  const checkedAt = new Date().toISOString();

  const checks: ComplianceCheck[] = [
    sanctionsCheck(ctx, checkedAt, opts.loadRegister ?? (() => loadSanctionsList())),
    geographyCheck(ctx, checkedAt),
    authorityCheck(ctx, checkedAt, opts.indicativePremium ?? null, opts.totalTiv ?? null),
    disclosureCheck(ctx, checkedAt),
  ];

  // Worst status wins. A NOT_RUN outranks a PASS deliberately: an overall PASS
  // covering a check that never ran is exactly the misleading green tick this
  // section exists to avoid.
  const overall = checks.reduce<ComplianceStatus>(
    (worst, c) => (RANK[c.status] > RANK[worst] ? c.status : worst),
    "PASS"
  );

  return {
    overall,
    checks,
    incomplete: checks.some((c) => c.status === "NOT_RUN"),
  };
}
