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
  ListOrdered,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";

type Kind = "llm" | "code" | "hybrid";

const KIND_META: Record<Kind, { label: string; classes: string; Icon: typeof Cpu }> = {
  llm: {
    label: "LLM",
    classes: "border-wb-info bg-wb-info-surface text-wb-info",
    Icon: Cpu,
  },
  code: {
    label: "Deterministic code",
    classes: "border-wb-good bg-wb-good-surface text-wb-good",
    Icon: Code2,
  },
  hybrid: {
    label: "Code decides · LLM drafts",
    classes: "border-wb-warn bg-wb-warn-surface text-wb-warn",
    Icon: Network,
  },
};

function KindBadge({ kind }: { kind: Kind }) {
  const { label, Icon } = KIND_META[kind];
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border bg-wb-canvas px-2 py-0.5 text-[10px] font-semibold">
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
    <div className={cn("rounded-xl border p-3", KIND_META[kind].classes)}>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-bold">
          <span className="flex size-6 items-center justify-center rounded-full border border-current text-[11px]">
            {n}
          </span>
          {title}
        </h3>
        <KindBadge kind={kind} />
      </div>
      <p className="text-xs">
        <span className="font-semibold">Checks:</span> {checks}
      </p>
      <p className="mt-1 text-xs text-wb-ink-muted">
        <span className="font-semibold">Why this design:</span> {why}
      </p>
    </div>
  );
}

function Arrow({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center py-1">
      <ArrowDown className="size-4 text-wb-ink-muted" aria-hidden />
      {label && <span className="mt-0.5 text-[10px] text-wb-ink-muted">{label}</span>}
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
      <div className="text-xs text-wb-ink-muted">{children}</div>
    </div>
  );
}

export default function ArchitecturePage() {
  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Underwriting", "Submission to Issuance", "Architecture"]}
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="architecture"
      workspace={{ name: "Underwriting", scope: "Submission to Issuance" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-6">
          <h1 className="flex items-center gap-2 text-[26px] font-semibold tracking-tight">
            <Network className="size-6 text-wb-ink-muted" aria-hidden />
            Architecture
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-wb-ink-muted">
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
            <section className="rounded-xl border bg-wb-surface p-4">
              <h2 className="mb-3 text-sm font-semibold">1 · Intake — how a submission arrives</h2>
              <div className="grid gap-2 sm:grid-cols-3">
                {[
                  { Icon: FileText, label: "Pasted text", detail: "Broker narrative pasted directly" },
                  { Icon: Upload, label: "Document upload", detail: "PDF / DOCX / TXT, text extracted server-side" },
                  { Icon: Mail, label: "Inbound email", detail: "Webhook → Inbox → review before processing" },
                ].map((s) => (
                  <div key={s.label} className="rounded-lg border bg-wb-canvas p-2.5">
                    <p className="flex items-center gap-1.5 text-xs font-semibold">
                      <s.Icon className="size-3.5" aria-hidden />
                      {s.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-wb-ink-muted">{s.detail}</p>
                  </div>
                ))}
              </div>
              <p className="mt-2 rounded-md border border-dashed p-2 text-[11px] text-wb-ink-muted">
                No intake path auto-runs the pipeline. Every route lands the text in the workbench for a human to review
                first — processing is slow and metered, and a submission record is a durable artefact.
              </p>
            </section>

            <Arrow label="underwriter reviews the text" />

            <section className="rounded-xl border border-wb-line bg-wb-surface p-4">
              <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck className="size-4 text-wb-accent" aria-hidden />
                2 · Pre-analysis gate
              </h2>
              <p className="mb-2 text-xs text-wb-ink-muted">
                Agent 1 runs alone (~5s, ~1k tokens) and shows applicant, region, risk type, risk value and
                confidence — alongside anything this book already knows about the applicant. The underwriter
                authorises the rest, and the reviewed extraction is reused, so Agent 1 is never paid for twice.
                A prior decline surfaces here precisely because it is a reason to stop before spending the rest.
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
                n="—"
                title="Internal History Lookup"
                kind="code"
                checks="Prior submissions from the same applicant, matched on a normalised company name: how many, how many declined and under which rules, and the most recent outcome on this line."
                why="A model that “recognises” a company name it has only seen something similar to would fabricate history — and an invented prior decline reads exactly like a real one. Exact matching only, never fuzzy."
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
                checks="Each dimension scored 0–100 against the appetite guidelines, citing the rules that drove it. Verified survey findings weigh as first-hand evidence; internal history is context for what to scrutinise."
                why="Weighing narrative evidence against written rules is judgement work. The model must cite rule IDs so every score is checkable — and is told explicitly that a prior decline is never itself grounds to trigger a rule."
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

            <section className="rounded-xl border border-wb-good bg-wb-good-surface p-4">
              <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold">
                <RefreshCw className="size-4" aria-hidden />
                8 · Underwriting Feedback Loop
              </h2>
              <p className="text-xs text-wb-ink-muted">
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
                <SideCard title="Ranked Worklist" Icon={ListOrdered} kind="code">
                  Orders processed submissions by what needs an underwriter next, not by arrival date — tier, then
                  routing priority, then time waiting, then action required, then indicative premium. Lexicographic
                  over named factors rather than a blended score, so every row can show why it ranks where it does.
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

            <section className="rounded-xl border bg-wb-surface p-3">
              <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                <ShieldCheck className="size-4 text-wb-accent" aria-hidden />
                Guardrails
              </h2>
              <ul className="space-y-1.5 text-xs text-wb-ink-muted">
                {[
                  "Evidence IDs and base rates are never model-generated.",
                  "AD/MC rules force Decline in code, not by model judgement.",
                  "Per-line corrections catch rules a small model misapplies (e.g. partial vs total MFA absence).",
                  "Survey findings are blocked unless their quote is located in the source document.",
                  "Appetite answers citing a non-existent rule are flagged, not shown as fact.",
                  "A Decline always routes to the CUO — never a silent dead end.",
                  "Applicant history is matched exactly, never fuzzily — a wrong match would attach another company's declines.",
                  "Pricing is labelled indicative only, never a bound quote.",
                  "Every agent call is written to the audit log with its prompt and output.",
                ].map((g) => (
                  <li key={g} className="flex items-start gap-1.5">
                    <span className="mt-1.5 size-1 shrink-0 rounded-full bg-wb-accent" />
                    {g}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl border bg-wb-surface p-3">
              <h2 className="mb-2 text-sm font-semibold">Submission-to-Quote layer</h2>
              <p className="text-xs text-wb-ink-muted">
                A separate pipeline <em>above</em> the agents on the left, at{" "}
                <span className="font-mono text-[11px]">/underwriting/runs/new</span> — its own build is documented
                on Submission to Quote&apos;s own Architecture screen. Those agents answer whether a risk is
                acceptable and what it should cost. This answers whether a submission is even decision-ready, and how
                long that took.
              </p>
              <ul className="mt-2 space-y-1 text-xs text-wb-ink-muted">
                {[
                  ["Document intake", "code", "Classifies and parses every attachment; schedules and loss runs become rows, not prose."],
                  ["Validation V001–V008", "code", "Reconciles the schedule against its own summary, cross-document figures, duplicates, dates."],
                  ["Exposure + loss", "code", "Accumulation, regional and peril concentration; frequency against severity concentration."],
                  ["Compliance C001–C004", "code", "Sanctions against the real UK Sanctions List, territory, authority, disclosure."],
                  ["Triage", "code", "Six weighted components to a GREEN/AMBER/RED band carrying its own thresholds."],
                  ["Risk dossier + quote", "code", "Arrangement of what the steps above produced — it computes nothing new."],
                ].map(([step, kind, desc]) => (
                  <li key={step}>
                    <span className="font-semibold text-wb-ink">{step}</span>{" "}
                    <span className="rounded bg-wb-unknown-surface px-1 py-0.5 text-[9px] font-semibold uppercase text-wb-unknown">
                      {kind}
                    </span>{" "}
                    — {desc}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-wb-ink-muted">
                Validation, exposure, loss and compliance read the same parsed intake and none reads another&apos;s
                output, so they run in parallel — that is where the cycle-time reduction comes from. None of these
                steps calls a model: reconciling a broker&apos;s declared total against the sum of their own rows is
                arithmetic, and it is the finding a broker disputes line by line.
              </p>
            </section>

            <section className="rounded-xl border bg-wb-surface p-3">
              <h2 className="mb-2 text-sm font-semibold">The broker loop</h2>
              <p className="text-xs text-wb-ink-muted">
                Outstanding items become an itemised request, each recording the rule that raised it. When the broker
                replies the submission is <strong>re-assessed automatically</strong> — safe because re-assessment is
                preparation, not decision: the appetite position and the quote still wait for a person.
              </p>
              <p className="mt-1.5 text-xs text-wb-ink-muted">
                The new run supersedes rather than overwrites, and a diff states what the document changed. Re-running
                silently produces a second dossier that looks like the first, and an underwriter who has read the first
                will not read it again.
              </p>
            </section>

            <section className="rounded-xl border bg-wb-surface p-3">
              <h2 className="mb-2 text-sm font-semibold">The underwriter&apos;s decision</h2>
              <p className="text-xs text-wb-ink-muted">
                Approve, amend, refer or decline. The override flag is computed in code by comparing the decision
                against the workbench&apos;s position — never accepted from the client, because an override that can be
                reported as agreement is not a control. Overriding requires a reason, and the dossier is snapshotted so
                the decision can be reviewed against what was actually on screen.
              </p>
            </section>

            <section className="rounded-xl border bg-wb-surface p-3">
              <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                <Database className="size-4" aria-hidden />
                Data stores
              </h2>
              <ul className="space-y-1 text-xs text-wb-ink-muted">
                {[
                  ["uw_submissions", "the decision record, incl. STQ + routing"],
                  ["uw_audit_log", "one row per agent call: prompt, output, provider"],
                  ["uw_survey_analyses", "findings + SHA-256 of the source document"],
                  ["uw_decision_feedback", "what the underwriter actually decided"],
                  ["uw_chat_messages", "copilot conversations per submission"],
                  ["uw_stq_runs", "one Submission-to-Quote run; supersedes_run_id chains re-assessments"],
                  ["uw_stq_broker_requests", "what was asked of the broker, and the run their reply produced"],
                  ["uw_stq_decisions", "the underwriter's decision + dossier snapshot at the time"],
                  ["uw_stq_baseline_observations", "underwriters' own timings, replacing the shipped baseline"],
                ].map(([t, d]) => (
                  <li key={t}>
                    <span className="font-mono text-[11px] font-semibold text-wb-ink">{t}</span> — {d}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl border bg-wb-surface p-3">
              <h2 className="mb-2 text-sm font-semibold">Multi-line by configuration</h2>
              <p className="text-xs text-wb-ink-muted">
                One pipeline serves every product line. A line supplies its own appetite guidelines, dimensions and
                weights, evidence corpus and matcher, base-rate table and authority limit. Adding a line is a config
                file — not new agent code.
              </p>
            </section>
          </div>
        </div>
      </div>
    </WorkbenchShell>
  );
}
