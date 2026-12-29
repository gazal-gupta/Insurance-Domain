"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CircleAlert, Loader2 } from "lucide-react";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import type { UwFeedbackRecord } from "@/lib/claim-workbench/nts/uw-feedback";

// The underwriting end of the loop. A claim tests what the risk was written
// on; what it found comes back here, against the submission it was bound from,
// once a claims adjuster has released it.

function money(n: number | null, currency: string): string {
  return n == null ? "—" : `${currency} ${Math.round(n).toLocaleString("en-GB")}`;
}

export default function ClaimsFeedbackPage() {
  const [records, setRecords] = useState<UwFeedbackRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/claim-workbench/nts/uw-feedback")
      .then((r) => r.json())
      .then((d) => setRecords(d.records ?? []))
      .catch((err) => setError(String(err)));
  }, []);

  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Underwriting", "Submission to Issuance", "Claims feedback"]}
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="claims-feedback"
      workspace={{ name: "Underwriting", scope: "Submission to Issuance" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="mx-auto max-w-6xl space-y-5 pb-16">
        <header>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-wb-accent">What the claims found</p>
          <h1 className="mt-1 text-[26px] font-semibold tracking-tight">Claims feedback</h1>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-wb-ink-muted">
            Findings released by a claims adjuster, filed against the submission the policy was bound from. Each one names the appetite rule it relates to and shows
            the evidence from the claim beside the evidence that was on the underwriting file. Use them at renewal, or mid-term if they change the risk.
          </p>
        </header>

        {error && <div role="alert" className="flex gap-2 rounded-lg border border-wb-alert bg-wb-alert-surface p-3 text-sm text-wb-alert"><CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}</div>}
        {!records && !error && <p className="flex items-center gap-2 text-sm text-wb-ink-muted"><Loader2 className="size-4 animate-spin" aria-hidden /> Loading…</p>}
        {records && records.length === 0 && (
          <p className="rounded-xl border border-wb-line bg-wb-surface p-4 text-sm text-wb-ink-muted">
            Nothing has been released yet. Feedback appears here when an adjuster releases the trigger-point findings on a claim in{" "}
            <Link className="text-wb-accent" href="/notification-to-settlement">Notification to Settlement</Link>.
          </p>
        )}

        {records?.map((r) => (
          <article key={r.id} className="rounded-xl border border-wb-line bg-wb-surface shadow-sm">
            <div className="border-b border-wb-line px-4 py-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-wb-ink">{r.submissionRef} · {r.insured ?? "insured not stated"}</p>
                  <p className="text-xs text-wb-ink-muted">
                    Policy {r.policyNumber} · claim <Link className="font-medium text-wb-accent" href={`/notification-to-settlement/case/${encodeURIComponent(r.claimRef)}`}>{r.claimRef}</Link> · released {r.releasedAt.slice(0, 10)} by {r.releasedBy.name}, {r.releasedBy.role}
                  </p>
                </div>
                {r.isSynthetic && <span className="rounded-full bg-wb-canvas px-2 py-0.5 text-[11px] text-wb-ink-muted">synthetic sample</span>}
              </div>
              {r.note && <p className="mt-1 text-xs italic text-wb-ink-muted">“{r.note}”</p>}
            </div>

            <div className="grid gap-4 px-4 py-3 lg:grid-cols-[1fr_280px]">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-wb-ink-muted">Findings</p>
                <ul className="mt-1 space-y-3">
                  {r.findings.map((f) => (
                    <li key={f.triggerId} className="rounded-lg border border-wb-line p-3">
                      <p className="text-xs font-semibold text-wb-ink"><span className="mr-1.5 font-mono text-[11px] text-wb-ink-muted">{f.triggerId}</span>{f.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-wb-ink">{f.finding}</p>
                      <ul className="mt-1.5 space-y-1">
                        {f.rules.map((rule) => (
                          <li key={rule.id} className="rounded-md bg-wb-canvas px-2 py-1 text-[11px] leading-snug text-wb-ink-muted">
                            <span className="mr-1.5 rounded bg-wb-ink px-1.5 py-0.5 font-mono text-[10px] font-semibold text-wb-surface">{rule.id}</span>{rule.text}
                          </li>
                        ))}
                      </ul>
                      {f.underwritingAction && <p className="mt-2 rounded-md bg-wb-accent-surface px-2 py-1.5 text-[11px] text-wb-ink"><span className="font-semibold text-wb-ink">For the underwriter:</span> {f.underwritingAction}</p>}
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        {[
                          { title: "From the claim", items: f.claimEvidence },
                          { title: "On the underwriting file", items: f.underwritingEvidence },
                        ].map((col) => (
                          <div key={col.title} className="rounded-md px-2 py-1 ring-1 ring-wb-line">
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-wb-ink-muted">{col.title}</p>
                            {col.items.length === 0 ? (
                              <p className="text-[11px] text-wb-ink-muted">No document.</p>
                            ) : (
                              <ul className="mt-0.5 space-y-0.5">
                                {col.items.map((e, i) => (
                                  <li key={i} className="text-[11px] leading-snug text-wb-ink-muted"><span className="font-medium text-wb-ink-muted">{e.document}</span> · {e.locator} — “{e.value}”</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <aside className="space-y-3">
                <div className="rounded-lg bg-wb-canvas p-3 ring-1 ring-wb-line">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-wb-ink-muted">Add to the loss record</p>
                  <dl className="mt-1 space-y-0.5 text-xs text-wb-ink">
                    <div className="flex justify-between gap-2"><dt className="text-wb-ink-muted">Date of loss</dt><dd>{r.lossRecord.dateOfLoss ?? "—"}</dd></div>
                    <div className="flex justify-between gap-2"><dt className="text-wb-ink-muted">Cause</dt><dd>{r.lossRecord.cause ?? "—"}</dd></div>
                    <div className="flex justify-between gap-2"><dt className="text-wb-ink-muted">Location</dt><dd className="text-right">{r.lossRecord.location ?? "—"}</dd></div>
                    <div className="flex justify-between gap-2"><dt className="text-wb-ink-muted">Reserve</dt><dd>{money(r.lossRecord.reserve, r.lossRecord.currency)}</dd></div>
                    <div className="flex justify-between gap-2"><dt className="text-wb-ink-muted">Status</dt><dd>{r.lossRecord.status}</dd></div>
                  </dl>
                  <p className="mt-1.5 text-[11px] text-wb-ink-muted">The reserve is the figure the claim documents supported when the findings were released.</p>
                </div>
                <div className="rounded-lg bg-wb-canvas p-3 ring-1 ring-wb-line">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-wb-ink-muted">At renewal</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-wb-ink">
                    {r.renewalActions.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>
              </aside>
            </div>
          </article>
        ))}
      </div>
    </WorkbenchShell>
  );
}
