"use client";

import { StatusPill } from "@/components/workbench/primitives";
import { EvidenceTrigger } from "@/components/workbench/evidence-drawer";
import type { ReconciledField } from "@/lib/underwriting-workbench/stq/types";

/**
 * Submission truth: one row per critical field, every source kept.
 *
 * The same comparisons validation.ts already runs — this restates them as a
 * ledger row shown whether or not the two sources agree, rather than only
 * appearing as a finding on failure. A conflicting source is never dropped
 * once it loses: it stays in the row, a click away, beside the value the
 * pipeline actually used and the stated reason for choosing it.
 */
export function ReconciliationPanel({ fields }: { fields: ReconciledField[] }) {
  if (fields.length === 0) {
    return (
      <p className="px-5 py-6 text-sm text-wb-ink-muted">
        No critical field in this submission carried a second source to reconcile against.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-wb-line">
      {fields.map((f) => (
        <li key={f.field} className="px-5 py-3.5">
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold">{f.field}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-wb-ink-muted">{f.reason}</p>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-wb-good-surface px-2 py-1 text-[11px] font-semibold text-wb-good">
                  Reconciled: {f.reconciledValue}
                </span>
                {f.sources.map((s, i) => (
                  <EvidenceTrigger
                    key={i}
                    evidence={[s]}
                    label={`${s.evidenceType}: ${s.value}`}
                    className="rounded-md border border-wb-line bg-wb-canvas px-2 py-1 text-[11px] font-medium text-wb-ink-muted hover:bg-wb-surface hover:text-wb-ink"
                  />
                ))}
              </div>
            </div>
            <StatusPill tone={f.conflict ? "alert" : "good"}>{f.conflict ? "Conflict" : "Agrees"}</StatusPill>
          </div>
        </li>
      ))}
    </ul>
  );
}
