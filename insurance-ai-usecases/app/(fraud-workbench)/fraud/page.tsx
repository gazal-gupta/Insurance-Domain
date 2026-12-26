"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Play, Loader2, MessageSquareText, FileSpreadsheet, Upload, Network } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AppHeader } from "@/components/fraud-workbench/panels/app-header";
import { RiskBandChip } from "@/components/fraud-workbench/panels/status";
import { AgentCard, Field } from "@/components/fraud-workbench/panels/agent-card";
import { DimensionChart } from "@/components/fraud-workbench/panels/dimension-chart";
import { PipelineProgress } from "@/components/fraud-workbench/panels/pipeline-progress";
import { PerfStrip } from "@/components/fraud-workbench/panels/perf-strip";
import { GuardrailBanner } from "@/components/fraud-workbench/panels/guardrail-banner";
import { SiuCaseFilePanel } from "@/components/fraud-workbench/panels/siu-case-file";
import { EntityNetworkGraph } from "@/components/fraud-workbench/panels/entity-network-graph";
import { CopilotChat } from "@/components/fraud-workbench/panels/copilot-chat";

interface DimensionScore {
  score: number;
  quote: string;
  rationale: string;
}

interface EntityTypeConfig {
  key: string;
  label: string;
}

interface DemoScenario {
  id: string;
  label: string;
  narrative: string;
}

interface LineMeta {
  id: string;
  label: string;
  shortLabel: string;
  accentColor: string;
  isFullyWired: boolean;
  entityTypes: EntityTypeConfig[];
  dimensions: Record<string, { label: string; weight: number; description: string }>;
  demoScenarios: DemoScenario[];
}

interface MatchedScenario {
  scenario_id: string;
  label: string;
  confidence: number;
  matched_signals: string[];
}

interface ExtractedEntity {
  entity_type: string;
  value: string;
}

interface PipelineResponse {
  claim_id: number;
  claim_ref: string;
  line: string;
  processing_time_ms: number;
  overall_summary: string;
  ring_detected: boolean;
  connection_count: number;
  extraction: {
    claimant_name: string | null;
    incident_date: string | null;
    incident_summary: string | null;
    claimed_amount: number | null;
    entities: ExtractedEntity[];
    extraction_confidence: number;
  };
  dimensionScores: Record<string, DimensionScore>;
  fraudScore: number;
  riskBand: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  matchedScenarios: MatchedScenario[];
  siuCaseFile: {
    summary: string;
    fraud_type_classification: string;
    evidence_inventory: { item: string; source: string }[];
    investigation_plan: string[];
    interview_questions: string[];
    document_requests: string[];
  } | null;
  totalTokens: number;
  agentMetrics: { agent: string; duration_ms: number; tokens: number; attempts: number }[];
}

interface BatchRow {
  ref: string;
  band: string;
  score: number;
  error?: string;
}

interface AuditEntry {
  agent_name: string;
  prompt_sent: string;
  model_output: unknown;
  guardrail_triggered: boolean;
  duration_ms: number | null;
  tokens: number | null;
}

export default function FraudWorkbenchPage() {
  const router = useRouter();
  const [lines, setLines] = useState<LineMeta[]>([]);
  const [lineId, setLineId] = useState<string>("motor");
  const [narrative, setNarrative] = useState("");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PipelineResponse | null>(null);
  const [audit, setAudit] = useState<Record<string, AuditEntry> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [batch, setBatch] = useState<BatchRow[]>([]);
  const [batchProgress, setBatchProgress] = useState<string | null>(null);
  const csvInput = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/fraud-workbench/lines")
      .then((r) => r.json())
      .then((data) => setLines(data.lines ?? []))
      .catch(() => setLines([]));
  }, []);

  const selectedLine = lines.find((l) => l.id === lineId);

  function selectLine(id: string) {
    setLineId(id);
    setNarrative("");
    setResult(null);
    setError(null);
  }

  async function processOne(text: string, line: string): Promise<PipelineResponse> {
    const res = await fetch("/api/fraud-workbench/process-claim", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ line, narrative: text }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.detail ?? json.error ?? `HTTP ${res.status}`);
    return json;
  }

  async function run() {
    if (narrative.trim().length < 20 || running) return;
    setRunning(true);
    setError(null);
    setResult(null);
    setAudit(null);
    try {
      const json = await processOne(narrative, lineId);
      setResult(json);
      const auditRes = await fetch(`/api/fraud-workbench/claims/${json.claim_id}/audit`);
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
    const rows = text
      .split(/\r?\n/)
      .map((l) => l.replace(/^"|"$/g, "").trim())
      .filter((l) => l.length >= 20 && !/^(narrative|claim)/i.test(l));
    if (rows.length === 0) {
      setError("No usable narrative rows found in the CSV (one claim per line, min 20 chars).");
      return;
    }
    setBatch([]);
    const claimIds: number[] = [];
    for (let i = 0; i < rows.length; i++) {
      setBatchProgress(`Processing claim ${i + 1} of ${rows.length}…`);
      try {
        const r = await processOne(rows[i], lineId);
        claimIds.push(r.claim_id);
        setBatch((b) => [...b, { ref: r.claim_ref, band: r.riskBand, score: r.fraudScore }]);
      } catch (e) {
        setBatch((b) => [...b, { ref: `row ${i + 1}`, band: "—", score: 0, error: String(e) }]);
      }
    }
    setBatchProgress(null);
    if (claimIds.length > 0) {
      router.push(`/fraud/triage?ids=${claimIds.join(",")}&sort=fraud_score&dir=desc`);
    }
  }

  return (
    <>
      <AppHeader active="workbench" />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-4">
          <h1 className="text-xl font-bold">Fraud Detection Workbench</h1>
          <p className="text-sm text-muted-foreground">
            Claim narrative to SIU case file, across any line of business — every flag cited.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap gap-1.5">
          {lines.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => selectLine(l.id)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                lineId === l.id ? "text-white" : "hover:bg-muted"
              )}
              style={lineId === l.id ? { backgroundColor: l.accentColor, borderColor: l.accentColor } : undefined}
            >
              {l.shortLabel}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[400px,1fr]">
          <div className="space-y-4">
            <section className="rounded-xl border bg-card p-4">
              <h2 className="mb-2 text-sm font-semibold">New claim — {selectedLine?.label ?? "…"}</h2>
              <textarea
                value={narrative}
                onChange={(e) => setNarrative(e.target.value)}
                placeholder="Paste the raw claim narrative here…"
                rows={12}
                className="w-full resize-y rounded-md border bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedLine?.demoScenarios.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setNarrative(s.narrative)}
                    className="rounded-full border px-2.5 py-1 text-xs hover:bg-muted"
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="mt-3 flex gap-2">
                <Button onClick={run} disabled={running || narrative.trim().length < 20} className="flex-1">
                  {running ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Play className="size-4" aria-hidden />}
                  {running ? "Processing…" : "Process claim"}
                </Button>
                <Button variant="outline" onClick={() => csvInput.current?.click()} disabled={running || !!batchProgress} title="One narrative per line">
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
                        <th className="py-1 pr-2 font-medium">Risk band</th>
                        <th className="py-1 font-medium">Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {batch.map((row, i) => (
                        <tr key={i} className="border-b last:border-0">
                          <td className="py-1 pr-2 font-mono">{row.ref}</td>
                          <td className="py-1 pr-2">{row.error ? `failed: ${row.error.slice(0, 40)}` : row.band}</td>
                          <td className="py-1">{row.score || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {(running || result) && <PipelineProgress running={running} done={!!result} />}
          </div>

          <div ref={resultsRef} className="space-y-4">
            {!result && !running && (
              <div className="flex h-64 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
                Process a claim to see the agent-by-agent fraud analysis here.
              </div>
            )}

            {result && (
              <>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
                  <div>
                    <p className="font-mono text-sm font-semibold">{result.claim_ref}</p>
                    <p className="text-xs text-muted-foreground">
                      {(result.processing_time_ms / 1000).toFixed(1)}s · {result.totalTokens.toLocaleString()} tokens · £0.00 (free tier)
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <RiskBandChip band={result.riskBand} prefix="Risk" />
                    {result.ring_detected && <RiskBandChip band="CRITICAL" prefix="Ring detected" />}
                    <Button size="sm" onClick={() => setChatOpen(true)}>
                      <MessageSquareText className="size-4" aria-hidden />
                      Ask about this claim
                    </Button>
                  </div>
                </motion.div>

                <GuardrailBanner />

                <PerfStrip metrics={result.agentMetrics} />

                <AgentCard
                  agentKey="agent1_extraction"
                  title="Agent 1 — Claim Extraction"
                  audit={audit}
                  badge={<span className="text-xs text-muted-foreground">confidence {result.extraction.extraction_confidence}/100</span>}
                >
                  <Field label="Claimant">{result.extraction.claimant_name ?? "—"}</Field>
                  <Field label="Incident">
                    {result.extraction.incident_date ?? "—"} · {result.extraction.incident_summary ?? "—"}
                  </Field>
                  <Field label="Claimed amount">{result.extraction.claimed_amount != null ? `£${result.extraction.claimed_amount.toLocaleString()}` : "—"}</Field>
                  <Field label="Entities">
                    {result.extraction.entities.map((e) => `${e.entity_type}: ${e.value}`).join(" · ") || "None extracted"}
                  </Field>
                </AgentCard>

                <AgentCard
                  agentKey="agent2_dimension_scorer"
                  title="Agent 2 — Fraud Dimension Scorer"
                  audit={audit}
                  badge={<span className="text-xs font-semibold">fraud score {result.fraudScore}/100</span>}
                >
                  {selectedLine && <DimensionChart dimensionScores={result.dimensionScores} dimensionLabels={selectedLine.dimensions} />}
                  <p className="text-sm text-muted-foreground">{result.overall_summary}</p>
                </AgentCard>

                <AgentCard
                  agentKey="agent3_entity_link"
                  title="Agent 3 — Entity Link & Ring Detection"
                  audit={audit}
                  isDeterministic
                  badge={<span className="text-xs text-muted-foreground">{result.connection_count} connected claim(s)</span>}
                >
                  <div className="flex items-center gap-2 text-sm">
                    <Network className="size-4 text-muted-foreground" aria-hidden />
                    {result.connection_count === 0
                      ? "No shared entities found with prior claims on this line."
                      : `${result.connection_count} prior claim(s) share at least one entity with this claim.`}
                  </div>
                  <EntityNetworkGraph claimId={result.claim_id} />
                </AgentCard>

                <AgentCard
                  agentKey="agent4_scenario_matcher"
                  title="Agent 4 — Scenario Matcher"
                  audit={audit}
                  isDeterministic
                  badge={<span className="text-xs text-muted-foreground">{result.matchedScenarios.length} match(es)</span>}
                >
                  {result.matchedScenarios.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No known fraud archetype matched this narrative.</p>
                  ) : (
                    <ul className="space-y-2">
                      {result.matchedScenarios.map((m) => (
                        <li key={m.scenario_id} className="rounded-md border-l-2 border-red-400 bg-muted p-2">
                          <p className="flex items-center gap-2 text-sm">
                            <span className="font-mono font-semibold">{m.scenario_id}</span>
                            {m.label}
                            <span className="ml-auto text-xs font-semibold">{m.confidence}% match</span>
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">Matched signals: {m.matched_signals.join(", ")}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </AgentCard>

                {result.siuCaseFile && (
                  <AgentCard agentKey="agent5_siu_case_file" title="Agent 5 — SIU Case File" audit={audit}>
                    <SiuCaseFilePanel caseFile={result.siuCaseFile} claimRef={result.claim_ref} />
                  </AgentCard>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {result && (
        <CopilotChat claimId={result.claim_id} claimRef={result.claim_ref} open={chatOpen} onClose={() => setChatOpen(false)} />
      )}
    </>
  );
}
