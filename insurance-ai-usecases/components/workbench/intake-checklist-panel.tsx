"use client";

import { useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/workbench/primitives";

/**
 * What the broker has sent against what the line requires.
 *
 * The list comes from the server (the line's own config); this panel only
 * shows it and asks the server to write to the broker. The server recomputes
 * what is missing from the kinds of document received, so the email can never
 * ask for something the line does not require.
 */

export interface ChecklistView {
  available: boolean;
  reason?: string;
  items?: { kind: string; label: string; critical: boolean; why: string; received: boolean }[];
  criticalComplete?: boolean;
  complete?: boolean;
}

export function IntakeChecklistPanel({
  checklist,
  lineId,
  documentKinds,
  documents = [],
}: {
  checklist: ChecklistView;
  lineId: string;
  documentKinds: string[];
  /** Listed back to the broker as what was received. */
  documents?: { fileName: string; kind: string }[];
}) {
  const [email, setEmail] = useState("");
  const [brokerName, setBrokerName] = useState("");
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<{ sent: boolean; reason: string | null } | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!checklist.available) {
    return (
      <section className="rounded-xl border border-wb-line bg-wb-surface p-4">
        <h2 className="mb-1 text-sm font-semibold">Document checklist</h2>
        <p className="text-xs text-wb-ink-muted">{checklist.reason ?? "No checklist is configured for this line."}</p>
      </section>
    );
  }

  const items = checklist.items ?? [];
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  async function send() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/underwriting-workbench/intake/checklist-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ line: lineId, document_kinds: documentKinds, documents, broker_email: email.trim(), broker_name: brokerName.trim() || undefined }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
      setOutcome({ sent: Boolean(json.sent), reason: json.reason ?? null });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      className={cn(
        "rounded-xl border-2 bg-wb-surface p-4",
        checklist.complete ? "border-wb-good" : checklist.criticalComplete ? "border-wb-warn" : "border-wb-alert"
      )}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Document checklist</h2>
        {checklist.complete ? (
          <StatusPill tone="good">Complete: ready to continue</StatusPill>
        ) : checklist.criticalComplete ? (
          <StatusPill tone="warn">Required documents received; others outstanding</StatusPill>
        ) : (
          <StatusPill tone="alert">Required documents outstanding</StatusPill>
        )}
      </div>
      <ul className="space-y-1.5">
        {items.map((i) => (
          <li key={i.kind} className="flex items-start gap-2 text-[13px]">
            {i.received ? (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-wb-good" aria-hidden />
            ) : (
              <Circle className="mt-0.5 size-4 shrink-0 text-wb-ink-muted" aria-hidden />
            )}
            <span>
              <span className="font-medium">{i.label.charAt(0).toUpperCase() + i.label.slice(1)}</span>{" "}
              <span className="text-wb-ink-muted">
                {i.received ? "received" : i.critical ? "- required, not received" : "- not received"}
              </span>
              {!i.received && <span className="block text-[11px] text-wb-ink-muted">{i.why}</span>}
            </span>
          </li>
        ))}
      </ul>

      {!checklist.complete && (
        <div className="mt-3 space-y-2 border-t border-wb-line pt-3">
          <label className="block text-[13px]">
            <span className="text-wb-ink-muted">Broker contact name <span className="text-[11px]">(optional, for the greeting)</span></span>
            <input
              value={brokerName}
              onChange={(e) => setBrokerName(e.target.value)}
              placeholder="e.g. Jane Holloway"
              className="mt-1 w-full rounded-lg border border-wb-line bg-wb-surface px-3 py-2 text-[13px] outline-none focus:ring-1 focus:ring-wb-accent"
            />
          </label>
          <label className="block text-[13px]">
            <span className="text-wb-ink-muted">Broker&rsquo;s email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="broker@example.co.uk"
              className="mt-1 w-full rounded-lg border border-wb-line bg-wb-surface px-3 py-2 text-[13px] outline-none focus:ring-1 focus:ring-wb-accent"
            />
          </label>
          {error && (
            <p className="rounded-lg border border-wb-alert bg-wb-alert-surface px-3 py-2 text-[13px] text-wb-alert">{error}</p>
          )}
          <div className="flex items-center gap-3">
            <button
              onClick={() => void send()}
              disabled={busy || !emailOk}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
                busy || !emailOk
                  ? "cursor-not-allowed bg-wb-unknown-surface text-wb-unknown"
                  : "bg-wb-accent text-wb-accent-ink hover:bg-wb-accent-hover"
              )}
            >
              {busy ? "Sending…" : "Email broker the outstanding documents"}
            </button>
            {outcome && (
              <StatusPill tone={outcome.sent ? "good" : "unknown"}>{outcome.sent ? "Email sent" : outcome.reason ?? "Not sent"}</StatusPill>
            )}
          </div>
          <p className="text-[11px] text-wb-ink-muted">Not saved: no run exists yet at intake, so this request is not recorded in the ledger.</p>
        </div>
      )}
    </section>
  );
}
