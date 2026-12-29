"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { AiThinking } from "@/components/workbench/ai-thinking";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Copy,
  Check,
  ShieldQuestion,
  MessageSquareText,
  Upload,
  Mail,
  FileSearch,
  FileStack,
  ClipboardCheck,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import { useRequestSignal, isAbortError } from "@/components/underwriting-workbench/use-request-signal";
import { DecisionChip } from "@/components/underwriting-workbench/panels/status";
import { AgentCard, Field } from "@/components/underwriting-workbench/panels/agent-card";
import { StepTracker, StepState } from "@/components/underwriting-workbench/panels/step-tracker";
import { DimensionChart } from "@/components/underwriting-workbench/panels/dimension-chart";
import { RuleExplainedList, RationaleWithRules } from "@/components/underwriting-workbench/panels/rule-citation";
import { PricingBuildup } from "@/components/underwriting-workbench/panels/pricing-buildup";
import { PerfStrip } from "@/components/underwriting-workbench/panels/perf-strip";
import { CopilotChat } from "@/components/underwriting-workbench/panels/copilot-chat";
import { AppetiteCopilot } from "@/components/underwriting-workbench/panels/appetite-copilot";
import {
  PreAnalysisCard,
  PreAnalysisSummary,
  InternalHistorySummary,
} from "@/components/underwriting-workbench/panels/pre-analysis-card";
import { StqPanel, RoutingPanel, StqOutput, RoutingOutput } from "@/components/underwriting-workbench/panels/stq-routing";
import { DecisionFeedback } from "@/components/underwriting-workbench/panels/decision-feedback";

interface DimensionScore {
  score: number;
  rationale: string;
  cited_rules: string[];
}

interface MatchedEvidence {
  id: string;
  label: string;
  detail: string;
  severity_flag: boolean;
  matched_key_fact: string;
  relevance_rationale: string;
}

interface Extraction {
  applicant_name: string | null;
  industry: string | null;
  employee_count: number | null;
  annual_revenue: string | null;
  key_facts: { label: string; value: string }[];
  risk_factors_present: string[];
  risk_factors_absent: string[];
  risk_factors_unknown: string[];
  prior_losses: { date: string | null; amount_usd: number | null; description: string; remediated: boolean | null }[];
  missing_info: string[];
  extraction_confidence: number;
}

interface Scoring {
  dimension_scores: Record<string, DimensionScore>;
  compositeScore: number;
  appetiteDecision: "Accept" | "Refer" | "Decline";
  decisionRationale: string;
  triggeredAdRules: string[];
  triggeredMcFailures: string[];
}

interface Pricing {
  base_rate: number;
  dimension_multipliers: Record<string, number>;
  key_loadings: { label: string; multiplier: number; driven_by: string[] }[];
  suggested_premium_min: number;
  suggested_premium_expected: number;
  suggested_premium_max: number;
}

interface BrokerQuery {
  subject: string;
  body: string;
}

interface DemoScenario {
  id: string;
  label: string;
  expectedDecision: "Accept" | "Refer" | "Decline";
  submissionText: string;
}

interface LineMeta {
  id: string;
  label: string;
  shortLabel: string;
  accentColor: string;
  isFullyWired: boolean;
  evidencePanelLabel: string;
  dimensions: Record<string, { label: string; weight: number; maxPriceLoad: number }>;
  demoScenarios: DemoScenario[];
}

const AGENT_STEPS: { agent: string; labelSuffix: string }[] = [
  { agent: "agent1_extraction", labelSuffix: "Submission Extraction" },
  { agent: "agent2_evidence_retrieval", labelSuffix: "" },
  { agent: "agent3_risk_scoring", labelSuffix: "Risk Scoring" },
  { agent: "agent4_pricing", labelSuffix: "Pricing Indicator" },
  { agent: "agent5_broker_query", labelSuffix: "Broker Query Drafter" },
  { agent: "agent6_stq", labelSuffix: "Straight-Through-Quote Decision" },
  { agent: "agent7_routing", labelSuffix: "Referral Routing" },
];

function initialSteps(line: LineMeta | undefined): StepState[] {
  return AGENT_STEPS.map((s, i) => ({
    agent: s.agent,
    label: `Agent ${i + 1} — ${s.agent === "agent2_evidence_retrieval" ? line?.evidencePanelLabel ?? "Evidence Retrieval" : s.labelSuffix}`,
    status: "pending",
    message: "Waiting to start…",
  }));
}

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

// Vertical explanation-trail wrapper: numbered marker + connecting line,
// so results read as the actual reasoning chain (input → evidence →
// scoring → pricing → drafted email) rather than a flat stack of cards.
function TrailStep({ number, isLast, children }: { number: number; isLast: boolean; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-wb-accent bg-wb-canvas text-xs font-bold text-wb-accent">
          {number}
        </span>
        {!isLast && <span className="mt-1 w-px flex-1 bg-border" />}
      </div>
      <div className="min-w-0 flex-1 pb-5">{children}</div>
    </div>
  );
}

export default function UnderwritingWorkbenchPage() {
  // useSearchParams needs a Suspense boundary in the App Router, otherwise
  // the whole route opts out of static rendering at build time.
  return (
    <Suspense fallback={null}>
      <WorkbenchInner />
    </Suspense>
  );
}

function WorkbenchInner() {
  const searchParams = useSearchParams();
  const nextRunSignal = useRequestSignal();
  const inboundId = searchParams.get("inbound");
  const surveyIdParam = searchParams.get("survey");
  const intakeIdParam = searchParams.get("intake");

  const [lines, setLines] = useState<LineMeta[]>([]);
  const [lineId, setLineId] = useState<string>("cyber");
  const [inbound, setInbound] = useState<{ id: number; subject: string | null; from_email: string | null } | null>(null);
  const [attachedSurvey, setAttachedSurvey] = useState<{
    id: number;
    file_name: string | null;
    page_count: number | null;
    finding_count: number;
    deficiency_count: number;
  } | null>(null);
  // Parsed broker attachments handed over from the Intake page. Only the id
  // and headline counts live here — the figures are re-read server-side at
  // process time, so what is scored is what the parser produced.
  const [attachedIntake, setAttachedIntake] = useState<{
    id: number;
    documentCount: number;
    claimCount: number | null;
    totalIncurred: number | null;
    locationCount: number | null;
    totalTiv: number | null;
  } | null>(null);
  const [preAnalysing, setPreAnalysing] = useState(false);
  const [preAnalysis, setPreAnalysis] = useState<{
    summary: PreAnalysisSummary;
    extraction: Extraction;
    history: InternalHistorySummary | null;
  } | null>(null);
  const [appetiteOpen, setAppetiteOpen] = useState(false);
  const [stq, setStq] = useState<StqOutput | null>(null);
  const [routing, setRouting] = useState<RoutingOutput | null>(null);
  const [stqCriteria, setStqCriteria] = useState<{ code: string; description: string }[]>([]);
  const [guidelines, setGuidelines] = useState<Record<string, string>>({});
  const [submissionText, setSubmissionText] = useState("");
  const [running, setRunning] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [steps, setSteps] = useState<StepState[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const [extraction, setExtraction] = useState<Extraction | null>(null);
  const [matchedEvidence, setMatchedEvidence] = useState<MatchedEvidence[] | null>(null);
  const [scoring, setScoring] = useState<Scoring | null>(null);
  const [pricing, setPricing] = useState<Pricing | null>(null);
  const [brokerQuery, setBrokerQuery] = useState<BrokerQuery | null>(null);
  const [submissionId, setSubmissionId] = useState<number | null>(null);
  const [agentMetrics, setAgentMetrics] = useState<{ agent: string; duration_ms: number; tokens: number; attempts: number }[]>([]);
  const [totalTokens, setTotalTokens] = useState(0);
  const [processingTimeMs, setProcessingTimeMs] = useState(0);
  const [provider, setProvider] = useState<string>("");

  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/underwriting-workbench/lines")
      .then((r) => r.json())
      .then((data) => setLines(data.lines ?? []))
      .catch(() => setLines([]));
    fetch("/api/underwriting-workbench/stq-criteria")
      .then((r) => r.json())
      .then((data) => setStqCriteria(data.criteria ?? []))
      .catch(() => setStqCriteria([]));
  }, []);

  useEffect(() => {
    fetch(`/api/underwriting-workbench/lines/${lineId}/guidelines`)
      .then((r) => r.json())
      .then((data) => setGuidelines(data.rules ?? {}))
      .catch(() => setGuidelines({}));
  }, [lineId]);

  // Opened from the Inbox: prefill the submission text and pre-select the
  // keyword-suggested line, but still require an explicit "Process
  // submission" click — same review-before-spend rule as manual upload.
  useEffect(() => {
    if (!inboundId) return;
    fetch(`/api/underwriting-workbench/inbound-email/inbox/${inboundId}`)
      .then((r) => r.json())
      .then((data) => {
        const item = data.item;
        if (!item) return;
        setSubmissionText(item.extracted_text ?? "");
        if (item.suggested_line) setLineId(item.suggested_line);
        setInbound({ id: item.id, subject: item.subject, from_email: item.from_email });
      })
      .catch(() => setInbound(null));
  }, [inboundId]);

  // Opened from the Survey Report Analyser: attach that analysis so its
  // verified, page-cited findings are weighed by the risk scorer. Only the
  // id travels in the URL — findings are re-read server-side at process time.
  useEffect(() => {
    if (!surveyIdParam) return;
    fetch(`/api/underwriting-workbench/survey-analyses/${surveyIdParam}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.analysis) return;
        setAttachedSurvey(data.analysis);
        if (data.analysis.product_line) setLineId(data.analysis.product_line);
      })
      .catch(() => setAttachedSurvey(null));
  }, [surveyIdParam]);

  useEffect(() => {
    if (!intakeIdParam) return;
    fetch(`/api/underwriting-workbench/ingest?id=${intakeIdParam}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.intake) return;
        setAttachedIntake({
          id: data.intake.id,
          documentCount: (data.intake.documents ?? []).length,
          claimCount: data.intake.total_claim_count,
          totalIncurred: data.intake.total_incurred,
          locationCount: data.intake.location_count,
          totalTiv: data.intake.total_tiv,
        });
        if (data.intake.product_line) setLineId(data.intake.product_line);
      })
      .catch(() => setAttachedIntake(null));
  }, [intakeIdParam]);

  const selectedLine = lines.find((l) => l.id === lineId);
  const dimensionLabels = Object.fromEntries(Object.entries(selectedLine?.dimensions ?? {}).map(([k, v]) => [k, v.label]));
  const dimensionWeights = Object.fromEntries(Object.entries(selectedLine?.dimensions ?? {}).map(([k, v]) => [k, v.weight]));

  const hasAnyResult = !!(extraction || matchedEvidence || scoring || pricing || brokerQuery || stq || routing);

  function selectLine(id: string) {
    setLineId(id);
    setSubmissionText("");
    setInbound(null);
    // A survey report belongs to the line it was analysed for; carrying it
    // across a manual line change would feed the wrong evidence to scoring.
    setAttachedSurvey(null);
    // Pre-analysis was extracted with the previous line's prompt guidance.
    setPreAnalysis(null);
    resetResults();
  }

  function resetResults() {
    setError(null);
    setSteps([]);
    setExtraction(null);
    setMatchedEvidence(null);
    setScoring(null);
    setPricing(null);
    setBrokerQuery(null);
    setSubmissionId(null);
    setAgentMetrics([]);
    setTotalTokens(0);
    setProcessingTimeMs(0);
    setProvider("");
    setStq(null);
    setRouting(null);
  }

  function updateStep(agent: string, patch: Partial<StepState>) {
    setSteps((prev) => prev.map((s) => (s.agent === agent ? { ...s, ...patch } : s)));
  }

  // NDJSON stream events are a loose union discriminated on `type`; each case reads only its own fields.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function handleEvent(event: any) {
    switch (event.type) {
      case "stage_start":
        updateStep(event.agent, { status: "running", message: event.message });
        break;
      case "stage_complete":
        updateStep(event.agent, { status: "done", message: event.message });
        if (event.agent === "agent1_extraction") setExtraction(event.data);
        if (event.agent === "agent2_evidence_retrieval") setMatchedEvidence(event.data);
        if (event.agent === "agent3_risk_scoring") {
          setScoring({
            dimension_scores: event.data.dimension_scores,
            compositeScore: event.data.compositeScore,
            appetiteDecision: event.data.appetiteDecision,
            decisionRationale: event.data.decisionRationale,
            triggeredAdRules: event.data.triggeredAdRules,
            triggeredMcFailures: event.data.triggeredMcFailures,
          });
        }
        if (event.agent === "agent4_pricing") setPricing(event.data);
        if (event.agent === "agent6_stq") setStq(event.data);
        if (event.agent === "agent7_routing") setRouting(event.data);
        if (event.agent === "agent5_broker_query") setBrokerQuery(event.data);
        break;
      case "stage_error":
        updateStep(event.agent, { status: "error", message: event.message });
        setError(event.message);
        break;
      case "complete":
        setSubmissionId(event.data.submission_id);
        setProvider(event.data.provider);
        setTotalTokens(event.data.totalTokens);
        setProcessingTimeMs(event.data.processingTimeMs);
        setAgentMetrics(event.data.agentMetrics ?? []);
        // Close the loop on an emailed submission: link the queue row to the
        // scored submission so the inbox shows it as done, not still pending.
        if (inbound) {
          fetch("/api/underwriting-workbench/inbound-email/inbox", {
            method: "PATCH",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ id: inbound.id, status: "processed", submission_id: event.data.submission_id }),
          }).catch(() => {
            /* non-fatal: the run itself succeeded and is already persisted */
          });
        }
        break;
      case "error":
        setError(event.message);
        break;
    }
  }

  // Step 1 of two: extraction only, so the underwriter can check what was
  // understood from the submission before authorising the metered agent run.
  async function preAnalyse() {
    if (submissionText.trim().length < 20 || preAnalysing || running) return;
    setPreAnalysing(true);
    setError(null);
    setPreAnalysis(null);
    resetResults();
    try {
      const res = await fetch("/api/underwriting-workbench/pre-analyse", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ line: lineId, submission_text: submissionText }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
      setPreAnalysis({ summary: json.summary, extraction: json.extraction, history: json.history ?? null });
    } catch (e) {
      setError(String(e));
    } finally {
      setPreAnalysing(false);
    }
  }

  // Step 2: the underwriter has seen the pre-analysis and authorised the run.
  // The reviewed extraction is passed back so Agent 1 isn't paid for twice.
  async function run() {
    if (submissionText.trim().length < 20 || running) return;
    // Cancelled if the underwriter leaves the page: the run continues and is
    // saved server-side, but nothing keeps streaming it to a page that is gone.
    const signal = nextRunSignal();
    setRunning(true);
    setError(null);
    setSteps(initialSteps(selectedLine));
    try {
      const res = await fetch("/api/underwriting-workbench/process-submission", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          line: lineId,
          submission_text: submissionText,
          ...(attachedSurvey ? { survey_analysis_id: attachedSurvey.id } : {}),
          ...(attachedIntake ? { intake_id: attachedIntake.id } : {}),
          ...(preAnalysis ? { extraction: preAnalysis.extraction } : {}),
        }),
        signal,
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const chunks = buffer.split("\n");
        buffer = chunks.pop() ?? "";
        for (const chunk of chunks) {
          if (chunk.trim()) handleEvent(JSON.parse(chunk));
        }
      }
      if (buffer.trim()) handleEvent(JSON.parse(buffer));

      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (e) {
      // Leaving the page is not a failure to report.
      if (!isAbortError(e)) setError(String(e));
    } finally {
      setRunning(false);
    }
  }

  async function handleFileUpload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/underwriting-workbench/extract-document", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
      setSubmissionText(json.text);
    } catch (e) {
      setError(`Document extraction failed: ${String(e)}`);
    } finally {
      setUploading(false);
    }
  }

  function copyEmail() {
    if (!brokerQuery) return;
    navigator.clipboard.writeText(`${brokerQuery.subject}\n\n${brokerQuery.body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Operations", "Risk assessment"]}
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="assess"
      workspace={{ name: "Underwriting", scope: "Commercial Property · Cyber" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-4">
          <h1 className="text-[26px] font-semibold tracking-tight">Risk assessment</h1>
          <p className="text-sm text-wb-ink-muted">
            Raw submission to appetite decision, across any P&amp;C line — every figure cited, every step visible.
          </p>
        </div>

        {/* Line picker */}
        <div className="mb-6 flex flex-wrap gap-1.5">
          {lines.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => selectLine(l.id)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                lineId === l.id
                  ? "border-wb-accent bg-wb-accent text-wb-accent-ink"
                  : "border-wb-line hover:bg-wb-canvas"
              )}
            >
              {l.shortLabel}
              {!l.isFullyWired && (
                <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[10px] font-semibold dark:bg-white/10">
                  stub
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[400px,1fr]">
          {/* Intake */}
          <div className="space-y-4">
            <section className="rounded-xl border bg-wb-surface p-4">
              <h2 className="mb-2 text-sm font-semibold">New submission — {selectedLine?.label ?? "…"}</h2>
              {selectedLine && !selectedLine.isFullyWired && (
                <p className="mb-2 rounded-md border border-wb-warn bg-wb-warn-surface p-2 text-xs text-wb-warn">
                  This line is a config stub — guidelines and dimensions are illustrative placeholders, not calibrated underwriting judgment.
                </p>
              )}
              {inbound && (
                <p className="mb-2 flex items-start gap-1.5 rounded-md border border-wb-info bg-wb-info-surface p-2 text-xs text-wb-info">
                  <Mail className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  <span>
                    From email: <span className="font-medium">{inbound.subject || "(no subject)"}</span>
                    {inbound.from_email ? ` — ${inbound.from_email}` : ""}. Review the extracted text below, confirm the
                    product line, then process.
                  </span>
                </p>
              )}
              {attachedSurvey && (
                <p className="mb-2 flex items-start gap-1.5 rounded-md border border-wb-accent bg-wb-accent-surface p-2 text-xs text-[var(--wb-accent)]">
                  <FileSearch className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  <span>
                    Survey attached:{" "}
                    <span className="font-medium">{attachedSurvey.file_name ?? `analysis #${attachedSurvey.id}`}</span> —{" "}
                    {attachedSurvey.finding_count} verified finding
                    {attachedSurvey.finding_count === 1 ? "" : "s"}
                    {attachedSurvey.deficiency_count > 0
                      ? ` including ${attachedSurvey.deficiency_count} deficienc${attachedSurvey.deficiency_count === 1 ? "y" : "ies"}`
                      : ""}
                    . These will be weighed as first-hand survey evidence during risk scoring.
                  </span>
                </p>
              )}
              {attachedIntake && (
                <p className="mb-2 flex items-start gap-1.5 rounded-md border border-wb-info bg-wb-info-surface p-2 text-xs text-wb-info">
                  <FileStack className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  <span>
                    Parsed attachments attached:{" "}
                    <span className="font-medium">{attachedIntake.documentCount} document(s)</span>
                    {attachedIntake.claimCount != null
                      ? ` · ${attachedIntake.claimCount} claim(s) totalling ${(attachedIntake.totalIncurred ?? 0).toLocaleString("en-GB", { maximumFractionDigits: 0 })} incurred`
                      : ""}
                    {attachedIntake.locationCount != null
                      ? ` · ${attachedIntake.locationCount} location(s), TIV ${(attachedIntake.totalTiv ?? 0).toLocaleString("en-GB", { maximumFractionDigits: 0 })}`
                      : ""}
                    . Every figure was totalled in code from the broker&apos;s spreadsheets and is given to the risk
                    scorer as fact, not re-read from prose.
                  </span>
                </p>
              )}
              <textarea
                value={submissionText}
                onChange={(e) => setSubmissionText(e.target.value)}
                placeholder="Paste the raw submission text here, or upload a document below…"
                rows={11}
                className="w-full resize-y rounded-md border bg-wb-canvas p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleFileUpload(file);
                }}
                onClick={() => fileInput.current?.click()}
                className="mt-2 flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed p-3 text-center text-xs text-wb-ink-muted hover:bg-wb-canvas"
              >
                {uploading ? (
                  <>
                    <AiThinking className="size-4" />
                    Extracting text…
                  </>
                ) : (
                  <>
                    <Upload className="size-4" aria-hidden />
                    Drop a PDF, Word doc, or text file here, or click to browse
                  </>
                )}
                <input
                  ref={fileInput}
                  type="file"
                  accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                  hidden
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file);
                    e.target.value = "";
                  }}
                />
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedLine?.demoScenarios.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    title={`Expected: ${s.expectedDecision}`}
                    onClick={() => setSubmissionText(s.submissionText)}
                    className="rounded-full border px-2.5 py-1 text-xs hover:bg-wb-canvas"
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="mt-3 flex gap-2">
                <Button
                  onClick={preAnalyse}
                  disabled={preAnalysing || running || submissionText.trim().length < 20}
                  className="flex-1"
                >
                  {preAnalysing ? (
                    <AiThinking className="size-4" />
                  ) : (
                    <ClipboardCheck className="size-4" aria-hidden />
                  )}
                  {preAnalysing ? "Pre-analysing…" : "Submit details"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setAppetiteOpen(true)}
                  title="Check appetite before running the agents"
                >
                  <BookOpen className="size-4" aria-hidden />
                  Appetite
                </Button>
              </div>

              {error && (
                <p className="mt-2 rounded-md border border-wb-alert bg-wb-alert-surface p-2 text-xs text-wb-alert">
                  {error}
                </p>
              )}
            </section>

            {preAnalysis && (
              <PreAnalysisCard
                summary={preAnalysis.summary}
                history={preAnalysis.history}
                lineLabel={selectedLine?.label ?? "…"}
                running={running}
                onRun={run}
                onDiscard={() => {
                  setPreAnalysis(null);
                  resetResults();
                }}
              />
            )}

            {steps.length > 0 && <StepTracker steps={steps} />}
          </div>

          {/* Results — explanation trail */}
          <div ref={resultsRef} className="space-y-1">
            {!hasAnyResult && !running && (
              <div className="flex h-64 items-center justify-center rounded-xl border border-dashed text-sm text-wb-ink-muted">
                Process a submission to see the agent-by-agent underwriting workflow here.
              </div>
            )}

            {hasAnyResult && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-wb-surface p-4"
                >
                  <div>
                    <p className="text-sm font-semibold">{extraction?.applicant_name ?? "Extracting applicant…"}</p>
                    {submissionId && (
                      <p className="text-xs text-wb-ink-muted">
                        {(processingTimeMs / 1000).toFixed(1)}s · {totalTokens.toLocaleString()} tokens · {provider}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {scoring && <DecisionChip decision={scoring.appetiteDecision} prefix="Appetite" />}
                    {submissionId && (
                      <Button size="sm" onClick={() => setChatOpen(true)}>
                        <MessageSquareText className="size-4" aria-hidden />
                        Ask about this submission
                      </Button>
                    )}
                  </div>
                </motion.div>

                {scoring?.appetiteDecision === "Decline" && (
                  <div className="mb-4 flex items-start gap-2 rounded-xl border border-wb-alert bg-wb-alert-surface p-3 text-sm text-wb-alert">
                    <ShieldQuestion className="mt-0.5 size-4 shrink-0" aria-hidden />
                    <div>
                      <p className="font-semibold">Auto-decline — significant-effect decision</p>
                      <RationaleWithRules
                        text={scoring.decisionRationale}
                        guidelines={guidelines}
                        extraRuleIds={[...scoring.triggeredAdRules, ...scoring.triggeredMcFailures]}
                        heading="What each cited rule requires"
                      />
                    </div>
                  </div>
                )}

                {agentMetrics.length > 0 && (
                  <div className="mb-4">
                    <PerfStrip metrics={agentMetrics} provider={provider} />
                  </div>
                )}

                <TrailStep number={1} isLast={false}>
                  <AgentCard
                    title="Submission Extraction"
                    badge={extraction && <span className="text-xs text-wb-ink-muted">confidence {extraction.extraction_confidence}/100</span>}
                  >
                    {extraction ? (
                      <>
                        <Field label="Industry">{extraction.industry ?? "—"}</Field>
                        <Field label="Employees">{extraction.employee_count ?? "—"}</Field>
                        <Field label="Revenue">{extraction.annual_revenue ?? "—"}</Field>
                        <Field label="Key facts">
                          {extraction.key_facts.map((f) => `${f.label}: ${f.value}`).join(" · ") || "—"}
                        </Field>
                        <Field label="Risk factors absent">{extraction.risk_factors_absent.join(", ") || "None"}</Field>
                        {extraction.missing_info.length > 0 && (
                          <Field label="Missing info">{extraction.missing_info.join(", ")}</Field>
                        )}
                      </>
                    ) : (
                      <p className="text-xs text-wb-ink-muted">Waiting…</p>
                    )}
                  </AgentCard>
                </TrailStep>

                <TrailStep number={2} isLast={false}>
                  <AgentCard
                    title={selectedLine?.evidencePanelLabel ?? "Evidence Retrieval"}
                    isDeterministic
                    badge={matchedEvidence && <span className="text-xs text-wb-ink-muted">{matchedEvidence.length} matches</span>}
                  >
                    {matchedEvidence ? (
                      matchedEvidence.length === 0 ? (
                        <p className="text-xs text-wb-ink-muted">No key facts matched a reference evidence entry.</p>
                      ) : (
                        <ul className="space-y-2">
                          {matchedEvidence.map((ev) => (
                            <li key={ev.id} className="rounded-md border-l-2 border-wb-info bg-wb-canvas p-2">
                              <p className="flex items-center gap-2 text-sm">
                                <span className="font-mono font-semibold">{ev.label}</span>
                                {ev.severity_flag && (
                                  <span className="rounded-full bg-wb-alert-surface px-1.5 py-0.5 text-[10px] font-semibold text-wb-alert">
                                    high severity
                                  </span>
                                )}
                              </p>
                              <p className="mt-1 text-xs text-wb-ink-muted">{ev.relevance_rationale}</p>
                            </li>
                          ))}
                        </ul>
                      )
                    ) : (
                      <p className="text-xs text-wb-ink-muted">Waiting…</p>
                    )}
                  </AgentCard>
                </TrailStep>

                <TrailStep number={3} isLast={false}>
                  <AgentCard
                    title="Risk Scoring & Decision"
                    badge={scoring && <span className="text-xs font-semibold">composite {scoring.compositeScore}/100</span>}
                  >
                    {scoring ? (
                      <>
                        <DimensionChart
                          dimensionScores={scoring.dimension_scores}
                          dimensionLabels={dimensionLabels}
                          dimensionWeights={dimensionWeights}
                          guidelines={guidelines}
                        />
                        {(scoring.triggeredAdRules.length > 0 || scoring.triggeredMcFailures.length > 0) && (
                          <div className="rounded-md border border-wb-warn bg-wb-warn-surface p-3">
                            <p className="mb-2 text-xs font-semibold text-wb-warn">
                              Rules triggered on this risk — these are what forced the outcome
                            </p>
                            <RuleExplainedList
                              ruleIds={[...scoring.triggeredAdRules, ...scoring.triggeredMcFailures]}
                              guidelines={guidelines}
                              heading="Requirement that was not met"
                            />
                          </div>
                        )}
                        <div className="rounded-md border bg-wb-canvas p-3">
                          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-wb-ink-muted">
                            Overall decision rationale
                          </p>
                          <RationaleWithRules
                            text={scoring.decisionRationale}
                            guidelines={guidelines}
                            heading="Rules referenced above, in full"
                          />
                        </div>
                      </>
                    ) : (
                      <p className="text-xs text-wb-ink-muted">Waiting…</p>
                    )}
                  </AgentCard>
                </TrailStep>

                <TrailStep number={4} isLast={false}>
                  <AgentCard
                    title="Pricing Indicator"
                    isDeterministic
                    badge={pricing && <span className="text-xs font-semibold">{usd(pricing.suggested_premium_expected)}</span>}
                  >
                    {pricing ? (
                      <PricingBuildup
                        baseRate={pricing.base_rate}
                        keyLoadings={pricing.key_loadings}
                        min={pricing.suggested_premium_min}
                        expected={pricing.suggested_premium_expected}
                        max={pricing.suggested_premium_max}
                      />
                    ) : (
                      <p className="text-xs text-wb-ink-muted">Waiting…</p>
                    )}
                  </AgentCard>
                </TrailStep>

                <TrailStep number={5} isLast={false}>
                  <AgentCard
                    title="Broker Query Drafter"
                    badge={
                      brokerQuery && (
                        <Button variant="outline" size="sm" onClick={copyEmail}>
                          {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                          {copied ? "Copied" : "Copy"}
                        </Button>
                      )
                    }
                  >
                    {brokerQuery ? (
                      <>
                        <p className="font-mono text-xs font-semibold">{brokerQuery.subject}</p>
                        <div className="whitespace-pre-wrap rounded-md border bg-wb-canvas p-3 text-sm leading-relaxed">
                          {brokerQuery.body}
                        </div>
                      </>
                    ) : (
                      <p className="text-xs text-wb-ink-muted">Waiting…</p>
                    )}
                  </AgentCard>
                </TrailStep>

                <TrailStep number={6} isLast={false}>
                  <AgentCard
                    title="Straight-Through-Quote Decision"
                    isDeterministic
                    badge={
                      stq && (
                        <span className="text-xs font-semibold">
                          {stq.stq_eligible ? "Eligible" : `${stq.failed_criteria.length} failed`}
                        </span>
                      )
                    }
                  >
                    {stq ? (
                      <StqPanel stq={stq} allCriteria={stqCriteria} />
                    ) : (
                      <p className="text-xs text-wb-ink-muted">Waiting…</p>
                    )}
                  </AgentCard>
                </TrailStep>

                <TrailStep number={7} isLast={true}>
                  <AgentCard
                    title="Referral Routing"
                    badge={routing && <span className="text-xs font-semibold">{routing.targetLabel}</span>}
                  >
                    {routing ? (
                      <RoutingPanel routing={routing} />
                    ) : (
                      <p className="text-xs text-wb-ink-muted">Waiting…</p>
                    )}
                  </AgentCard>
                </TrailStep>

                {submissionId && scoring && (
                  <div className="pt-1">
                    <DecisionFeedback
                      submissionId={submissionId}
                      aiDecision={scoring.appetiteDecision}
                      availableRules={[...scoring.triggeredAdRules, ...scoring.triggeredMcFailures]}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {submissionId && (
        <CopilotChat
          submissionId={submissionId}
          applicantName={extraction?.applicant_name ?? "this submission"}
          open={chatOpen}
          onClose={() => setChatOpen(false)}
        />
      )}

      {/* Available at any point, including before a submission exists —
          appetite lookup is a pre-decision question. */}
      <AppetiteCopilot
        lineId={lineId}
        lineLabel={selectedLine?.label ?? "…"}
        variant="drawer"
        open={appetiteOpen}
        onClose={() => setAppetiteOpen(false)}
      />
    </WorkbenchShell>
  );
}
