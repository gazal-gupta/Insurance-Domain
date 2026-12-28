"use client";

import { useState } from "react";
import { ThumbsUp, PencilLine, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Decision = "Accept" | "Refer" | "Decline";

const OVERRIDE_CATEGORIES = [
  { value: "too_harsh", label: "Too harsh — over-penalised the risk" },
  { value: "too_lenient", label: "Too lenient — under-penalised the risk" },
  { value: "wrong_rule", label: "Wrong rule applied" },
  { value: "missing_context", label: "Missing context the model couldn't see" },
  { value: "data_quality", label: "Extraction/data quality problem" },
];

/**
 * Records what the underwriter actually decided. This is what makes the
 * feedback loop possible at all — without a recorded human decision there is
 * nothing to calibrate the pipeline against.
 */
export function DecisionFeedback({
  submissionId,
  aiDecision,
  availableRules,
}: {
  submissionId: number;
  aiDecision: Decision;
  availableRules: string[];
}) {
  const [mode, setMode] = useState<"idle" | "overriding">("idle");
  const [saved, setSaved] = useState<{ decision: Decision; agreed: boolean } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [decision, setDecision] = useState<Decision>(aiDecision);
  const [reason, setReason] = useState("");
  const [category, setCategory] = useState(OVERRIDE_CATEGORIES[0].value);
  const [disputed, setDisputed] = useState<string[]>([]);

  async function submit(payload: Record<string, unknown>, chosen: Decision) {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/underwriting-workbench/feedback", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ submission_id: submissionId, ...payload }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
      setSaved({ decision: chosen, agreed: json.agreed });
      setMode("idle");
    } catch (e) {
      setError(String(e));
    } finally {
      setSaving(false);
    }
  }

  if (saved) {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
        <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>
          Recorded: you {saved.agreed ? "agreed with" : "overrode"} the recommendation
          {saved.agreed ? "" : ` (${aiDecision} → ${saved.decision})`}. This feeds the calibration analysis on the
          Feedback page.
        </span>
      </div>
    );
  }

  return (
    <section className="rounded-xl border bg-card p-4">
      <h3 className="mb-1 text-sm font-semibold">Your decision</h3>
      <p className="mb-3 text-xs text-muted-foreground">
        The workbench recommended <span className="font-semibold">{aiDecision}</span>. Recording whether you agree is
        what lets the pipeline be calibrated against real underwriting judgement.
      </p>

      {mode === "idle" && (
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            onClick={() => submit({ underwriter_decision: aiDecision }, aiDecision)}
            disabled={saving}
          >
            {saving ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ThumbsUp className="size-4" aria-hidden />}
            Agree with {aiDecision}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setMode("overriding")} disabled={saving}>
            <PencilLine className="size-4" aria-hidden />
            Override
          </Button>
        </div>
      )}

      {mode === "overriding" && (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium">My decision</label>
            <div className="flex gap-1.5">
              {(["Accept", "Refer", "Decline"] as Decision[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDecision(d)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium",
                    decision === d ? "bg-foreground text-background" : "hover:bg-muted"
                  )}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Why</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-md border bg-background p-2 text-xs"
            >
              {OVERRIDE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {availableRules.length > 0 && (
            <div>
              <label className="mb-1 block text-xs font-medium">Rules you judged misapplied (optional)</label>
              <div className="flex flex-wrap gap-1.5">
                {availableRules.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() =>
                      setDisputed((d) => (d.includes(r) ? d.filter((x) => x !== r) : [...d, r]))
                    }
                    className={cn(
                      "rounded border px-2 py-0.5 font-mono text-[11px]",
                      disputed.includes(r) ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300" : "hover:bg-muted"
                    )}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium">Rationale</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="What did you see that the workbench didn't?"
              className="w-full resize-y rounded-md border bg-background p-2 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="flex gap-2">
            <Button
              size="sm"
              disabled={saving || !reason.trim()}
              onClick={() =>
                submit(
                  {
                    underwriter_decision: decision,
                    override_reason: reason.trim(),
                    override_category: category,
                    disputed_rules: disputed,
                  },
                  decision
                )
              }
            >
              {saving ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Check className="size-4" aria-hidden />}
              Record override
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setMode("idle")} disabled={saving}>
              Cancel
            </Button>
          </div>
          {!reason.trim() && (
            <p className="text-[11px] text-muted-foreground">
              A rationale is required — an override without a reason teaches the loop nothing.
            </p>
          )}
        </div>
      )}

      {error && (
        <p className="mt-2 rounded-md border border-red-200 bg-red-50 p-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}
    </section>
  );
}
