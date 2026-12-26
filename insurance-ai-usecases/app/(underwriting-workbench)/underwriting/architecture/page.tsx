"use client";

import { ReactNode } from "react";
import {
  Network,
  Cpu,
  Code2,
  ShieldCheck,
  Database,
  ArrowDown,
  FileText,
  Mail,
  Upload,
  FileSearch,
  BookOpen,
  MessageSquareText,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AppHeader } from "@/components/underwriting-workbench/panels/app-header";

type Kind = "llm" | "code" | "hybrid";

const KIND_META: Record<Kind, { label: string; classes: string; Icon: typeof Cpu }> = {
  llm: {
    label: "LLM",
    classes: "border-violet-300 bg-violet-50 dark:border-violet-800 dark:bg-violet-950",
    Icon: Cpu,
  },
  code: {
    label: "Deterministic code",
    classes: "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950",
    Icon: Code2,
  },
  hybrid: {
    label: "Code decides · LLM drafts",
    classes: "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950",
    Icon: Network,
  },
};

function KindBadge({ kind }: { kind: Kind }) {
  const { label, Icon } = KIND_META[kind];
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border bg-background/70 px-2 py-0.5 text-[10px] font-semibold">
      <Icon className="size-3" aria-hidden />
      {label}
    </span>
  );
}

function AgentNode({
  n,
  title,
  kind,
  checks,
  why,
}: {
  n: string;
  title: string;
  kind: Kind;
  checks: string;
  why: string;
}) {
  return (
    <div className={cn("rounded-xl border-2 p-3", KIND_META[kind].classes)}>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-bold">
          <span className="flex size-6 items-center justify-center rounded-full border-2 border-current text-[11px]">
            {n}
          </span>
          {title}
        </h3>
        <KindBadge kind={kind} />
      </div>
      <p className="text-xs">
        <span className="font-semibold">Checks:</span> {checks}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        <span className="font-semibold">Why this design:</span> {why}
      </p>
    </div>
  );
}

function Arrow({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center py-1">
      <ArrowDown className="size-4 text-muted-foreground" aria-hidden />
      {label && <span className="mt-0.5 text-[10px] text-muted-foreground">{label}</span>}
    </div>
  );
}

function SideCard({
  title,
  Icon,
  kind,
  children,
}: {
  title: string;
  Icon: typeof Cpu;
  kind: Kind;
  children: ReactNode;
}) {
  return (
    <div className={cn("rounded-xl border p-3", KIND_META[kind].classes)}>
      <div className="mb-1 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold">
          <Icon className="size-4" aria-hidden />
          {title}
        </h3>
        <KindBadge kind={kind} />
      </div>
      <div className="text-xs text-muted-foreground">{children}</div>
    </div>
  );
}

export default function ArchitecturePage() {
  return (
    <>
      <AppHeader active="architecture" />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6">
          <h1 className="flex items-center gap-2 text-xl font-bold">
            <Network className="size-5 text-[#0891B2]" aria-hidden />
            Workbench Architecture
          </h1>
          <p className="text-sm text-muted-foreground">
            End-to-end flow of a submission through the agents, showing which steps a model performs and which are
            deterministic code — and why each is where it is.
          </p>
        </div>

        {/* Legend */}
        <div className="mb-6 flex flex-wrap gap-2">
          {(Object.keys(KIND_META) as Kind[]).map((k) => (
            <span
              key={k}
              className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium", KIND_META[k].classes)}
            >
              <KindBadge kind={k} />
            </span>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr,320px]">
          {/* Main pipeline */}
          <div>
            <section className="rounded-xl border bg-card p-4">
              <h2 className="mb-3 text-sm font-semibold">1 · Intake — how a submission arrives</h2>
              <div className="grid gap-2 sm:grid-cols-3">
                {[
                  { Icon: FileText, label: "Pasted text", detail: "Broker narrative pasted directly" },
                  { Icon: Upload, label: "Document upload", detail: "PDF / DOCX / TXT, text extracted server-side" },
                  { Icon: Mail, label: "Inbound email", detail: "Webhook → Inbox → review before processing" },
                ].map((s) => (
                  <div key={s.label} className="rounded-lg border bg-background p-2.5">
                    <p className="flex items-center gap-1.5 text-xs font-semibold">
                      <s.Icon className="size-3.5" aria-hidden />
                      {s.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{s.detail}</p>
                  </div>
                ))}
              </div>
              <p className="mt-2 rounded-md border border-dashed p-2 text-[11px] text-muted-foreground">
                No intake path auto-runs the pipeline. Every route lands the text in the workbench for a human to review
                first — processing is slow and metered, and a submission record is a durable artefact.
              </p>
            </section>

            <Arrow label="underwriter reviews the text" />

            <section className="rounded-xl border-2 border-[#0891B2]/40 bg-card p-4">
              <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck className="size-4 text-[#0891B2]" aria-hidden />
                2 · Pre-analysis gate
              </h2>
              <p className="mb-2 text-xs text-muted-foreground">
                Agent 1 runs alone (~5s, ~1k tokens) and shows applicant, region, risk type, risk value and confidence.
                The underwriter authorises the rest — and the reviewed extraction is reused, so Agent 1 is never paid
                for twice.
              </p>
              <KindBadge kind="llm" />
            </section>

            <Arrow label="underwriter presses “Run agents”" />

            <div className="space-y-2">
              <AgentNode
                n="1"
                title="Submission Extraction"
                kind="llm"
                checks="Applicant, industry, revenue, key facts, risk factors present/absent/unknown, prior losses, missing information, confidence."
                why="Free text has no structure; this is exactly what language models are good at. Everything downstream reads structured fields, not prose."
              />
              <Arrow />
              <AgentNode
                n="2"
                title="Evidence Retrieval"
                kind="code"
                checks="Extracted facts matched against the line's reference corpus — CISA KEV for Cyber, CAT/hazard zones for Property."
                why="A model asked for a CVE will invent one. The identifier can only come from the corpus, so fabrication is impossible by construction."
              />
              <Arrow />
              <AgentNode
                n="3"
                title="Risk Scoring"
                kind="llm"
                checks="Each dimension scored 0–100 against the appetite guidelines, citing the rules that drove it. Verified survey findings weigh as first-hand evidence."
                why="Weighing narrative evidence against written rules is judgement work. The model must cite rule IDs so every score is checkable."
              />
              <Arrow />
              <AgentNode
                n="—"
                title="Composite score & appetite decision"
                kind="code"
                checks="Weighted composite from the line's dimension weights; any AD-* trigger or two MC-* failures force Decline regardless of score."
                why="The decision itself is never the model's to make. One bad call must not be able to silently upgrade a Decline to an Accept."
              />
              <Arrow />
              <AgentNode
                n="4"
                title="Pricing Indicator"
                kind="code"
                checks="Base rate from the line's class/revenue table, multiplied by per-dimension loadings derived from the scores."
                why="A model must never invent a price. Rates come from a table; multipliers are a formula over scores, traceable to the rules behind them."
              />
              <Arrow />
              <AgentNode
                n="6"
                title="Straight-Through-Quote Decision"
                kind="code"
                checks="Nine named criteria (STQ-1…STQ-9): decision, AD/MC rules, composite, confidence, missing info, severe evidence, survey deficiencies, authority limit."
                why="Auto-quoting is a significant-effect decision. Identical inputs must always give an identical answer, and every failure names the fact that caused it."
              />
              <Arrow />
              <AgentNode
                n="7"
                title="Referral Routing"
                kind="hybrid"
                checks="Target desk (Auto-quote / Underwriter / Senior UW / CUO), priority, and the reasons — then a drafted handover briefing."
                why="Routing below the authority a risk warrants is a control failure, so the target is rule-derived. Only the briefing prose is model-written."
              />
              <Arrow />
              <AgentNode
                n="5"
                title="Broker Query Drafter"
                kind="llm"
                checks="Drafts the follow-up email requesting exactly the missing information Agent 1 identified."
                why="Pure drafting from a known list, with no decision authority — the safest possible use of a model."
              />
            </div>

            <Arrow label="results shown, then…" />

            <section className="rounded-xl border-2 border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950">
              <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold">
                <RefreshCw className="size-4" aria-hidden />
                8 · Underwriting Feedback Loop
              </h2>
              <p className="text-xs text-muted-foreground">
                The underwriter records whether they agreed or overrode, with a rationale and the rules they judged
                misapplied. Override statistics are computed in code; the model may only interpret those figures. This is
                what makes the pipeline improvable rather than merely auditable.
              </p>
            </section>
          </div>

          {/* Side systems + guardrails */}
          <div className="space-y-4">
            <section>
              <h2 className="mb-2 text-sm font-semibold">Supporting systems</h2>
              <div className="space-y-2">
                <SideCard title="Survey Report Analyser" Icon={FileSearch} kind="hybrid">
                  Chunks a surveyor PDF on topic boundaries (code), extracts findings per risk category (LLM), then
                  verifies each quote against the source before display (code). Scanned reports route through a vision
                  model first. Findings feed Agent 3 as first-hand evidence.
                </SideCard>
                <SideCard title="Appetite Copilot" Icon={BookOpen} kind="llm">
                  Standalone appetite lookup, available before any submission exists. Restricted to one line&apos;s
                  guidelines; cited rule IDs are checked against the document and flagged if invented.
                </SideCard>
                <SideCard title="Submission Copilot" Icon={MessageSquareText} kind="llm">
                  Q&amp;A scoped to one processed submission — its extracted data, matched evidence, decision and the
                  appetite guidelines. Refuses anything outside that scope.
                </SideCard>
              </div>
            </section>

            <section className="rounded-xl border bg-card p-3">
              <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                <ShieldCheck className="size-4 text-[#0891B2]" aria-hidden />
                Guardrails
              </h2>
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                {[
                  "Evidence IDs and base rates are never model-generated.",
                  "AD/MC rules force Decline in code, not by model judgement.",
                  "Per-line corrections catch rules a small model misapplies (e.g. partial vs total MFA absence).",
                  "Survey findings are blocked unless their quote is located in the source document.",
                  "Appetite answers citing a non-existent rule are flagged, not shown as fact.",
                  "A Decline always routes to the CUO — never a silent dead end.",
                  "Pricing is labelled indicative only, never a bound quote.",
                  "Every agent call is written to the audit log with its prompt and output.",
                ].map((g) => (
                  <li key={g} className="flex items-start gap-1.5">
                    <span className="mt-1.5 size-1 shrink-0 rounded-full bg-[#0891B2]" />
                    {g}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl border bg-card p-3">
              <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                <Database className="size-4" aria-hidden />
                Data stores
              </h2>
              <ul className="space-y-1 text-xs text-muted-foreground">
                {[
                  ["uw_submissions", "the decision record, incl. STQ + routing"],
                  ["uw_audit_log", "one row per agent call: prompt, output, provider"],
                  ["uw_survey_analyses", "findings + SHA-256 of the source document"],
                  ["uw_decision_feedback", "what the underwriter actually decided"],
                  ["uw_chat_messages", "copilot conversations per submission"],
                ].map(([t, d]) => (
                  <li key={t}>
                    <span className="font-mono text-[11px] font-semibold text-foreground">{t}</span> — {d}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl border bg-card p-3">
              <h2 className="mb-2 text-sm font-semibold">Multi-line by configuration</h2>
              <p className="text-xs text-muted-foreground">
                One pipeline serves every product line. A line supplies its own appetite guidelines, dimensions and
                weights, evidence corpus and matcher, base-rate table and authority limit. Adding a line is a config
                file — not new agent code.
              </p>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
