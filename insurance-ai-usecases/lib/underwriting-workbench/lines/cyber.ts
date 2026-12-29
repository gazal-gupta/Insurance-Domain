import { LineConfig, ExtractionOutput, MatchedEvidence } from "@/lib/underwriting-workbench/lines/types";
import { lossHistoryAnchor } from "@/lib/underwriting-workbench/agents/anchored-scores";
import { loadTextFile, loadJsonFile } from "@/lib/underwriting-workbench/rules";
import { tokenize, jaccard, anyTokenOverlap } from "@/lib/underwriting-workbench/utils/text-match";

export interface KevEntry {
  cve_id: string;
  vendor: string;
  product: string;
  vulnerability_name: string;
  date_added: string;
  known_ransomware_use: boolean;
}

function matchEvidence(extraction: ExtractionOutput, corpus: unknown[]): MatchedEvidence[] {
  const kevSnapshot = corpus as KevEntry[];
  const candidates: (MatchedEvidence & { score: number })[] = [];

  for (const fact of extraction.key_facts) {
    const factTokens = tokenize(`${fact.label} ${fact.value}`);
    const factLabel = `${fact.label}${fact.value ? ` (${fact.value})` : ""}`;

    for (const kev of kevSnapshot) {
      const vendorMatch = anyTokenOverlap(tokenize(kev.vendor), factTokens);
      // Require both vendor AND product token overlap — vendor overlap
      // alone is too loose for generic vendors (e.g. every "Microsoft" KEV
      // entry would match a submission mentioning "Microsoft 365").
      const productMatch = anyTokenOverlap(tokenize(kev.product), factTokens);
      if (!vendorMatch || !productMatch) continue;

      const score = jaccard(factTokens, tokenize(`${kev.vendor} ${kev.product}`));
      if (score <= 0) continue;

      candidates.push({
        id: kev.cve_id,
        label: kev.cve_id,
        detail: `${kev.vendor} ${kev.product} — ${kev.vulnerability_name}, added to CISA KEV ${kev.date_added}`,
        severity_flag: kev.known_ransomware_use,
        matched_key_fact: factLabel,
        relevance_rationale: kev.known_ransomware_use
          ? `Matches "${factLabel}" — ${kev.vulnerability_name} (${kev.cve_id}), with confirmed ransomware exploitation.`
          : `Matches "${factLabel}" — ${kev.vulnerability_name} (${kev.cve_id}).`,
        score,
      });
    }
  }

  candidates.sort((a, b) => b.score - a.score || (b.severity_flag ? 1 : 0));
  const seen = new Set<string>();
  const top: MatchedEvidence[] = [];
  for (const c of candidates) {
    if (seen.has(c.id)) continue;
    seen.add(c.id);
    // c is MatchedEvidence & { score }; pushing the whole object is fine —
    // the extra `score` field is harmless on a typed (non-literal) value.
    top.push(c);
    if (top.length >= 8) break;
  }
  return top;
}

// AD-5 requires *total* absence of MFA everywhere (guidelines: "combination
// of MC-1 total absence, not partial") — a small local model can conflate a
// partial MFA gap with total absence. Cross-check against risk_factors_present.
function sanitizeAdRules(extraction: ExtractionOutput, triggeredAdRules: string[]): string[] {
  const hasAnyMfaPresent = extraction.risk_factors_present.some((c) => /mfa|multi-factor/i.test(c));
  if (hasAnyMfaPresent) return triggeredAdRules.filter((r) => r !== "AD-5");
  return triggeredAdRules;
}

function classifyIndustry(industry: string | null): string {
  const t = (industry ?? "").toLowerCase();
  if (/hospital|health|clinic|medical|care/.test(t)) return "healthcare";
  if (/msp|managed service|it service|technology service/.test(t)) return "msp";
  if (/bank|financial|payment|fintech|insur/.test(t)) return "financial";
  if (/utilit|energy|infrastructure|manufactur|industrial|ot\b/.test(t)) return "critical_infra";
  return "general";
}

export const cyberLine: LineConfig = {
  id: "cyber",
  label: "Cyber",
  shortLabel: "Cyber",
  accentColor: "#0891B2",
  isFullyWired: true,

  extractionPromptGuidance: `Cyber-specific guidance:
- key_facts: every distinct technology vendor/product in the applicant's stack (firewalls, VPN gateways, email security, EDR, cloud platforms, OS versions). Use a label like "Fortinet FortiOS SSL-VPN" and a value like the version if stated, else "present".
- risk_factors_present / absent / unknown: control names such as "MFA on privileged accounts", "EDR", "offline backups", "email security gateway", "PAM", "incident response plan", "network segmentation", "vendor risk program", "security awareness training".`,

  loadEvidenceCorpus: () => loadJsonFile<KevEntry[]>("cyber/cisa_kev_snapshot.json"),
  matchEvidence,
  evidencePanelLabel: "Threat Intelligence (CISA KEV match)",

  dimensions: {
    control_posture: { label: "Control Posture", weight: 0.3, maxPriceLoad: 0.6 },
    technology_risk: { label: "Technology Risk", weight: 0.25, maxPriceLoad: 0.5 },
    threat_exposure: { label: "Threat Exposure", weight: 0.2, maxPriceLoad: 0.4 },
    claims_history: { label: "Claims History", weight: 0.1, maxPriceLoad: 0.3 },
    sector_risk: { label: "Sector Risk", weight: 0.1, maxPriceLoad: 0.2 },
    data_sensitivity: { label: "Data Sensitivity", weight: 0.05, maxPriceLoad: 0.15 },
  },
  loadAppetiteGuidelines: () => loadTextFile("cyber/appetite_guidelines.txt"),
  sanitizeAdRules,
  // Claims history is the one cyber dimension a loss run answers directly.
  scoreAnchors: { claims_history: lossHistoryAnchor },

  classifyIndustry,
  stqAuthorityLimit: 40000,
  baseRateTable: {
    //                    <$10M   $10-50M  $50-250M  >$250M
    healthcare:        [ 18000,  42000,   95000,    210000],
    msp:               [ 15000,  36000,   82000,    180000],
    financial:         [ 20000,  48000,   110000,   240000],
    critical_infra:    [ 22000,  52000,   118000,   260000],
    general:           [ 9000,   22000,   52000,    120000],
  },

  demoScenarios: [
    {
      id: "carepoint-decline",
      label: "CarePoint Health Network (auto-decline)",
      expectedDecision: "Decline",
      submissionText: `Company: CarePoint Health Network
Industry: Regional hospital system, 4 acute-care facilities
Employees: 2,400
Annual revenue: $310M

Submission notes from broker:
CarePoint experienced a ransomware incident 7 months ago affecting patient record systems across
two facilities; the incident is not fully remediated and no re-assessment has been completed. They
have not implemented multi-factor authentication anywhere in the environment, including for domain
admin and EHR administrator accounts. Backups are performed to on-premise disk only — there is no
offline or immutable backup copy. Their technology stack includes several internet-facing servers
still running Windows Server 2012 for legacy lab equipment integration, past end of vendor support,
with no network segmentation from the rest of the hospital network. They use Fortinet FortiOS
SSL-VPN (version 6.4) for remote clinician access, Citrix NetScaler ADC for the patient portal, and
Microsoft Exchange Server on-premise for email. EDR is deployed on approximately 60% of endpoints;
rollout to the remaining devices, mostly biomedical devices, has stalled. No incident response plan
has been tested in the last two years. They process PHI for all patients (protected health
information) and hold cyber liability limits of $10M requested.`,
    },
    {
      id: "brightframe-accept",
      label: "Brightframe Analytics (clean Accept)",
      expectedDecision: "Accept",
      submissionText: `Company: Brightframe Analytics
Industry: B2B SaaS, data analytics platform for retail clients
Employees: 180
Annual revenue: $28M

Submission notes from broker:
Brightframe is a cloud-native SaaS company running entirely on AWS with modern IAM using
documented least-privilege roles for all engineering and admin access. Multi-factor authentication
is enforced for all remote access and all privileged/admin accounts, including AWS root and
production database access. CrowdStrike EDR is deployed across 100% of endpoints and servers.
Immutable, offline (S3 Object Lock) backups are maintained and disaster-recovery restores were
tested successfully four months ago. Email runs on Google Workspace with an additional email
security gateway (Proofpoint) providing attachment sandboxing and link rewriting. Patch management
SLA for critical/high CVSS vulnerabilities on internet-facing systems is 14 days, tracked and met
for the last 12 months. Privileged Access Management is enforced via AWS IAM Identity Center with
just-in-time elevation for production access. Incident response plan was tabletop-tested 3 months
ago with the full engineering leadership team. A formal vendor risk management program reviews all
third parties with data access annually. Security awareness training, including quarterly phishing
simulations, is mandatory for all staff. No prior cyber losses. No PHI; the platform processes
aggregated retail sales data (B2B, no consumer PII beyond employee records). Requesting $5M limits.`,
    },
    {
      id: "meridian-refer",
      label: "Meridian Logistics Group (Refer)",
      expectedDecision: "Refer",
      submissionText: `Company: Meridian Logistics Group
Industry: Freight and warehousing logistics provider
Employees: 650
Annual revenue: $95M

Submission notes from broker:
Meridian has multi-factor authentication enforced for VPN remote access but not yet extended to
several legacy on-premise admin consoles used by the warehouse management system team — this
rollout is in progress and expected to complete within two quarters. EDR (SentinelOne) is deployed
across 92% of endpoints, with a handful of warehouse handheld scanner terminals still pending
enrollment. They maintain both on-premise and cloud backups, tested successfully within the last 12
months, meeting the offline/immutable backup requirement. Patch management for internet-facing
systems generally follows a 45-day SLA, slightly outside the 30-day target for critical/high CVSS
findings. Their technology stack includes Ivanti Connect Secure for remote access (version not
specified by IT), Cisco IOS XE switches for core networking, and Microsoft 365 for email with
built-in security features but no dedicated sandboxing gateway. One prior cyber incident 18 months
ago — a business email compromise resulting in a $60K fraudulent wire transfer — was fully
remediated with additional financial controls implemented afterward. Incident response plan exists
and was reviewed internally (not a live tabletop) 10 months ago. Vendor risk management covers major
carriers and software vendors but is not yet formalized for smaller subcontractors. No PHI; some
customer PII (shipping addresses, contact details) under 200,000 records. Requesting $8M limits.`,
    },
  ],
};
