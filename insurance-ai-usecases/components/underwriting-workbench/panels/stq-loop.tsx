"use client";

import { useCallback, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  MinusCircle,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// The broker loop and the underwriter's decision — the two things that turn a
// dossier into an underwriting workflow rather than an analysis.

export interface BrokerRequestItem {
  ref: string;
  item: string;
  why: string;
  urgency: "blocking" | "important" | "routine";
  raisedBy: string;
}

export interface DossierChange {
  field: string;
  label: string;
  before: string;
  after: string;
  direction: "improved" | "worsened" | "changed" | "unchanged";
  note: string;
}

export interface DossierDiff {
  documentsAdded: string[];
  changes: DossierChange[];
  resolvedFindings: { rule_id: string; detail: string }[];
  newFindings: { rule_id: string; detail: string }[];
  materiallyUnchanged: boolean;
  summary: string;
}

const URGENCY_STYLE: Record<string, string> = {
  blocking: "border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
  important: "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  routine: "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
};

const URGENCY_LABEL: Record<string, string> = {
  blocking: "blocks a quote",
  important: "needed",
  routine: "helpful",
};

function Panel({ title, icon, subtitle, children }: { title: string; icon: React.ReactNode; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border bg-card">
      <header className="flex items-start gap-2 border-b px-4 py-3">
        {icon}
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          {subtitle && <p className="text-[11px] text-muted-foreground">{subtitle}</p>}
        </div>
      </header>
      <div className="px-4 py-3">{children}</div>
    </section>
  );
}

/** What changed when the broker's document arrived. */
export function DiffPanel({ diff }: { diff: DossierDiff }) {
  return (
    <Panel
      title="What the new document changed"
      icon={<RefreshCw className="mt-0.5 size-4 text-[#0891B2]" aria-hidden />}
      subtitle={diff.documentsAdded.join(", ")}
    >
      <p
        className={cn(
          "rounded-lg border-l-4 p-3 text-sm",
          diff.materiallyUnchanged
            ? "border-slate-400 bg-muted/50"
            : "border-[#0891B2] bg-muted/50 font-medium"
        )}
      >
        {diff.summary}
      </p>

      {diff.changes.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {diff.changes.map((c) => (
            <li key={c.field} className="rounded-lg border p-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {c.direction === "improved" ? (
                  <TrendingDown className="size-3.5 shrink-0 text-emerald-600" aria-hidden />
                ) : c.direction === "worsened" ? (
                  <TrendingUp className="size-3.5 shrink-0 text-red-600" aria-hidden />
                ) : (
                  <MinusCircle className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                )}
                <span className="text-xs font-semibold">{c.label}</span>
                <span className="flex items-center gap-1.5 text-xs tabular-nums text-muted-foreground">
                  <span className="line-through opacity-60">{c.before}</span>
                  <ArrowRight className="size-3" aria-hidden />
                  <span
                    className={cn(
                      "font-semibold",
                      c.direction === "improved" ? "text-emerald-600" : c.direction === "worsened" ? "text-red-600" : ""
                    )}
                  >
                    {c.after}
                  </span>
                </span>
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">{c.note}</p>
            </li>
          ))}
        </ul>
      )}

      {diff.resolvedFindings.length > 0 && (
        <div className="mt-3">
          <p className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
            <CheckCircle2 className="size-3" aria-hidden /> Resolved ({diff.resolvedFindings.length})
          </p>
          <ul className="space-y-1">
            {diff.resolvedFindings.map((f) => (
              <li key={f.rule_id} className="rounded border border-emerald-200 bg-emerald-50 p-2 text-[11px] dark:border-emerald-900 dark:bg-emerald-950">
                <span className="font-mono font-semibold">{f.rule_id}</span> — {f.detail}
              </li>
            ))}
          </ul>
        </div>
      )}

      {diff.newFindings.length > 0 && (
        <div className="mt-3">
          <p className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-red-700">
            <AlertTriangle className="size-3" aria-hidden /> Newly raised ({diff.newFindings.length})
          </p>
          <ul className="space-y-1">
            {diff.newFindings.map((f) => (
              <li key={f.rule_id} className="rounded border border-red-200 bg-red-50 p-2 text-[11px] dark:border-red-900 dark:bg-red-950">
                <span className="font-mono font-semibold">{f.rule_id}</span> — {f.detail}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Panel>
  );
}

/** The request to the broker, and the action that simulates their reply. */
export function BrokerRequestPanel({
  items,
  requestText,
  onSendReply,
  replyPending,
  replyEnabled,
  replyLabel,
}: {
  items: BrokerRequestItem[];
  requestText: string | null;
  onSendReply?: () => void;
  replyPending?: boolean;
  replyEnabled?: boolean;
  replyLabel?: string;
}) {
  const [showText, setShowText] = useState(false);

  return (
    <Panel
      title="Outstanding with the broker"
      icon={<Mail className="mt-0.5 size-4 text-amber-600" aria-hidden />}
      subtitle={`${items.length} item(s) requested`}
    >
      <ul className="space-y-1.5">
        {items.map((i) => (
          <li key={i.ref} className="rounded-lg border p-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-semibold text-muted-foreground">{i.ref}</span>
              <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase", URGENCY_STYLE[i.urgency])}>
                {URGENCY_LABEL[i.urgency]}
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">raised by {i.raisedBy}</span>
            </div>
            <p className="mt-1 text-sm">{i.item}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">{i.why}</p>
          </li>
        ))}
      </ul>

      {requestText && (
        <>
          <button onClick={() => setShowText((v) => !v)} className="mt-2 text-[11px] font-medium text-muted-foreground hover:text-foreground">
            {showText ? "Hide" : "Show"} the request as it would be sent
          </button>
          {showText && <pre className="mt-1.5 whitespace-pre-wrap rounded-lg bg-muted/50 p-3 text-[11px]">{requestText}</pre>}
        </>
      )}

      {onSendReply && (
        <div className="mt-3 rounded-lg border border-dashed p-3">
          <p className="text-[11px] text-muted-foreground">
            When the broker replies, the submission is re-assessed automatically and the panel above shows what changed.
            The appetite position and the quote still wait for you.
          </p>
          <Button size="sm" className="mt-2" disabled={replyPending || replyEnabled === false} onClick={onSendReply}>
            {replyPending ? <Loader2 className="mr-2 size-3.5 animate-spin" aria-hidden /> : null}
            {replyLabel ?? "Simulate the broker's reply"}
          </Button>
        </div>
      )}
    </Panel>
  );
}

/** The underwriter's decision — the point of the whole exercise. */
export function DecisionPanel({
  recommendation,
  onDecide,
  pending,
  recorded,
  error,
}: {
  recommendation: string;
  onDecide: (d: { decision: string; decidedBy: string; rationale: string; overrideReason: string; amendedPremium?: number }) => void;
  pending?: boolean;
  recorded?: { decision: string; override: boolean; recommendation: string; decided_at?: string } | null;
  error?: string | null;
}) {
  const [decision, setDecision] = useState<string>("");
  const [decidedBy, setDecidedBy] = useState("");
  const [rationale, setRationale] = useState("");
  const [overrideReason, setOverrideReason] = useState("");
  const [amendedPremium, setAmendedPremium] = useState("");

  const isOverride = decision !== "" && decision !== recommendation;

  const submit = useCallback(() => {
    onDecide({
      decision,
      decidedBy,
      rationale,
      overrideReason,
      amendedPremium: amendedPremium ? Number(amendedPremium) : undefined,
    });
  }, [amendedPremium, decidedBy, decision, onDecide, overrideReason, rationale]);

  if (recorded) {
    return (
      <Panel title="Underwriter decision" icon={<CheckCircle2 className="mt-0.5 size-4 text-emerald-600" aria-hidden />}>
        <p className="text-sm">
          <span className="font-semibold">{recorded.decision}</span> recorded
          {recorded.decided_at ? ` at ${new Date(recorded.decided_at).toLocaleString("en-GB")}` : ""}.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          The workbench&apos;s position was <span className="font-semibold">{recorded.recommendation}</span>.{" "}
          {recorded.override ? (
            <span className="font-semibold text-amber-700 dark:text-amber-400">
              This decision overrode it, and the reason has been recorded against the file.
            </span>
          ) : (
            "The decision agreed with it."
          )}
        </p>
      </Panel>
    );
  }

  return (
    <Panel
      title="Underwriter decision"
      icon={<CheckCircle2 className="mt-0.5 size-4 text-[#0891B2]" aria-hidden />}
      subtitle={`The workbench's position is ${recommendation}. The decision is yours.`}
    >
      <div className="flex flex-wrap gap-2">
        {["Approve", "Amend", "Refer", "Decline"].map((d) => (
          <button
            key={d}
            onClick={() => setDecision(d)}
            className={cn(
              "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
              decision === d ? "border-[#0891B2] bg-[#0891B2] text-white" : "hover:bg-muted"
            )}
          >
            {d}
            {d === recommendation && <span className="ml-1.5 text-[10px] opacity-75">(recommended)</span>}
          </button>
        ))}
      </div>

      {isOverride && (
        <div className="mt-3 rounded-lg border-2 border-amber-400 bg-amber-50 p-3 dark:border-amber-700 dark:bg-amber-950">
          <p className="text-xs font-semibold text-amber-900 dark:text-amber-300">
            This differs from the workbench&apos;s position of {recommendation}.
          </p>
          <p className="mt-0.5 text-[11px] text-amber-900 dark:text-amber-300">
            Overriding is entirely legitimate — you hold the pen. The reason is recorded so the file shows the
            underwriting judgement behind it.
          </p>
          <textarea
            value={overrideReason}
            onChange={(e) => setOverrideReason(e.target.value)}
            rows={2}
            placeholder="Why does your judgement differ? (required)"
            className="mt-2 w-full rounded border bg-background px-2 py-1.5 text-xs"
          />
        </div>
      )}

      {decision === "Amend" && (
        <label className="mt-3 block text-xs font-medium">
          Revised premium
          <input
            type="number"
            value={amendedPremium}
            onChange={(e) => setAmendedPremium(e.target.value)}
            className="mt-1 w-40 rounded border bg-background px-2 py-1.5 text-sm"
          />
        </label>
      )}

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <label className="block text-xs font-medium">
          Decided by
          <input
            value={decidedBy}
            onChange={(e) => setDecidedBy(e.target.value)}
            placeholder="your name"
            className="mt-1 w-full rounded border bg-background px-2 py-1.5 text-xs"
          />
        </label>
        <label className="block text-xs font-medium">
          Note for the file
          <input
            value={rationale}
            onChange={(e) => setRationale(e.target.value)}
            placeholder="optional"
            className="mt-1 w-full rounded border bg-background px-2 py-1.5 text-xs"
          />
        </label>
      </div>

      {error && (
        <p className="mt-2 rounded-lg border border-red-300 bg-red-50 p-2 text-[11px] text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}

      <Button className="mt-3" size="sm" disabled={pending || decision === ""} onClick={submit}>
        {pending ? <Loader2 className="mr-2 size-3.5 animate-spin" aria-hidden /> : null}
        Record decision
      </Button>
    </Panel>
  );
}
