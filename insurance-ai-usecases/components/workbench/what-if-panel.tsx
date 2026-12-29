"use client";

import { useCallback, useEffect, useState } from "react";
import { Calculator, Ban, ArrowRight } from "lucide-react";
import { Panel, StatusPill, type StatusTone } from "@/components/workbench/primitives";
import type { WhatIfResult, WhatIfScenario } from "@/lib/underwriting-workbench/stq/what-if";

/**
 * "What would it take to quote this?", on screen.
 *
 * Everything here is a recalculation the server did through the same rating the
 * run used. The panel's job is to keep three things visible that a result like
 * this makes very easy to forget:
 *
 *  - the assumption behind each number, beside the number rather than in a
 *    tooltip: the assumption is the part somebody has to agree with first;
 *  - that nothing has been recorded — this is not a revised quote;
 *  - the levers this rating cannot answer for, which are shown before the
 *    person asks, because somebody who asks about the deductible and is given
 *    a premium for a different question will believe it.
 */

interface Props {
  runId: string;
  /** False for a run that was never saved: there is no position to vary. */
  available: boolean;
  unavailableReason?: string;
}

function money(n: number | null | undefined): string {
  return n == null ? "—" : `£${Math.round(n).toLocaleString("en-GB")}`;
}

function toneFor(decision: string): StatusTone {
  if (decision === "Accept") return "good";
  if (decision === "Refer") return "warn";
  if (decision === "Decline") return "alert";
  return "unknown";
}

export function WhatIfPanel({ runId, available, unavailableReason }: Props) {
  const [scenarios, setScenarios] = useState<WhatIfScenario[]>([]);
  const [notAnswerable, setNotAnswerable] = useState<{ lever: string; reason: string }[]>([]);
  const [unavailable, setUnavailable] = useState<string | null>(null);
  const [result, setResult] = useState<WhatIfResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!available) return;
    try {
      const res = await fetch(`/api/underwriting-workbench/stq/runs/${runId}/what-if`);
      const body = await res.json();
      setScenarios(body.scenarios ?? []);
      setNotAnswerable(body.notAnswerable ?? []);
      setUnavailable(body.unavailable ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [runId, available]);

  useEffect(() => {
    void load();
  }, [load]);

  async function run(scenario: WhatIfScenario) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/underwriting-workbench/stq/runs/${runId}/what-if`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario }),
      });
      const body = await res.json();
      if (!res.ok) {
        setError(String(body.error ?? res.status));
        setResult(null);
        return;
      }
      setResult(body as WhatIfResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel
      title="What would it take to quote this?"
      subtitle="The same rating, applied to assumed scores. No model is involved, so the same question gives the same answer every time."
      right={<Calculator className="size-4 text-wb-ink-muted" aria-hidden />}
    >
      {/* Panel renders its children unpadded — every caller supplies its own,
          and this one did not, so the text sat flush against the border. */}
      {!available ? (
        <p className="px-5 py-4 text-sm text-wb-ink-muted">
          {unavailableReason ?? "There is no saved position to vary."}
        </p>
      ) : unavailable ? (
        <p className="px-5 py-4 text-sm text-wb-ink-muted">{unavailable}</p>
      ) : (
        <div className="space-y-4 px-5 py-4">
          <div className="flex flex-wrap gap-2">
            {scenarios.map((s) => (
              <button
                key={s.key}
                type="button"
                disabled={busy}
                onClick={() => void run(s)}
                className="rounded-lg border border-wb-line px-3 py-2 text-left text-xs font-medium transition-colors hover:bg-wb-canvas disabled:opacity-50"
              >
                {s.label}
              </button>
            ))}
            {scenarios.length === 0 && (
              <p className="text-sm text-wb-ink-muted">
                Every dimension already scores at the top of the range, so there is nothing to lift.
              </p>
            )}
          </div>

          {error && <p className="text-sm text-wb-alert">{error}</p>}

          {result && (
            <div className="space-y-3 rounded-xl border border-wb-line bg-wb-canvas p-4">
              <div className="flex flex-wrap items-center gap-3">
                <StatusPill tone={toneFor(result.before.decision)}>
                  Now: {result.before.decision} · {money(result.before.premium)}
                </StatusPill>
                <ArrowRight className="size-4 text-wb-ink-muted" aria-hidden />
                <StatusPill tone={toneFor(result.after.decision)}>
                  Then: {result.after.decision} · {money(result.after.premium)}
                </StatusPill>
                <span className="text-xs text-wb-ink-muted">
                  Composite {result.before.compositeScore} → {result.after.compositeScore}
                  {result.premiumDelta != null && result.premiumDelta !== 0 && (
                    <> · premium {result.premiumDelta < 0 ? "down" : "up"} {money(Math.abs(result.premiumDelta))}</>
                  )}
                </span>
              </div>

              {/* The assumption sits with the number, not behind it. */}
              <ul className="space-y-1 text-xs text-wb-ink-muted">
                {result.assumptions.map((a) => (
                  <li key={a}>· {a}</li>
                ))}
              </ul>

              {result.blockedByRule.length > 0 && (
                <p className="flex items-start gap-2 text-xs text-wb-alert">
                  <Ban className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  <span>
                    This submission is declined by {result.blockedByRule.join(", ")}, which comes from the documents
                    rather than from a score. No assumption about scores changes it.
                  </span>
                </p>
              )}

              {result.ignored.map((i) => (
                <p key={i.dimension} className="text-xs text-wb-ink-muted">
                  {i.reason}
                </p>
              ))}

              <p className="border-t border-wb-line pt-2 text-xs text-wb-ink-muted">{result.disclaimer}</p>
            </div>
          )}

          {notAnswerable.length > 0 && (
            <div className="rounded-xl border border-dashed border-wb-line p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-wb-ink-muted">
                What this cannot tell you
              </p>
              <ul className="mt-2 space-y-2">
                {notAnswerable.map((n) => (
                  <li key={n.lever} className="text-xs text-wb-ink-muted">
                    <span className="font-medium text-wb-ink">{n.lever}.</span> {n.reason}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Panel>
  );
}
