"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Upload,
  ImagePlus,
  FileSpreadsheet,
  Play,
  Loader2,
  Copy,
  Check,
  MessageSquareText,
  Printer,
  Quote,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEMO_SCENARIOS } from "@/lib/claim-workbench/demo-scenarios";
import { AgentCard, AuditEntry, Field } from "@/components/claim-workbench/panels/agent-card";
import { BandChip } from "@/components/claim-workbench/panels/status";
import { ScoreRing } from "@/components/claim-workbench/panels/score-ring";
import { ReserveBand } from "@/components/claim-workbench/panels/reserve-band";
import {
  PipelineProgress,
  pipelineSteps,
} from "@/components/claim-workbench/panels/pipeline-progress";
import { ClaimsTimeline } from "@/components/claim-workbench/panels/timeline";
import { PerfStrip } from "@/components/claim-workbench/panels/perf-strip";
import { CopilotChat } from "@/components/claim-workbench/panels/copilot-chat";
import { AppHeader } from "@/components/claim-workbench/panels/app-header";
import {
  DispositionPanel,
  DispositionResponse,
  PaymentRequest,
} from "@/components/claim-workbench/panels/disposition-panel";

interface PipelineResponse {
  claim_id: number;
  claim_ref: string;
  status: string;
  processing_time_ms: number;
  total_tokens: number;
  extraction: Record<string, unknown> & {
    claimant_name: string | null;
    policy_number: string | null;
    claim_type: string | null;
    incident_date: string | null;
    incident_location: string | null;
    completeness_score: number;
    missing_fields: string[];
    broker_message: string | null;
  };
  vision: {
    damage_severity_band: string;
    visible_damage_description: string;
    estimated_repair_cost_bracket: string;
    confidence: number;
  } | null;
  coverage: {
    coverage_status: string;
    applicable_section: string | null;
    exclusions_to_check: string[];
    coverage_note: string;
    requires_human_review: boolean;
    review_reason: string | null;
  };
  severity: {
    financial_exposure: { score: number; cited_rule: string; rationale: string };
    injury_severity: { score: number; cited_rule: string; rationale: string };
    complexity: { score: number; cited_rule: string; rationale: string };
    reputational: { score: number; cited_rule: string; rationale: string };
    overall_band: string;
    reserve_min: number;
    reserve_recommended: number;
    reserve_max: number;
  };
  fraud: {
    fraud_risk: string;
    signals: { quoted_evidence: string; scenario_id: string; explanation: string }[];
    siu_referral: boolean;
    summary: string;
  };
  subrogation: {
    subrogation_potential: string;
    responsible_third_party: string | null;
    recovery_estimate: number | null;
    recommended_action: string | null;
  };
  reserve_adequacy: {
    reserve_vs_portfolio_delta: number | null;
    flag_if_outlier: boolean;
    rationale: string;
  };
  stp: {
    stp_eligible: boolean;
    failed_criteria: { code: string; description: string; reason: string }[];
  };
  routing: {
    handler_team: string;
    priority: string;
    reserve_recommendation: string;
    briefing: string[];
  };
  communication: {
    customer_letter: string;
    internal_briefing_header: string;
    vulnerable_customer_adjustments_applied: boolean;
  };
  agent_metrics: { agent: string; duration_ms: number; tokens: number; attempts: number }[];
  vulnerability_screen: { triggered: boolean; matches: string[] };
  advice_language_check: { triggered: boolean; matches: string[] };
}

interface PhotoItem {
  name: string;
  previewUrl: string;
  signedUrl: string | null;
  uploading: boolean;
}

interface BatchRow {
  ref: string;
  band: string;
  fraud: string;
  stp: boolean;
  error?: string;
}

const gbp = (n: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 }).format(n);

export default function WorkbenchPage() {
  const router = useRouter();
  const [fnolText, setFnolText] = useState("");
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PipelineResponse | null>(null);
  const [audit, setAudit] = useState<Record<string, AuditEntry> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [batch, setBatch] = useState<BatchRow[]>([]);
  const [batchProgress, setBatchProgress] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [letterOverride, setLetterOverride] = useState(false);
  const [reviewStatus, setReviewStatus] = useState<"idle" | "requesting" | "done">("idle");
  const [disposition, setDisposition] = useState<DispositionResponse | null>(null);
  const [payments, setPayments] = useState<PaymentRequest[]>([]);
  const [dispositionRunning, setDispositionRunning] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);
  const csvInput = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const hasPhotos = photos.some((p) => p.signedUrl);

  // Preview URLs pin the whole image in memory until revoked. Track every one
  // handed out so it is released when its photo goes away or the page unmounts.
  const previewUrls = useRef(new Set<string>());
  function releasePreview(url: string) {
    if (previewUrls.current.delete(url)) URL.revokeObjectURL(url);
  }
  useEffect(() => {
    const urls = previewUrls.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  async function uploadPhotos(files: FileList) {
    for (const file of Array.from(files)) {
      const item: PhotoItem = {
        name: file.name,
        previewUrl: URL.createObjectURL(file),
        signedUrl: null,
        uploading: true,
      };
      previewUrls.current.add(item.previewUrl);
      setPhotos((p) => [...p, item]);
      const form = new FormData();
      form.append("file", file);
      try {
        const res = await fetch("/api/claim-workbench/upload-photo", { method: "POST", body: form });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error);
        setPhotos((p) =>
          p.map((x) =>
            x.previewUrl === item.previewUrl
              ? { ...x, signedUrl: json.url, uploading: false }
              : x
          )
        );
      } catch (e) {
        setPhotos((p) => p.filter((x) => x.previewUrl !== item.previewUrl));
        releasePreview(item.previewUrl);
        setError(`Photo upload failed: ${String(e)}`);
      }
    }
  }

  async function processOne(text: string, urls: string[]): Promise<PipelineResponse> {
    const res = await fetch("/api/claim-workbench/process-claim", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ rawFnolText: text, photoUrls: urls }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail ?? json.error ?? `HTTP ${res.status}`);
    return json;
  }

  async function run() {
    if (fnolText.trim().length < 20 || running) return;
    setRunning(true);
    setError(null);
    setResult(null);
    setAudit(null);
    setLetterOverride(false);
    setReviewStatus("idle");
    setDisposition(null);
    setPayments([]);
    try {
      const json = await processOne(
        fnolText,
        photos.flatMap((p) => (p.signedUrl ? [p.signedUrl] : []))
      );
      setResult(json);
      const auditRes = await fetch(`/api/claim-workbench/claims/${json.claim_id}/audit`);
      if (auditRes.ok) {
        const { audit: rows } = await auditRes.json();
        const map: Record<string, AuditEntry> = {};
        for (const row of rows) map[row.agent_name] = row;
        setAudit(map);
      }
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (e) {
      setError(String(e));
    } finally {
      setRunning(false);
    }
  }

  async function runBatch(file: File) {
    const text = await file.text();
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.replace(/^"|"$/g, "").trim())
      .filter((l) => l.length >= 20 && !/^(fnol|raw_fnol|claim)/i.test(l));
    if (lines.length === 0) {
      setError("No usable FNOL rows found in the CSV (one claim per line, min 20 chars).");
      return;
    }
    setBatch([]);
    const claimIds: number[] = [];
    for (let i = 0; i < lines.length; i++) {
      setBatchProgress(`Processing claim ${i + 1} of ${lines.length}…`);
      try {
        const r = await processOne(lines[i], []);
        claimIds.push(r.claim_id);
        setBatch((b) => [
          ...b,
          { ref: r.claim_ref, band: r.severity.overall_band, fraud: r.fraud.fraud_risk, stp: r.stp.stp_eligible },
        ]);
      } catch (e) {
        setBatch((b) => [...b, { ref: `row ${i + 1}`, band: "—", fraud: "—", stp: false, error: String(e) }]);
      }
    }
    setBatchProgress(null);
    if (claimIds.length > 0) {
      // Land on the portfolio, filtered to just this batch's claims and
      // sorted severity-highest-first — a ready-made handler worklist.
      router.push(
        `/portfolio?ids=${claimIds.join(",")}&sort=severity_score&dir=desc`
      );
    }
  }

  const letterBlocked = !!(
    result?.advice_language_check.triggered && !letterOverride
  );

  async function requestHumanReview() {
    if (!result || reviewStatus === "requesting") return;
    setReviewStatus("requesting");
    try {
      const res = await fetch(`/api/claim-workbench/claims/${result.claim_id}/request-review`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reason: "Handler requested review of STP=YES decision (Art. 22)" }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setReviewStatus("done");
    } catch (e) {
      setError(String(e));
      setReviewStatus("idle");
    }
  }

  async function refreshDispositionAudit(claimId: number) {
    const auditRes = await fetch(`/api/claim-workbench/claims/${claimId}/audit`);
    if (!auditRes.ok) return;
    const { audit: rows } = await auditRes.json();
    const map: Record<string, AuditEntry> = {};
    for (const row of rows) map[row.agent_name] = row;
    setAudit(map);
  }

  async function runDisposition() {
    if (!result || dispositionRunning) return;
    setDispositionRunning(true);
    setError(null);
    try {
      const res = await fetch(`/api/claim-workbench/claims/${result.claim_id}/disposition`, {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.detail ?? json.error ?? `HTTP ${res.status}`);
      setDisposition(json);

      const stored = await fetch(`/api/claim-workbench/claims/${result.claim_id}/disposition`);
      if (stored.ok) setPayments((await stored.json()).payment_requests ?? []);
      await refreshDispositionAudit(result.claim_id);
    } catch (e) {
      setError(String(e));
    } finally {
      setDispositionRunning(false);
    }
  }

  async function handlePaymentAction(
    paymentId: number,
    action: string,
    rejectionReason?: string
  ) {
    if (!result) return;
    try {
      const res = await fetch(`/api/claim-workbench/payments/${paymentId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action, rejectionReason }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
      const stored = await fetch(`/api/claim-workbench/claims/${result.claim_id}/disposition`);
      if (stored.ok) setPayments((await stored.json()).payment_requests ?? []);
    } catch (e) {
      setError(String(e));
    }
  }

  function copyLetter() {
    if (!result || letterBlocked) return;
    navigator.clipboard.writeText(result.communication.customer_letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function exportLetterPdf() {
    if (!result || letterBlocked) return;
    const w = window.open("", "_blank", "width=800,height=1000");
    if (!w) return;
    w.document.write(`<!doctype html><html><head><title>${result.claim_ref} — Customer letter</title>
      <style>body{font-family:Georgia,serif;max-width:640px;margin:48px auto;line-height:1.6;white-space:pre-wrap;}</style>
      </head><body>${result.communication.customer_letter.replace(/</g, "&lt;")}</body></html>`);
    w.document.close();
    w.focus();
    w.print();
  }

  const severityScore = result
    ? (result.severity.financial_exposure.score +
        result.severity.injury_severity.score +
        result.severity.complexity.score +
        result.severity.reputational.score) /
      4
    : 0;

  // The agent result cards depend only on the pipeline state below — not on
  // the FNOL text or photo list — so they are built once per change to that
  // state instead of on every keystroke in the intake box. The handlers the
  // cards call read only this same state, so the dependency list is complete.
  const resultPanels = useMemo(() => {
    if (!result) return null;
    return (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4"
              >
                <div>
                  <p className="font-mono text-sm font-semibold">{result.claim_ref}</p>
                  <p className="text-xs text-muted-foreground">
                    {(result.processing_time_ms / 1000).toFixed(1)}s ·{" "}
                    {result.total_tokens.toLocaleString()} tokens · £0.00 (free tier)
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <BandChip band={result.severity.overall_band} prefix="Severity" />
                  <BandChip band={result.fraud.fraud_risk} prefix="Fraud" />
                  <BandChip
                    band={result.stp.stp_eligible ? "LOW" : "HIGH"}
                    prefix={result.stp.stp_eligible ? "STP YES" : "STP NO"}
                  />
                  <Button size="sm" onClick={() => setChatOpen(true)}>
                    <MessageSquareText className="size-4" aria-hidden />
                    Ask about this claim
                  </Button>
                </div>
              </motion.div>

              {result.vulnerability_screen.triggered && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
                  <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <div>
                    <p className="font-semibold">Vulnerable-customer guardrail triggered (Consumer Duty)</p>
                    <p className="text-xs">
                      Matched: {result.vulnerability_screen.matches.join(", ")}. Handler team was
                      forced to a human team regardless of STP/AI routing.
                    </p>
                  </div>
                </div>
              )}

              <PerfStrip audit={audit} />

              <AgentCard
                agentKey="agent1_extraction"
                title="Agent 1 — FNOL Extraction"
                audit={audit}
                claimId={result.claim_id}
                badge={
                  <span className="text-xs text-muted-foreground">
                    completeness {result.extraction.completeness_score}/100
                  </span>
                }
              >
                <Field label="Claimant">{result.extraction.claimant_name ?? "—"}</Field>
                <Field label="Policy">{result.extraction.policy_number ?? "—"}</Field>
                <Field label="Type">{result.extraction.claim_type ?? "—"}</Field>
                <Field label="Incident">
                  {result.extraction.incident_date ?? "—"} · {result.extraction.incident_location ?? "—"}
                </Field>
                {result.extraction.missing_fields.length > 0 && (
                  <Field label="Missing">{result.extraction.missing_fields.join(", ")}</Field>
                )}
                {result.extraction.broker_message && (
                  <p className="rounded-md bg-muted p-2 text-xs">{result.extraction.broker_message}</p>
                )}
              </AgentCard>

              {result.vision && (
                <AgentCard
                  agentKey="agent1b_vision"
                  title="Agent 1b — Damage Vision Assessment"
                  audit={audit}
                claimId={result.claim_id}
                  badge={<BandChip band={result.vision.damage_severity_band.toUpperCase()} />}
                >
                  <Field label="Visible damage">{result.vision.visible_damage_description}</Field>
                  <Field label="Repair bracket">{result.vision.estimated_repair_cost_bracket}</Field>
                  <Field label="Confidence">{(result.vision.confidence * 100).toFixed(0)}%</Field>
                </AgentCard>
              )}

              <AgentCard
                agentKey="agent2_coverage"
                title="Agent 2 — Coverage Review"
                audit={audit}
                claimId={result.claim_id}
                badge={<BandChip band={result.coverage.coverage_status.toUpperCase().replace("_", " ")} />}
              >
                <Field label="Section">{result.coverage.applicable_section ?? "—"}</Field>
                {result.coverage.exclusions_to_check.length > 0 && (
                  <Field label="Exclusions">{result.coverage.exclusions_to_check.join(", ")}</Field>
                )}
                <p className="text-sm">{result.coverage.coverage_note}</p>
                {result.coverage.requires_human_review && (
                  <p className="rounded-md border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">
                    Human review required: {result.coverage.review_reason}
                  </p>
                )}
              </AgentCard>

              <AgentCard
                agentKey="agent3_severity"
                title="Agent 3 — Severity Triage"
                audit={audit}
                claimId={result.claim_id}
                badge={<BandChip band={result.severity.overall_band} />}
              >
                <div className="flex flex-wrap items-center gap-4">
                  <ScoreRing score={severityScore} band={result.severity.overall_band} label="Overall severity" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    {(
                      [
                        ["Financial", result.severity.financial_exposure],
                        ["Injury", result.severity.injury_severity],
                        ["Complexity", result.severity.complexity],
                        ["Reputational", result.severity.reputational],
                      ] as const
                    ).map(([label, dim]) => (
                      <div key={label} className="flex items-center gap-2 text-xs">
                        <span className="w-24 shrink-0 text-muted-foreground">{label}</span>
                        <span className="w-8 font-semibold tabular-nums">{dim.score}</span>
                        <span className="truncate text-muted-foreground" title={dim.rationale}>
                          {dim.cited_rule}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <ReserveBand
                  min={result.severity.reserve_min}
                  recommended={result.severity.reserve_recommended}
                  max={result.severity.reserve_max}
                />
              </AgentCard>

              {/* Panel E — fraud signals with verbatim quotes */}
              <AgentCard
                agentKey="agent4_fraud"
                title="Agent 4 — Fraud Signal Review (Panel E)"
                audit={audit}
                claimId={result.claim_id}
                badge={
                  <span className="flex gap-1.5">
                    <BandChip band={result.fraud.fraud_risk} />
                    {result.fraud.siu_referral && <BandChip band="HIGH" prefix="SIU referral" />}
                  </span>
                }
              >
                <p className="text-sm">{result.fraud.summary}</p>
                {result.fraud.signals.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No fraud signals identified.</p>
                ) : (
                  <ul className="space-y-2">
                    {result.fraud.signals.map((s, i) => (
                      <li key={i} className="rounded-md border-l-2 border-orange-400 bg-muted p-2">
                        <p className="flex items-start gap-1.5 text-sm italic">
                          <Quote className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                          &ldquo;{s.quoted_evidence}&rdquo;
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          <span className="font-mono font-semibold">{s.scenario_id}</span> — {s.explanation}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </AgentCard>

              <AgentCard
                agentKey="agent7_stp"
                title="Agent 7 — STP Decision (rule engine)"
                audit={audit}
                claimId={result.claim_id}
                badge={
                  <BandChip
                    band={result.stp.stp_eligible ? "LOW" : "HIGH"}
                    prefix={result.stp.stp_eligible ? "STP YES" : "STP NO"}
                  />
                }
              >
                {result.stp.stp_eligible ? (
                  <div className="space-y-2">
                    <p className="text-sm">All 7 straight-through-processing criteria passed.</p>
                    <p className="rounded-md border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">
                      Automated settlement is a legal-effect decision (UK GDPR Art. 22). A handler
                      can override this outcome — human review is always available.
                    </p>
                    {reviewStatus === "done" ? (
                      <p className="flex items-center gap-1.5 rounded-md border border-green-200 bg-green-50 p-2 text-xs font-medium text-green-800 dark:border-green-900 dark:bg-green-950 dark:text-green-300">
                        <ShieldCheck className="size-3.5" aria-hidden />
                        Human review requested — claim status set to &ldquo;In Review&rdquo;.
                      </p>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={requestHumanReview}
                        disabled={reviewStatus === "requesting"}
                      >
                        {reviewStatus === "requesting" ? (
                          <Loader2 className="size-4 animate-spin" aria-hidden />
                        ) : (
                          <ShieldAlert className="size-4" aria-hidden />
                        )}
                        Request human review
                      </Button>
                    )}
                  </div>
                ) : (
                  <ul className="space-y-1">
                    {result.stp.failed_criteria.map((c) => (
                      <li key={c.code} className="text-sm">
                        <span className="font-mono text-xs font-semibold">{c.code}</span>{" "}
                        <span className="text-muted-foreground">{c.reason}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </AgentCard>

              <AgentCard
                agentKey="agent5_subrogation"
                title="Agent 5 — Subrogation Opportunity (Panel S)"
                audit={audit}
                claimId={result.claim_id}
                badge={
                  <BandChip
                    band={
                      result.subrogation.subrogation_potential === "likely"
                        ? "LOW"
                        : result.subrogation.subrogation_potential === "possible"
                          ? "MEDIUM"
                          : "HIGH"
                    }
                    prefix={result.subrogation.subrogation_potential}
                  />
                }
              >
                <Field label="Third party">{result.subrogation.responsible_third_party ?? "None identified"}</Field>
                <Field label="Recovery estimate">
                  {result.subrogation.recovery_estimate != null ? gbp(result.subrogation.recovery_estimate) : "—"}
                </Field>
                {result.subrogation.recommended_action && (
                  <Field label="Next action">{result.subrogation.recommended_action}</Field>
                )}
              </AgentCard>

              <AgentCard
                agentKey="agent6_reserve"
                title="Agent 6 — Reserve Adequacy Monitor (Panel R)"
                audit={audit}
                claimId={result.claim_id}
                badge={
                  result.reserve_adequacy.flag_if_outlier ? (
                    <BandChip band="HIGH" prefix="Outlier" />
                  ) : (
                    <BandChip band="LOW" prefix="In line" />
                  )
                }
              >
                <Field label="Vs portfolio">
                  {result.reserve_adequacy.reserve_vs_portfolio_delta != null
                    ? `${result.reserve_adequacy.reserve_vs_portfolio_delta > 0 ? "+" : ""}${result.reserve_adequacy.reserve_vs_portfolio_delta.toFixed(0)}%`
                    : "No comparable claims yet"}
                </Field>
                <p className="text-sm text-muted-foreground">{result.reserve_adequacy.rationale}</p>
              </AgentCard>

              {/* Panel G — handler briefing */}
              <AgentCard
                agentKey="agent8_routing"
                title="Agent 8 — Handler Briefing (Panel G)"
                audit={audit}
                claimId={result.claim_id}
                badge={
                  <span className="text-xs font-semibold">
                    {result.routing.handler_team} · {result.routing.priority}
                  </span>
                }
              >
                <Field label="Reserve guidance">{result.routing.reserve_recommendation}</Field>
                <ol className="list-decimal space-y-1 pl-5 text-sm">
                  {result.routing.briefing.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ol>
              </AgentCard>

              {/* Panel H — customer letter */}
              <AgentCard
                agentKey="agent9_communication"
                title="Agent 9 — Customer Letter (Panel H)"
                audit={audit}
                claimId={result.claim_id}
                badge={
                  <span className="flex gap-1.5">
                    <Button variant="outline" size="sm" onClick={copyLetter} disabled={letterBlocked}>
                      {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                      {copied ? "Copied" : "Copy"}
                    </Button>
                    <Button variant="outline" size="sm" onClick={exportLetterPdf} disabled={letterBlocked}>
                      <Printer className="size-3.5" aria-hidden />
                      Export PDF
                    </Button>
                  </span>
                }
              >
                <p className="rounded-md bg-muted p-2 font-mono text-xs">
                  {result.communication.internal_briefing_header}
                </p>
                {result.advice_language_check.triggered && (
                  <div className="space-y-2 rounded-md border border-red-300 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                    <p className="flex items-start gap-1.5 font-semibold">
                      <ShieldAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                      FSMA advice-language check failed — this letter is not ready to send.
                    </p>
                    <p>
                      Matched phrasing: {result.advice_language_check.matches.map((m) => `"${m}"`).join(", ")}.
                      Regulated advice or a coverage/settlement pre-judgment must not appear in customer
                      communications.
                    </p>
                    <label className="flex items-center gap-1.5 font-medium">
                      <input
                        type="checkbox"
                        checked={letterOverride}
                        onChange={(e) => setLetterOverride(e.target.checked)}
                      />
                      I have reviewed this letter and confirm it is safe to send (handler override)
                    </label>
                  </div>
                )}
                <div className="whitespace-pre-wrap rounded-md border bg-background p-4 font-serif text-sm leading-relaxed">
                  {result.communication.customer_letter}
                </div>
              </AgentCard>

              {/* Post-triage disposition phase — agents 10-13 */}
              <DispositionPanel
                claimId={result.claim_id}
                claimStatus={result.status}
                audit={audit}
                result={disposition}
                payments={payments}
                running={dispositionRunning}
                onRun={runDisposition}
                onPaymentAction={handlePaymentAction}
              />
            </>
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, audit, disposition, payments, dispositionRunning, copied, letterOverride, reviewStatus]);

  return (
    <>
      <AppHeader
        active="workbench"
        right={
          result && (
            <Link
              href={`/audit/${result.claim_id}`}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
            >
              Audit trail
            </Link>
          )
        }
      />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-xl font-bold">Claims Triage Workbench</h1>
          <p className="text-sm text-muted-foreground">
            FNOL to routed claim in one pass — every decision cited and audited.
          </p>
        </div>

      <div className="grid gap-6 lg:grid-cols-[400px,1fr]">
        {/* Panel A — intake */}
        <div className="space-y-4">
          <section className="rounded-xl border bg-card p-4">
            <h2 className="mb-2 text-sm font-semibold">New claim (Panel A)</h2>
            <textarea
              value={fnolText}
              onChange={(e) => setFnolText(e.target.value)}
              placeholder="Paste the raw First Notice of Loss here…"
              rows={9}
              className="w-full resize-y rounded-md border bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />

            <div className="mt-2 flex flex-wrap gap-1.5">
              {DEMO_SCENARIOS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  title={s.hint}
                  onClick={() => setFnolText(s.fnolText)}
                  className="rounded-full border px-2.5 py-1 text-xs hover:bg-muted"
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Photo dropzone */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files.length) uploadPhotos(e.dataTransfer.files);
              }}
              onClick={() => photoInput.current?.click()}
              className="mt-3 flex cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground hover:bg-muted/50"
            >
              <ImagePlus className="size-5" aria-hidden />
              Drop damage photos here or click to browse
              <input
                ref={photoInput}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic"
                multiple
                hidden
                onChange={(e) => e.target.files && uploadPhotos(e.target.files)}
              />
            </div>
            {photos.length > 0 && (
              <ul className="mt-2 flex flex-wrap gap-2">
                {photos.map((p) => (
                  <li key={p.previewUrl} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.previewUrl}
                      alt={p.name}
                      className="size-14 rounded-md border object-cover"
                    />
                    {p.uploading && (
                      <span className="absolute inset-0 flex items-center justify-center rounded-md bg-background/70">
                        <Loader2 className="size-4 animate-spin" aria-hidden />
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`Remove ${p.name}`}
                      onClick={() => {
                        setPhotos((all) => all.filter((x) => x.previewUrl !== p.previewUrl));
                        releasePreview(p.previewUrl);
                      }}
                      className="absolute -right-1.5 -top-1.5 rounded-full border bg-background p-0.5 shadow"
                    >
                      <X className="size-3" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-3 flex gap-2">
              <Button
                onClick={run}
                disabled={running || fnolText.trim().length < 20 || photos.some((p) => p.uploading)}
                className="flex-1"
              >
                {running ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                  <Play className="size-4" aria-hidden />
                )}
                {running ? "Processing…" : "Process claim"}
              </Button>
              <Button
                variant="outline"
                onClick={() => csvInput.current?.click()}
                disabled={running || !!batchProgress}
                title="One FNOL per line"
              >
                <FileSpreadsheet className="size-4" aria-hidden />
                Batch CSV
              </Button>
              <input
                ref={csvInput}
                type="file"
                accept=".csv,text/csv"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) runBatch(f);
                  e.target.value = "";
                }}
              />
            </div>

            {error && (
              <p className="mt-2 rounded-md border border-red-200 bg-red-50 p-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                {error}
              </p>
            )}
          </section>

          {(batchProgress || batch.length > 0) && (
            <section className="rounded-xl border bg-card p-4">
              <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold">
                <Upload className="size-4" aria-hidden /> Batch worklist
              </h2>
              {batchProgress && (
                <p className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="size-3.5 animate-spin" aria-hidden />
                  {batchProgress}
                </p>
              )}
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="py-1 pr-2 font-medium">Ref</th>
                      <th className="py-1 pr-2 font-medium">Severity</th>
                      <th className="py-1 pr-2 font-medium">Fraud</th>
                      <th className="py-1 font-medium">STP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {batch.map((row, i) => (
                      <tr key={i} className="border-b last:border-0">
                        <td className="py-1 pr-2 font-mono">{row.ref}</td>
                        <td className="py-1 pr-2">{row.error ? `failed: ${row.error.slice(0, 40)}` : row.band}</td>
                        <td className="py-1 pr-2">{row.fraud}</td>
                        <td className="py-1">{row.stp ? "YES" : "NO"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {(running || result) && (
            <PipelineProgress steps={pipelineSteps(hasPhotos)} running={running} done={!!result} />
          )}

          {/* Panel T — timeline */}
          {result && (
            <ClaimsTimeline
              severityBand={result.severity.overall_band}
              handlerTeam={result.routing.handler_team}
              priority={result.routing.priority}
              reinsurance={result.severity.overall_band === "LARGE LOSS"}
            />
          )}
        </div>

        {/* Panel B — agent result cards */}
        <div ref={resultsRef} className="space-y-4">
          {!result && !running && (
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
              Process a claim to see the agent-by-agent triage here.
            </div>
          )}

          {resultPanels}
        </div>
      </div>

      {result && (
        <CopilotChat
          claimId={result.claim_id}
          claimRef={result.claim_ref}
          open={chatOpen}
          onClose={() => setChatOpen(false)}
        />
      )}
      </main>
    </>
  );
}
