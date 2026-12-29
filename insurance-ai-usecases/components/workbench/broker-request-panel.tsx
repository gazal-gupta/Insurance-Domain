"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/workbench/primitives";

/**
 * Sends the broker request the run already justified.
 *
 * What to ask for is decided in `buildBrokerRequest()` server-side, from
 * missing documents and failed validation rules — this panel does not
 * construct that list, it only supplies where to send it. No document this
 * workbench parses declares a broker's email reliably enough to trust
 * unattended, so the address is typed here by whoever is sending the
 * request, the same way the files that started the run were supplied.
 */

export interface BrokerRequestPanelProps {
  runId: string;
  /** False for a run that was never saved — there is nothing to attach a request to. */
  canSend: boolean;
  cannotSendReason?: string;
}

export function BrokerRequestPanel({ runId, canSend, cannotSendReason }: BrokerRequestPanelProps) {
  const [email, setEmail] = useState("");
  const [brokerName, setBrokerName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    recorded: boolean;
    note?: string;
    email: { sent: boolean; reason: string | null };
  } | null>(null);

  const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/underwriting-workbench/stq/runs/${runId}/broker-request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...(email.trim() ? { broker_email: email.trim() } : {}), ...(brokerName.trim() ? { broker_name: brokerName.trim() } : {}) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not send the request.");
        return;
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach the workbench.");
    } finally {
      setBusy(false);
    }
  }

  if (!canSend) {
    return (
      <p className="px-5 py-3 text-[13px] leading-relaxed text-wb-ink-muted">
        {cannotSendReason ?? "This run was not saved, so there is nothing to attach a broker request to."}
      </p>
    );
  }

  return (
    <div className="space-y-3 border-t border-wb-line px-5 py-4">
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
        <span className="mt-1 block text-[11px] text-wb-ink-muted">
          Left blank, the request is still built and recorded — only the email is skipped.
        </span>
      </label>

      {error && (
        <p className="rounded-lg border border-wb-alert bg-wb-alert-surface px-3.5 py-2.5 text-[13px] text-wb-alert">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={() => void submit()}
          disabled={busy || (email.trim().length > 0 && !emailLooksValid)}
          className={cn(
            "rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
            busy || (email.trim().length > 0 && !emailLooksValid)
              ? "cursor-not-allowed bg-wb-unknown-surface text-wb-unknown"
              : "bg-wb-accent text-wb-accent-ink hover:bg-wb-accent-hover"
          )}
        >
          {busy ? "Sending…" : "Send request to broker"}
        </button>
        {result && (
          <StatusPill tone={result.email.sent ? "good" : "unknown"}>
            {result.email.sent ? "Email sent" : result.email.reason ?? "Not sent"}
          </StatusPill>
        )}
      </div>
    </div>
  );
}
