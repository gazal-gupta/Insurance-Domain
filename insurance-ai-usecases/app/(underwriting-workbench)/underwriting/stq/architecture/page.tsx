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
  Timer,
  Scale,
  RefreshCw,
  ListChecks,
  Gauge,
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
        <span className="font-semibold">Does:</span> {checks}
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

export default function StqArchitecturePage() {
  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Underwriting", "Submission to Quote", "Architecture"]}
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="stq-architecture"
      workspace={{ name: "Underwriting", scope: "Submission to Quote" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-6">
          <h1 className="flex items-center gap-2 text-[26px] font-semibold tracking-tight">
            <Network className="size-6 text-wb-ink-muted" aria-hidden />
            Architecture
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-wb-ink-muted">
            The Submission-to-Quote pipeline: ten steps from a broker pack to a risk dossier and a quote sheet,
            nine of them deterministic code. A decision that must be reproducible, or that a model could fabricate,
            does not go to a model — this is where that rule is applied.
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
              <h2 className="mb-3 text-sm font-semibold">Intake — how a submission pack arrives</h2>
              <div className="grid gap-2 sm:grid-cols-3">
                {[
                  { Icon: Upload, label: "Document upload", detail: "Schedule of values, loss run, survey, proposal form, covering email" },
                  { Icon: FileText, label: "Scanned pages", detail: "Detected from characters per page; a vision model transcribes when reachable" },
                  { Icon: Mail, label: "Broker email", detail: "The covering note lists its own attachments, so a form is never read as prose" },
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
            </section>

            <Arrow label="document intake classifies and parses every attachment" />

            <div className="space-y-2">
              <AgentNode
                n="1"
                title="Document Intake"
                kind="code"
                checks="Classifies every attachment and parses it into structured fields — schedules and loss runs become rows, not prose. An unreadable scan is deferred for a human, never parsed as an empty form."
                why="A summary sheet's declared total and a schedule row a dozen cells wide look identical to a model asked to guess which is which. Only the parser's own field metadata says which document a fact came from."
              />
              <Arrow />
              <AgentNode
                n="2"
                title="Validation — V001–V008"
                kind="code"
                checks="Reconciles the schedule against its own summary, cross-document figures, duplicate rows, dates. Every finding carries the document and row it came from."
                why="A validation engine that finds nothing scores identically to one that works. Reconciliation is arithmetic; a model asked to check a broker's sum would be inventing a second opinion, not verifying one."
              />
              <Arrow />
              <AgentNode
                n="3"
                title="Exposure & Geographic Analysis"
                kind="code"
                checks="Accumulation by postcode sector and UK flood region, peril concentration. A row with no postcode is kept and labelled, never dropped from the denominator."
                why="A postcode is a lookup, never a geocode — the real flood position turns on a few metres of elevation this data cannot see, and the screen says so rather than implying more precision than it has."
              />
              <Arrow />
              <AgentNode
                n="4"
                title="Loss Analysis"
                kind="code"
                checks="Frequency against severity from the loss run; a sheet stating 'no claims' is read as a nil declaration, with evidence, not a parse failure."
                why="An absent loss run is unknown, not zero — scoring it as zero would make the submission the workbench understood least look like the simplest one in the book."
              />
              <Arrow />
              <AgentNode
                n="5"
                title="Compliance — C001–C004"
                kind="code"
                checks="Sanctions against the real UK Sanctions List, territory, authority limit, disclosure. A check that did not run is NOT_RUN, which outranks PASS and blocks the quote — a stale sanctions list is refused the same way."
                why="A skipped control that reads as a pass is worse than a control that never ran and says so. The quote is withheld either way."
              />
              <Arrow label="validation, exposure, loss and compliance read the same parsed intake and none reads another's output — they run in parallel" />
              <AgentNode
                n="6"
                title="Anchored Risk Scoring"
                kind="hybrid"
                checks="A model scores each dimension against appetite guidelines; code then replaces the score for any dimension a parsed document can answer directly — loss history from the loss run, protection systems from the sprinkler column, catastrophe exposure from TIV in the cat regions."
                why="Two identical runs through the same model at temperature 0 scored loss history 15, then 12 — a 6% swing in the indicative premium from nothing but model variance. Construction and occupancy stay with the model: that is the judgement a scorer is for."
              />
              <Arrow />
              <AgentNode
                n="7"
                title="Triage"
                kind="code"
                checks="Six weighted components to a GREEN/AMBER/RED band, each carrying its own thresholds. A critical validation gap or a deferred document floors the band at AMBER regardless of score."
                why="An absent schedule scored at the midpoint and left unfloored would route the submission the workbench understood least onto the fastest path — the opposite of what triage is for."
              />
              <Arrow />
              <AgentNode
                n="8"
                title="Appetite & Pricing"
                kind="code"
                checks="Composite score against the line's rate table; base rate × per-dimension loadings, all traceable to the scores and rules behind them."
                why="A model must never invent a price. The rate table is deterministic; every input to it is a number and every threshold is code — the same reason 'what-if' re-prices through these exact functions rather than a second copy of the arithmetic."
              />
              <Arrow />
              <AgentNode
                n="9"
                title="Quote Sheet"
                kind="code"
                checks="Sums insured summed from the rows (never the broker's summary sheet), IPT shown beside net premium rather than folded into it, a term nobody stated printed as 'not stated' rather than a market default."
                why="A quote is the most consequential artefact here — a fabricated number on one is acted on, not checked. No model is called; it is arithmetic over figures the pipeline already fixed."
              />
              <Arrow />
              <AgentNode
                n="10"
                title="Risk Dossier Assembly"
                kind="code"
                checks="Arranges what the steps above produced into one artefact: the plain-English overview, findings, process map, cycle time. It computes nothing new."
                why="A partial dossier carries completeness: 'deterministic_only' and stepsNotRun on the artefact itself — a risk nobody priced must never be mistaken for one assessed and found unremarkable."
              />
              <Arrow label="on a marine cargo line, the cargo analysis already ran with intake — before scoring, because two cargo scores are arithmetic over it" />
              <AgentNode
                n="11"
                title="Marine cargo — lanes, conveyances, warehouses"
                kind="code"
                checks="Reads the cargo declaration lane by lane — origin, destination, the countries passed through, conveyance, goods, packing, annual sendings, the most in one conveyance — and tests each against the line's per-conveyance limit and restricted-territory list. Stock at each warehouse is read as a schedule and tested against the location limit. A lane through a restricted territory fails the territory check and floors attention at RED."
                why="A breached conveyance limit or a sanctioned route is a fact in a cell; a model asked to spot one could miss it, and a missed sanctioned route is a breach, not a pricing error. Commodity and transit scores are arithmetic over the same lanes, so the price cannot move between two runs of one declaration."
              />
              <Arrow label="only when the pack holds a London-market slip — it reads our technical price and the COPE flood share, so it runs last" />
              <AgentNode
                n="12"
                title="Following a lead — slip, our line, our treaty"
                kind="code"
                checks="Reads the MRC slip by its own headings, checks the leader's clauses, brokerage, deductible and (on inward facultative) the cedant's retention, then builds our line step by step: maximum line, gross cap, flood share, price against our technical price, signing down. Prices our line at each size, carries common losses through our share, the quota share and the per-risk treaty layers with their event limits, to what we keep."
                why="A line is capital committed on behalf of others, so the reasons for its size must be the same every time the slip is read. Every limit is a versioned Admin Studio setting; the result is a suggestion the underwriter stamps, and a slip the treaty does not cover says so rather than borrowing its protection."
              />
            </div>

            <Arrow label="dossier and quote shown, then…" />

            <section className="rounded-xl border border-wb-good bg-wb-good-surface p-4">
              <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold">
                <RefreshCw className="size-4" aria-hidden />
                The underwriter&apos;s decision
              </h2>
              <p className="text-xs text-wb-ink-muted">
                Approve, amend, refer or decline — nothing pre-selected. The override flag is computed on the server
                by comparing the decision against the recommendation, never accepted from the client, and overriding
                requires a reason. The dossier is snapshotted so a decision can be reviewed against exactly what the
                underwriter was looking at.
              </p>
            </section>
          </div>

          {/* Side systems + guardrails */}
          <div className="space-y-4">
            <section>
              <h2 className="mb-2 text-sm font-semibold">Supporting systems</h2>
              <div className="space-y-2">
                <SideCard title="Watching a run" Icon={Timer} kind="code">
                  `/underwriting/runs/new` streams NDJSON as the ten steps report: run_start carries the case id
                  before any work runs, step_recorded carries each agent&apos;s real duration from the same recorder
                  the saved process map reads, run_complete hands back the saved run id.
                </SideCard>
                <SideCard title="What-if" Icon={Gauge} kind="code">
                  Re-prices through the same production pricing functions the run used — never a second copy of the
                  arithmetic. Answers it cannot reach (deductible, limit, wording) come back NOT_ANSWERABLE, named,
                  rather than a plausible invented premium. Nothing is recorded.
                </SideCard>
                <SideCard title="The broker loop" Icon={ListChecks} kind="hybrid">
                  Outstanding items become an itemised request, each citing the rule that raised it — drafted by a
                  model, from a known list, with no decision authority. A reply re-assesses automatically (safe,
                  because re-assessment is preparation) and the new run supersedes rather than overwrites, so
                  Comparison can show what changed.
                </SideCard>
                <SideCard title="Assurance" Icon={Scale} kind="code">
                  Which model answered, how often the chain degraded and why, and where a model&apos;s score disagreed
                  with the anchored figure — signed, so scoring worse than the documents support is a different
                  finding from scoring better. No accuracy and no confidence: nothing here is graded against an
                  outcome.
                </SideCard>
                <SideCard title="London-market book" Icon={Scale} kind="code">
                  Every slip offered, newest run per submission: the sum insured and premium following them all
                  would commit, how much one leader controls, and whether the treaty&apos;s event limits hold if one
                  event reaches every risk it covers. Real and sample are never totalled together.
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
                  "Every material finding carries the document and row it came from — never from a model.",
                  "A rule code is never shown bare; the rule's full text sits beside it.",
                  "Anchoring replaces the model's score before the composite, pricing, memo or routing reads a single figure for that dimension.",
                  "A check that did not run is NOT_RUN, which outranks PASS and blocks the quote.",
                  "Synthetic runs are marked in the schema and excluded from every statistic.",
                  "The override flag is computed in code, never accepted from the client.",
                  "A rate limit's stated delay is read and waited; a window past the cap degrades and says so rather than retrying blind.",
                  "The audit trail records who served the call, never who was merely configured.",
                  "A planted prompt-injection instruction reaches nothing — anchored scores mean it cannot move the price.",
                ].map((g) => (
                  <li key={g} className="flex items-start gap-1.5">
                    <span className="mt-1.5 size-1 shrink-0 rounded-full bg-wb-accent" />
                    {g}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl border bg-wb-surface p-3">
              <h2 className="mb-2 text-sm font-semibold">Degradation, deliberately</h2>
              <p className="text-xs text-wb-ink-muted">
                Intake, validation, exposure, loss, triage and compliance run with no model configured at all —
                extraction falls back to parsed document fields and reports prose-only facts as undetermined rather
                than guessing. Appetite, pricing, routing and the memo are skipped and labelled, never silently
                produced from a plausible-looking default.
              </p>
            </section>

            <section className="rounded-xl border bg-wb-surface p-3">
              <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                <Database className="size-4" aria-hidden />
                Data stores
              </h2>
              <ul className="space-y-1 text-xs text-wb-ink-muted">
                {[
                  ["uw_stq_runs", "one Submission-to-Quote run; supersedes_run_id chains a re-assessment to the run it replaced"],
                  ["uw_stq_broker_requests", "what was asked of the broker, and the run their reply produced"],
                  ["uw_stq_decisions", "the underwriter's decision, override flag and reason, plus the dossier snapshot at the time"],
                  ["uw_stq_baseline_observations", "underwriters' own timings, replacing the shipped cycle-time baseline"],
                ].map(([t, d]) => (
                  <li key={t}>
                    <span className="font-mono text-[11px] font-semibold text-wb-ink">{t}</span> — {d}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[11px] text-wb-ink-muted">
                Submission-to-Issuance is a different pipeline reading different tables — uw_submissions,
                uw_audit_log, uw_survey_analyses. Neither pipeline reads the other&apos;s tables.
              </p>
            </section>

            <section className="rounded-xl border bg-wb-surface p-3">
              <h2 className="mb-2 text-sm font-semibold">A UK book, in UK terms</h2>
              <p className="text-xs text-wb-ink-muted">
                Sums insured not TIV, Day One reinstatement, a stated BI indemnity period, ABI trade codes, sprinklers
                to LPC rules and LPS 1048, Environment Agency flood zones. The scoring exemplars the model reasons
                from are UK risks too — three American ones would teach it American perils.
              </p>
            </section>
          </div>
        </div>
      </div>
    </WorkbenchShell>
  );
}
