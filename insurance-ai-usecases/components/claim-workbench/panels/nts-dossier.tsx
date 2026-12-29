"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, ChevronDown, CircleDashed, FileText, Gauge, Link2, Scale, ShieldAlert, Timer } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  CheckStatus,
  ClaimDossier,
  DerivedInsight,
  EvidenceRef,
  SettlementPackage,
  TriggerPoint,
  UwRule,
} from "@/lib/claim-workbench/nts/types";

// The dossier's job is to be arguable. Every finding shows the document and
// line it came from — and, for anything that touches cover, the underwriting
// rule and the underwriting document it is being measured against.

export function fmtMoney(n: number | null | undefined, currency = ""): string {
  if (n == null) return "—";
  return `${currency ? `${currency} ` : ""}${Math.round(n).toLocaleString("en-GB")}`;
}

function fmtDate(iso: string | null): string {
  if (!iso) return "not stated";
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

const TONE: Record<string, string> = {
  PASS: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  CLEAR: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Evidenced: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  pass: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  GREEN: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  REVIEW: "bg-amber-50 text-amber-900 ring-amber-200",
  AMBER: "bg-amber-50 text-amber-900 ring-amber-200",
  "Not evidenced": "bg-amber-50 text-amber-900 ring-amber-200",
  FAIL: "bg-red-50 text-red-800 ring-red-200",
  fail: "bg-red-50 text-red-800 ring-red-200",
  RED: "bg-red-50 text-red-800 ring-red-200",
  TRIGGERED: "bg-red-50 text-red-800 ring-red-200",
  "Potential breach": "bg-red-50 text-red-800 ring-red-200",
};

export function Pill({ value, className }: { value: string; className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset", TONE[value] ?? "bg-slate-100 text-slate-700 ring-slate-200", className)}>
      {value.replace(/_/g, " ")}
    </span>
  );
}

function Section({ title, subtitle, icon, children, defaultOpen = true }: { title: string; subtitle?: string; icon?: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left" aria-expanded={open}>
        <div className="flex items-start gap-2.5">
          {icon && <span className="mt-0.5 text-[#0A7A8C]">{icon}</span>}
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
          </div>
        </div>
        <ChevronDown className={cn("mt-1 size-4 shrink-0 text-slate-400 transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {open && <div className="border-t border-slate-100 px-4 py-3">{children}</div>}
    </section>
  );
}

function Evidence({ items, label }: { items: EvidenceRef[]; label?: string }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-1.5">
      {label && <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>}
      <ul className="mt-0.5 space-y-0.5">
        {items.map((e, i) => (
          <li key={i} className="text-[11px] leading-snug text-slate-500">
            <span className="font-medium text-slate-600">{e.document}</span> · {e.locator}
            {e.value && <span className="text-slate-500"> — “{e.value}”</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Rules({ rules }: { rules: UwRule[] }) {
  if (rules.length === 0) return null;
  return (
    <ul className="mt-1.5 space-y-1">
      {rules.map((r) => (
        <li key={r.id} className="rounded-md bg-slate-50 px-2 py-1 text-[11px] leading-snug text-slate-600">
          <span className="mr-1.5 rounded bg-[#0D2B54] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">{r.id}</span>
          {r.text}
        </li>
      ))}
    </ul>
  );
}

function Insights({ items }: { items: DerivedInsight[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="mt-3 space-y-2">
      {items.map((x, i) => (
        <li key={i} className={cn("rounded-md border-l-2 px-3 py-1.5", x.kind === "concern" ? "border-amber-400 bg-amber-50/50" : "border-slate-300 bg-slate-50")}>
          <p className="text-xs text-slate-700">{x.statement}</p>
          <Evidence items={x.evidence} />
        </li>
      ))}
    </ul>
  );
}

function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-900">{value}</p>
      {hint && <p className="text-[11px] text-slate-500">{hint}</p>}
    </div>
  );
}

function CheckRow({ id, status, description, detail, evidence, children }: { id: string; status: CheckStatus | string; description: string; detail: string; evidence: EvidenceRef[]; children?: React.ReactNode }) {
  return (
    <li className="py-2.5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-slate-800">
          <span className="mr-1.5 font-mono text-[11px] text-slate-400">{id}</span>
          {description}
        </p>
        <Pill value={status} />
      </div>
      <p className="mt-1 text-xs leading-relaxed text-slate-600">{detail}</p>
      <Evidence items={evidence} />
      {children}
    </li>
  );
}

function TriggerCard({ t }: { t: TriggerPoint }) {
  return (
    <li className={cn("rounded-lg border p-3", t.status === "TRIGGERED" ? "border-red-200 bg-red-50/30" : "border-slate-200")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-900">
            <span className="mr-1.5 font-mono text-[11px] text-slate-400">{t.id}</span>
            {t.title}
          </p>
          <p className="text-[11px] italic text-slate-500">{t.description}</p>
        </div>
        <Pill value={t.status} />
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{t.detail}</p>
      <Rules rules={t.uwRules} />
      {(t.claimEvidence.length > 0 || t.underwritingEvidence.length > 0) && (
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <div className="rounded-md bg-white px-2 py-1 ring-1 ring-slate-100">
            <Evidence items={t.claimEvidence} label="Claim pack" />
            {t.claimEvidence.length === 0 && <p className="text-[11px] text-slate-400">No claim-side document.</p>}
          </div>
          <div className="rounded-md bg-white px-2 py-1 ring-1 ring-slate-100">
            <Evidence items={t.underwritingEvidence} label="Underwriting file" />
            {t.underwritingEvidence.length === 0 && <p className="text-[11px] text-slate-400">No underwriting-side document.</p>}
          </div>
        </div>
      )}
      {t.action && (
        <p className="mt-2 rounded-md bg-[#0D2B54]/5 px-2 py-1.5 text-[11px] leading-snug text-slate-700">
          <span className="font-semibold text-[#0D2B54]">Routes to: {t.route}.</span> {t.action}
        </p>
      )}
    </li>
  );
}

export function NtsDossier({ dossier, settlement }: { dossier: ClaimDossier; settlement: SettlementPackage | null }) {
  const s = dossier.executiveSummary;
  const cur = s.currency;
  const policy = dossier.underwritingFile.policy;
  const q = dossier.quantum;
  const rec = s.recommendation;
  const recTone =
    rec.status === "SETTLEMENT_READY" ? "border-emerald-300 bg-emerald-50" : rec.status === "COVERAGE_QUERY" ? "border-red-300 bg-red-50" : "border-amber-300 bg-amber-50";

  return (
    <div className="space-y-4">
      {/* Recommendation */}
      <div className={cn("rounded-xl border p-4", recTone)}>
        <div className="flex flex-wrap items-center gap-2">
          <Pill value={rec.status} className="bg-white" />
          <Pill value={s.triageBand} />
          <span className="text-xs text-slate-600">{s.track}</span>
          <span className="ml-auto text-[11px] text-slate-500">State: {dossier.state.replace(/_/g, " ")}</span>
        </div>
        <p className="mt-2 text-sm font-semibold text-slate-900">{rec.headline}</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-700">
          {rec.reasons.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
        <p className="mt-3 text-[11px] text-slate-500">A recommendation says who has to act next. It is not a coverage decision — those are recorded by a named person in the gates below.</p>
      </div>

      {dossier.completeness === "deterministic_only" && (
        <div className="flex gap-2 rounded-lg border border-slate-300 bg-slate-50 p-3 text-xs text-slate-700">
          <CircleDashed className="mt-0.5 size-4 shrink-0 text-slate-500" aria-hidden />
          <div>
            <p className="font-semibold">Computed results only — no language model was used.</p>
            <ul className="mt-1 list-disc pl-4">
              {dossier.stepsNotRun.map((x, i) => (
                <li key={i}>
                  <span className="font-medium">{x.step.replace(/_/g, " ")}:</span> {x.reason}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <Stat label="Claimed" value={fmtMoney(s.totalClaimed, cur)} hint="estimate lines summed" />
        <Stat label="Recommended reserve" value={fmtMoney(s.recommendedReserve, cur)} hint="what the documents support" />
        <Stat label="Ceiling" value={fmtMoney(s.ceilingReserve, cur)} hint="if every query resolves for the insured" />
        <Stat label="Reserve approval" value={s.approvalLevel} />
        <Stat label="Loss" value={`${s.causeOfLoss ?? "cause not stated"} · ${fmtDate(s.dateOfLoss)}`} hint={s.lossLocation ?? undefined} />
        <Stat label="Notified" value={fmtDate(s.dateNotified)} hint={s.broker ?? undefined} />
        <Stat label="Trigger points fired" value={`${s.triggeredCount} of ${dossier.triggers.triggers.length}`} />
        <Stat label="Input confidence" value={`${s.confidence}/100`} hint="facts read × pack reconciles" />
      </div>

      {/* Policy basis */}
      <Section title="Policy basis — the underwriting file" subtitle={`${policy.policyNumber}, bound from underwriting submission ${dossier.underwritingFile.submissionRef}`} icon={<Link2 className="size-4" />}>
        <div className="grid gap-x-6 gap-y-1 text-xs text-slate-700 sm:grid-cols-2">
          <p><span className="text-slate-500">Insurer:</span> {policy.insurer}</p>
          <p><span className="text-slate-500">Market:</span> {policy.market}</p>
          <p><span className="text-slate-500">Governing law:</span> {policy.governingLaw}</p>
          <p><span className="text-slate-500">Period:</span> {fmtDate(policy.periodFrom)} – {fmtDate(policy.periodTo)}</p>
          <p><span className="text-slate-500">Limit any one loss:</span> {fmtMoney(policy.limitAnyOneLoss, cur)}</p>
          <p><span className="text-slate-500">Deductible:</span> {fmtMoney(policy.deductible, cur)}</p>
          <p className="sm:col-span-2"><span className="text-slate-500">Perils:</span> {policy.perils.join(", ")}</p>
          <p className="sm:col-span-2"><span className="text-slate-500">Exclusions:</span> {policy.exclusions.join(", ")}</p>
          <p className="sm:col-span-2"><span className="text-slate-500">Average applies to:</span> {policy.averageApplies.join(", ").replace(/_/g, " ") || "no section"}; notification within {policy.notificationDays} days</p>
        </div>
        <p className="mt-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Underwriting documents read</p>
        <ul className="mt-1 grid gap-1 text-[11px] text-slate-600 sm:grid-cols-2">
          {dossier.underwritingFile.documents.map((d) => (
            <li key={d.label} className="flex items-center gap-1.5">
              {d.fileName ? <CheckCircle2 className="size-3 text-emerald-600" aria-hidden /> : <AlertTriangle className="size-3 text-amber-600" aria-hidden />}
              {d.label}: <span className="font-medium">{d.fileName ?? "not on file"}</span>
            </li>
          ))}
        </ul>
        {dossier.underwritingFile.warnings.map((w, i) => (
          <p key={i} className="mt-1 text-[11px] text-amber-700">{w}</p>
        ))}
      </Section>

      {/* Coverage */}
      <Section title="Coverage verification" subtitle={dossier.coverage.position} icon={<Scale className="size-4" />}>
        <ul className="divide-y divide-slate-100">
          {dossier.coverage.checks.map((c) => (
            <CheckRow key={c.id} id={c.id} status={c.status} description={c.description} detail={c.detail} evidence={c.evidence} />
          ))}
        </ul>
        <p className="mt-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Terms the risk was bound on</p>
        <ul className="divide-y divide-slate-100">
          {dossier.coverage.conditions.map((c) => (
            <CheckRow key={c.conditionId} id={c.conditionId} status={c.status} description={c.conditionText} detail={c.detail} evidence={c.evidence}>
              <p className="mt-1.5 text-[11px] text-slate-500"><span className="font-semibold">Why underwriting imposed it:</span> {c.origin}</p>
              <Rules rules={c.uwRules} />
              {c.evidenceRequired && <p className="mt-1.5 text-[11px] text-amber-800">Outstanding: {c.evidenceRequired}.</p>}
            </CheckRow>
          ))}
        </ul>
        <Insights items={dossier.coverage.insights} />
      </Section>

      {/* Triggers */}
      <Section title="Underwriting trigger points" subtitle={`Where the claim tests what underwriting relied on — ${dossier.triggers.triggeredCount} fired`} icon={<ShieldAlert className="size-4" />}>
        <ul className="space-y-2.5">
          {dossier.triggers.triggers.map((t) => (
            <TriggerCard key={t.id} t={t} />
          ))}
        </ul>
        {dossier.triggers.underwritingFeedback.length > 0 && (
          <div className="mt-3 rounded-lg border border-[#0A7A8C]/30 bg-[#0A7A8C]/5 p-3">
            <p className="text-xs font-semibold text-[#0D2B54]">Feedback for the underwriter</p>
            <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-slate-700">
              {dossier.triggers.underwritingFeedback.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
        )}
      </Section>

      {/* Quantum */}
      <Section title="Quantum" subtitle={q.available ? `Each head of claim against the value underwriting was shown for ${dossier.coverage.location?.ref ?? "the location"}` : q.unavailableReason ?? undefined} icon={<Gauge className="size-4" />}>
        {q.available && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-[10px] uppercase tracking-wide text-slate-400">
                    <th className="py-1.5 pr-2 font-semibold">Section</th>
                    <th className="px-2 text-right font-semibold">Claimed</th>
                    <th className="px-2 text-right font-semibold">Net of duplicates</th>
                    <th className="px-2 text-right font-semibold">Sum insured</th>
                    <th className="px-2 text-right font-semibold">Average</th>
                    <th className="pl-2 text-right font-semibold">Adjusted</th>
                  </tr>
                </thead>
                <tbody>
                  {q.sections.map((x) => (
                    <tr key={x.key} className="border-b border-slate-100 align-top">
                      <td className="py-1.5 pr-2">
                        <p className="font-medium text-slate-800">{x.label}</p>
                        {x.notes.map((n, i) => (
                          <p key={i} className="text-[11px] text-slate-500">{n}</p>
                        ))}
                        {x.sumInsuredSource && <Evidence items={[x.sumInsuredSource]} />}
                      </td>
                      <td className="px-2 text-right tabular-nums">{fmtMoney(x.claimed)}</td>
                      <td className="px-2 text-right tabular-nums">{fmtMoney(x.claimedNetOfDuplicates)}</td>
                      <td className="px-2 text-right tabular-nums">{fmtMoney(x.sumInsured)}</td>
                      <td className="px-2 text-right tabular-nums">{x.averageFactor < 1 ? `${(x.averageFactor * 100).toFixed(1)}%` : "—"}</td>
                      <td className="pl-2 text-right font-semibold tabular-nums">{fmtMoney(x.adjusted)}</td>
                    </tr>
                  ))}
                  <tr className="border-b border-slate-100">
                    <td className="py-1.5 pr-2 text-slate-600" colSpan={5}>Adjusted loss</td>
                    <td className="pl-2 text-right tabular-nums">{fmtMoney(q.grossAdjusted)}</td>
                  </tr>
                  <tr className="border-b border-slate-100">
                    <td className="py-1.5 pr-2 text-slate-600" colSpan={5}>Less deductible</td>
                    <td className="pl-2 text-right tabular-nums">({fmtMoney(q.deductible)})</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 pr-2 font-semibold text-slate-900" colSpan={5}>Recommended reserve ({cur})</td>
                    <td className="pl-2 text-right font-semibold tabular-nums text-slate-900">{fmtMoney(q.recommendedReserve)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <details className="mt-3">
              <summary className="cursor-pointer text-xs font-medium text-[#0A7A8C]">Show the arithmetic</summary>
              <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-[11px] leading-relaxed text-slate-600">
                {q.workings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ol>
            </details>
            <Insights items={q.insights} />
          </>
        )}
      </Section>

      {/* Validation */}
      <Section title="Claim pack validation" subtitle={`${dossier.validation.verdict} — data quality ${dossier.validation.dataQualityScore}/100`} icon={<FileText className="size-4" />} defaultOpen={false}>
        <ul className="mb-2 flex flex-wrap gap-1.5">
          {dossier.documents.map((d) => (
            <li key={d.fileName} className="rounded-md bg-slate-50 px-2 py-1 text-[11px] text-slate-600 ring-1 ring-slate-200">
              <span className="font-medium text-slate-800">{d.fileName}</span> · {d.kind.replace(/_/g, " ")} <span className="text-slate-400">(by {d.classifiedBy})</span>
            </li>
          ))}
        </ul>
        <ul className="divide-y divide-slate-100">
          {dossier.validation.findings.map((f) => (
            <CheckRow key={f.rule_id} id={f.rule_id} status={f.status} description={f.rule_text} detail={f.detail} evidence={f.evidence} />
          ))}
        </ul>
      </Section>

      {/* Controls */}
      <Section title="Controls" subtitle={`${dossier.controls.overall}${dossier.controls.incomplete ? " — one or more checks could not run" : ""}`} icon={<ShieldAlert className="size-4" />} defaultOpen={false}>
        <ul className="divide-y divide-slate-100">
          {dossier.controls.checks.map((c) => (
            <CheckRow key={c.id} id={c.id} status={c.status} description={c.description} detail={c.detail} evidence={c.evidence}>
              <p className="mt-1 text-[11px] text-slate-500"><span className="font-semibold">Source:</span> {c.source}</p>
              {c.limitations.length > 0 && (
                <ul className="mt-1 list-disc pl-4 text-[11px] text-slate-500">
                  {c.limitations.map((l, i) => (
                    <li key={i}>{l}</li>
                  ))}
                </ul>
              )}
            </CheckRow>
          ))}
        </ul>
      </Section>

      {/* Triage */}
      <Section title="Triage" subtitle={`Complexity ${dossier.triage.complexityScore}/100 → ${dossier.triage.band}: ${dossier.triage.track}`} icon={<Gauge className="size-4" />} defaultOpen={false}>
        <ul className="space-y-2">
          {dossier.triage.components.map((c) => (
            <li key={c.key}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-800">{c.label} <span className="font-normal text-slate-400">· {Math.round(c.weight * 100)}% weight</span></span>
                <span className="tabular-nums text-slate-600">{c.score}/100</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-slate-100">
                <div className={cn("h-1.5 rounded-full", c.score > 66 ? "bg-red-500" : c.score > 33 ? "bg-amber-500" : "bg-emerald-500")} style={{ width: `${c.score}%` }} />
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">{c.rationale}</p>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[11px] text-slate-500">Bands: GREEN up to {dossier.triage.bands.green}, AMBER up to {dossier.triage.bands.amber}, RED above. The band sets the handling track, never the outcome.</p>
      </Section>

      {/* Assessment */}
      <Section title="Adjuster's assessment (drafted by a model, checked against the pack)" subtitle={dossier.assessment ? `${dossier.assessment.issues.length} issue(s) with verified quotations, ${dossier.assessment.blockedIssueCount} withheld` : "Not drafted — no language model was used"} icon={<FileText className="size-4" />}>
        {dossier.assessment ? (
          <div className="space-y-3 text-xs text-slate-700">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Coverage questions for the adjuster</p>
              <p className="mt-1 leading-relaxed">{dossier.assessment.coverageView}</p>
            </div>
            {dossier.assessment.issues.length > 0 && (
              <ul className="space-y-2">
                {dossier.assessment.issues.map((x, i) => (
                  <li key={i} className="rounded-md border border-slate-200 p-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-slate-900">{x.title}</p>
                      <Pill value={x.severity === "high" ? "RED" : x.severity === "medium" ? "AMBER" : "GREEN"} className="uppercase" />
                    </div>
                    <p className="mt-1 leading-relaxed">{x.detail}</p>
                    <p className="mt-1.5 border-l-2 border-slate-300 pl-2 text-[11px] italic text-slate-600">“{x.quote}”</p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {x.sourceDocument}{x.locator ? ` · ${x.locator}` : ""} ·{" "}
                      {x.citation === "verified" ? <span className="text-emerald-700">quotation found in this document</span> : <span className="text-amber-700">quotation found, but in a different document from the one the model named</span>}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            {dossier.assessment.blockedIssueCount > 0 && (
              <p className="text-[11px] text-amber-800">{dossier.assessment.blockedIssueCount} further issue(s) were raised by the model and withheld, because the passage quoted could not be found in any document.</p>
            )}
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Recovery</p>
              <p className="mt-1"><span className="font-semibold capitalize">{dossier.assessment.recovery.potential}</span>{dossier.assessment.recovery.thirdParty ? ` — ${dossier.assessment.recovery.thirdParty}` : ""}. {dossier.assessment.recovery.basis}</p>
              {dossier.assessment.recovery.quote && <p className="mt-1 border-l-2 border-slate-300 pl-2 text-[11px] italic text-slate-600">“{dossier.assessment.recovery.quote}”</p>}
            </div>
            {dossier.assessment.recommendedInvestigations.length > 0 && (
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Recommended investigations</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {dossier.assessment.recommendedInvestigations.map((x, i) => (
                    <li key={i}>{x}</li>
                  ))}
                </ul>
              </div>
            )}
            {dossier.assessment.fileNote && (
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Draft file note</p>
                <p className="mt-1 whitespace-pre-wrap rounded-md bg-slate-50 p-2 leading-relaxed">{dossier.assessment.fileNote}</p>
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-slate-600">The coverage questions, issues, recovery view and file note are drafted by a language model, and none was used for this run. Every other section of this dossier is computed from the documents and is unaffected.</p>
        )}
      </Section>

      {/* Missing info */}
      {(dossier.missingInformation.items.length > 0 || dossier.missingInformation.requestDraft) && (
        <Section title="Outstanding information" subtitle={`${dossier.missingInformation.items.length + dossier.missingInformation.missingDocuments.length} item(s)`} icon={<AlertTriangle className="size-4" />}>
          <ul className="list-disc space-y-0.5 pl-4 text-xs text-slate-700">
            {dossier.missingInformation.missingDocuments.map((m) => (
              <li key={m.kind}><span className="font-medium">{m.label}</span> — {m.why}</li>
            ))}
            {dossier.missingInformation.items.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
          {dossier.missingInformation.requestDraft && (
            <details className="mt-3" open>
              <summary className="cursor-pointer text-xs font-medium text-[#0A7A8C]">Draft request to the broker (nothing has been sent)</summary>
              <pre className="mt-1.5 whitespace-pre-wrap rounded-md bg-slate-50 p-3 font-sans text-[11px] leading-relaxed text-slate-700">{dossier.missingInformation.requestDraft}</pre>
            </details>
          )}
        </Section>
      )}

      {/* Settlement package */}
      {settlement && (
        <Section title="Settlement package" subtitle="What must be true before any payment" icon={<Scale className="size-4" />} defaultOpen={false}>
          <ul className="list-disc space-y-1 pl-4 text-xs text-slate-700">
            {settlement.conditionsPrecedent.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
          <p className="mt-3 rounded-md bg-slate-100 px-2 py-1.5 text-[11px] text-slate-600">{settlement.disclaimer}</p>
        </Section>
      )}

      {/* Cycle time */}
      <Section title="Cycle time" subtitle={`${(dossier.cycleTime.totalMachineMs / 1000).toFixed(1)}s machine time · ${dossier.cycleTime.agentCalls} model call(s) · ${dossier.cycleTime.humanTouchpoints} human touchpoint(s)`} icon={<Timer className="size-4" />} defaultOpen={false}>
        <div className="grid grid-cols-3 gap-2">
          <Stat label="Manual baseline" value={`${dossier.cycleTime.baseline.totalManualMinutes} min`} hint={dossier.cycleTime.baseline.isAssumption ? "assumption, not measured" : "partly observed"} />
          <Stat label="AI-assisted" value={`${dossier.cycleTime.aiAssistedMinutes} min`} hint="machine time + adjuster review" />
          <Stat label="Reduction" value={`${dossier.cycleTime.reductionPct}%`} hint="to a dossier, not to settlement" />
        </div>
        <p className="mt-2 text-[11px] text-amber-800">{dossier.cycleTime.baseline.sourceNote}</p>
        <ul className="mt-2 grid gap-x-6 text-[11px] text-slate-600 sm:grid-cols-2">
          {dossier.cycleTime.steps.map((x) => (
            <li key={x.step} className="flex justify-between border-b border-slate-100 py-0.5">
              <span>{x.label} <span className="text-slate-400">{x.deterministic ? "· code" : "· model"}</span></span>
              <span className="tabular-nums">{x.machineMs} ms</span>
            </li>
          ))}
        </ul>
      </Section>

      {/* Provenance */}
      <Section title="State history and provenance" subtitle="What moved the claim, and what in this run is synthetic or assumed" defaultOpen={false}>
        <ol className="space-y-1 text-[11px] text-slate-600">
          {dossier.stateHistory.map((t, i) => (
            <li key={i}>
              <span className="font-mono text-slate-400">{t.at.slice(11, 19)}</span> <span className="font-semibold text-slate-800">{t.to.replace(/_/g, " ")}</span> <span className="text-slate-400">({t.by})</span> — {t.reason}
            </li>
          ))}
        </ol>
        <ul className="mt-3 list-disc space-y-1 pl-4 text-[11px] text-slate-500">
          {dossier.provenanceNotes.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
