"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Scale } from "lucide-react";
import { cn } from "@/lib/utils";
import { Panel, StatusPill } from "@/components/workbench/primitives";

/**
 * Where the underwriter records the call.
 *
 * "The AI recommends, the human decides" is only a control if the human's
 * decision is captured with the same rigour as the recommendation. Three things
 * this panel will not do, each of which would quietly break that:
 *
 *  - **It does not compute the override flag.** The server compares the
 *    decision against the recommendation and decides. A flag the client can set
 *    is a flag the client can clear, and an override reportable as agreement is
 *    not a control.
 *  - **It does not pre-select the recommendation.** A default is a nudge, and a
 *    one-click Approve on a pre-ticked box is not a judgement anyone can defend
 *    in a file review.
 *  - **It does not hide the disagreement.** The moment the choice differs from
 *    the workbench's position, the panel says so and asks for the reasoning,
 *    before submission rather than as a rejected request.
 */

export interface DecisionPanelProps {
  runId: string;
  /** The position the workbench reached, in the same vocabulary as the choices. */
  recommendation: string;
  /** False for a run that was never saved — there is nothing to attach to. */
  canDecide: boolean;
  cannotDecideReason?: string;
  onDecided: () => void;
}

const CHOICES: { key: string; label: string; meaning: string }[] = [
  { key: "Approve", label: "Approve", meaning: "Quote on the terms prepared." },
  { key: "Amend", label: "Amend", meaning: "Quote, but at a price I am setting." },
  { key: "Refer", label: "Refer", meaning: "Send up for a senior underwriter." },
  { key: "Decline", label: "Decline", meaning: "Not a risk we want." },
];

/** Mirrors the server's rule so the reason box appears before the rejection. */
const MIN_REASON = 10;

export function DecisionPanel({
  runId,
  recommendation,
  canDecide,
  cannotDecideReason,
  onDecided,
}: DecisionPanelProps) {
  const [decision, setDecision] = useState<string | null>(null);
  const [decidedBy, setDecidedBy] = useState("");
  const [rationale, setRationale] = useState("");
  const [overrideReason, setOverrideReason] = useState("");
  const [amendedPremium, setAmendedPremium] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOverride = decision != null && decision !== recommendation;
  const needsPremium = decision === "Amend";
  const blocked =
    decision == null ||
    (isOverride && overrideReason.trim().length < MIN_REASON) ||
    (needsPremium && !Number.isFinite(Number(amendedPremium)));

  async function submit() {
    if (decision == null) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/underwriting-workbench/stq/runs/${runId}/decision`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          decision,
          decided_by: decidedBy.trim() || null,
          rationale: rationale.trim() || null,
          override_reason: overrideReason.trim() || undefined,
          amended_premium: needsPremium ? Number(amendedPremium) : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `Request failed (${res.status})`);
      setDecision(null);
      setRationale("");
      setOverrideReason("");
      setAmendedPremium("");
      onDecided();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  if (!canDecide) {
    return (
      <Panel title="Record your decision" subtitle="Not available for this run">
        <p className="px-5 py-6 text-sm leading-relaxed text-wb-ink-muted">
          {cannotDecideReason ??
            "This run was not saved, so there is nothing to attach a decision to. An unrecorded decision is not an audit trail."}
        </p>
      </Panel>
    );
  }

  return (
    <Panel
      title="Record your decision"
      subtitle="Captured with the same rigour as the recommendation, including when it differs"
      right={
        <div className="flex items-center gap-1.5 text-xs text-wb-ink-muted">
          <Scale className="size-3.5" aria-hidden />
          Workbench position: <span className="font-semibold text-wb-ink">{recommendation}</span>
        </div>
      }
    >
      <div className="space-y-4 px-5 py-4">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {CHOICES.map((c) => {
            const selected = decision === c.key;
            const agrees = c.key === recommendation;
            return (
              <button
                key={c.key}
                onClick={() => setDecision(selected ? null : c.key)}
                aria-pressed={selected}
                className={cn(
                  "rounded-lg border px-3.5 py-3 text-left transition-colors",
                  selected
                    ? "border-wb-accent bg-wb-accent-surface ring-1 ring-wb-accent"
                    : "border-wb-line hover:bg-wb-canvas"
                )}
              >
                <span className="flex items-center gap-1.5">
                  <span className="text-[14px] font-semibold">{c.label}</span>
                  {/* Marks which choice matches the workbench, without
                      pre-selecting it. Information, not a default. */}
                  {agrees && (
                    <CheckCircle2
                      className="size-3.5 text-wb-good"
                      aria-label="matches the workbench position"
                    />
                  )}
                </span>
                <span className="mt-0.5 block text-[11px] leading-relaxed text-wb-ink-muted">
                  {c.meaning}
                </span>
              </button>
            );
          })}
        </div>

        {isOverride && (
          <div className="rounded-lg border border-wb-warn bg-wb-warn-surface px-4 py-3">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-wb-warn">
              <AlertTriangle className="size-4" aria-hidden />
              This overrides the workbench
            </p>
            <p className="mt-1 text-xs leading-relaxed text-wb-warn">
              You are recording <strong>{decision}</strong> against a prepared position of{" "}
              <strong>{recommendation}</strong>. The reason is stored with the decision and is
              what a file review will read.
            </p>
            <label className="mt-2.5 block">
              <span className="sr-only">Override reason</span>
              <textarea
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                rows={3}
                placeholder="The underwriting judgement behind this — at least a sentence."
                className="w-full rounded-lg border border-wb-warn bg-wb-surface px-3 py-2 text-[13px] leading-relaxed outline-none focus:ring-1 focus:ring-wb-warn"
              />
            </label>
            {overrideReason.trim().length > 0 && overrideReason.trim().length < MIN_REASON && (
              <p className="mt-1 text-[11px] font-medium text-wb-warn">
                A little more — {MIN_REASON - overrideReason.trim().length} more character(s).
              </p>
            )}
          </div>
        )}

        {needsPremium && (
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-wb-ink-muted">
              Revised premium
            </span>
            <input
              value={amendedPremium}
              onChange={(e) => setAmendedPremium(e.target.value)}
              inputMode="decimal"
              placeholder="e.g. 148500"
              className="mt-1 w-full rounded-lg border border-wb-line bg-wb-surface px-3 py-2 text-[13px] tabular-nums outline-none focus:ring-1 focus:ring-wb-accent"
            />
            <span className="mt-1 block text-[11px] text-wb-ink-muted">
              An amendment without a figure leaves the file saying the price changed without
              recording what to.
            </span>
          </label>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-wb-ink-muted">
              Decided by
            </span>
            <input
              value={decidedBy}
              onChange={(e) => setDecidedBy(e.target.value)}
              placeholder="Your name"
              className="mt-1 w-full rounded-lg border border-wb-line bg-wb-surface px-3 py-2 text-[13px] outline-none focus:ring-1 focus:ring-wb-accent"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-wb-ink-muted">
              Note <span className="font-normal normal-case">(optional)</span>
            </span>
            <input
              value={rationale}
              onChange={(e) => setRationale(e.target.value)}
              placeholder="Anything a reviewer should know"
              className="mt-1 w-full rounded-lg border border-wb-line bg-wb-surface px-3 py-2 text-[13px] outline-none focus:ring-1 focus:ring-wb-accent"
            />
          </label>
        </div>

        {error && (
          <p className="rounded-lg border border-wb-alert bg-wb-alert-surface px-3.5 py-2.5 text-[13px] text-wb-alert">
            {error}
          </p>
        )}

        <div className="flex items-center gap-3">
          <button
            onClick={() => void submit()}
            disabled={blocked || busy}
            className={cn(
              "rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors",
              blocked || busy
                ? "cursor-not-allowed bg-wb-unknown-surface text-wb-unknown"
                : "bg-wb-accent text-wb-accent-ink hover:bg-wb-accent-hover"
            )}
          >
            {busy ? "Recording…" : "Record decision"}
          </button>
          {decision != null && !isOverride && (
            <StatusPill tone="good">Agrees with the workbench</StatusPill>
          )}
          {decision == null && (
            <span className="text-xs text-wb-ink-muted">
              Nothing is pre-selected — the choice has to be made.
            </span>
          )}
        </div>
      </div>
    </Panel>
  );
}
