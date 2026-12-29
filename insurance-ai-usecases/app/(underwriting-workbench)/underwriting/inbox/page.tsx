"use client";

import { useCallback, useEffect, useState } from "react";
import { AiThinking } from "@/components/workbench/ai-thinking";
import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, Paperclip, AlertTriangle, ArrowRight, X, Inbox as InboxIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";

interface InboundItem {
  id: number;
  created_at: string;
  from_email: string | null;
  from_name: string | null;
  subject: string | null;
  provider: string | null;
  extracted_text: string | null;
  attachment_names: string[] | null;
  attachment_errors: string[] | null;
  suggested_line: string | null;
  status: string;
  submission_id: number | null;
  processed_at: string | null;
}

const STATUS_TABS = [
  { key: "pending", label: "Pending" },
  { key: "processed", label: "Processed" },
  { key: "dismissed", label: "Dismissed" },
  { key: "all", label: "All" },
];

export default function UnderwritingInboxPage() {
  const [items, setItems] = useState<InboundItem[]>([]);
  const [status, setStatus] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/underwriting-workbench/inbound-email/inbox?status=${status}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
      setItems(json.items ?? []);
    } catch (e) {
      setError(String(e));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  async function dismiss(id: number) {
    setBusyId(id);
    try {
      await fetch("/api/underwriting-workbench/inbound-email/inbox", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, status: "dismissed" }),
      });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Operations", "Submission inbox"]}
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="inbox"
      workspace={{ name: "Underwriting", scope: "Commercial Property · Cyber" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="mx-auto max-w-5xl">
        <div className="mb-4">
          <h1 className="text-[26px] font-semibold tracking-tight">Inbox</h1>
          <p className="text-sm text-wb-ink-muted">
            Submissions received by email. Each one is queued for review — nothing is scored until you confirm the
            extracted text and product line in the workbench.
          </p>
        </div>

        <div className="mb-5 flex flex-wrap gap-1.5">
          {STATUS_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setStatus(t.key)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                status === t.key ? "border-wb-accent bg-wb-accent text-white" : "hover:bg-wb-canvas"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {error && (
          <p className="mb-4 rounded-md border border-wb-alert bg-wb-alert-surface p-3 text-sm text-wb-alert">
            {error}
            <span className="mt-1 block text-xs">
              If this mentions a missing table, apply the migration in{" "}
              <code>supabase/migrations/20260715000000_uw_inbound_email.sql</code>.
            </span>
          </p>
        )}

        {loading ? (
          <div className="flex h-48 items-center justify-center rounded-xl border border-dashed text-sm text-wb-ink-muted">
            <AiThinking className="mr-2 size-4" />
            Loading inbox…
          </div>
        ) : items.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-center text-sm text-wb-ink-muted">
            <InboxIcon className="size-6" aria-hidden />
            <p>No {status === "all" ? "" : status} submissions.</p>
            <p className="max-w-md text-xs">
              Point your email provider&apos;s inbound webhook at{" "}
              <code className="rounded bg-wb-canvas px-1">/api/underwriting-workbench/inbound-email</code> to receive
              broker submissions here.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => {
              const isOpen = expanded === item.id;
              const attachments = item.attachment_names ?? [];
              const attachmentErrors = item.attachment_errors ?? [];
              return (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl border bg-wb-surface p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 text-sm font-semibold">
                        <Mail className="size-4 shrink-0 text-wb-accent" aria-hidden />
                        <span className="truncate">{item.subject || "(no subject)"}</span>
                      </p>
                      <p className="mt-0.5 text-xs text-wb-ink-muted">
                        {item.from_name ? `${item.from_name} · ` : ""}
                        {item.from_email ?? "unknown sender"} ·{" "}
                        {new Date(item.created_at).toLocaleString()}
                        {item.provider ? ` · via ${item.provider}` : ""}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {item.suggested_line && (
                          <span className="rounded-full border border-wb-accent px-2 py-0.5 text-[11px] font-medium text-wb-accent">
                            suggested: {item.suggested_line}
                          </span>
                        )}
                        {attachments.map((name) => (
                          <span
                            key={name}
                            className="inline-flex items-center gap-1 rounded-full bg-wb-canvas px-2 py-0.5 text-[11px]"
                          >
                            <Paperclip className="size-3" aria-hidden />
                            {name}
                          </span>
                        ))}
                        {item.status !== "pending" && (
                          <span className="rounded-full bg-wb-canvas px-2 py-0.5 text-[11px] font-medium capitalize">
                            {item.status}
                          </span>
                        )}
                      </div>

                      {attachmentErrors.length > 0 && (
                        <div className="mt-2 rounded-md border border-wb-warn bg-wb-warn-surface p-2 text-xs text-wb-warn">
                          <p className="flex items-center gap-1 font-semibold">
                            <AlertTriangle className="size-3.5" aria-hidden />
                            Some attachments could not be read:
                          </p>
                          <ul className="mt-1 list-inside list-disc">
                            {attachmentErrors.map((err) => (
                              <li key={err}>{err}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {item.status === "processed" && item.submission_id ? (
                        <Link href={`/underwriting/audit/${item.submission_id}`}>
                          <Button variant="outline" size="sm">
                            View result
                          </Button>
                        </Link>
                      ) : (
                        <>
                          <Link href={`/underwriting?inbound=${item.id}`}>
                            <Button size="sm" disabled={!item.extracted_text}>
                              Review &amp; process
                              <ArrowRight className="size-3.5" aria-hidden />
                            </Button>
                          </Link>
                          {item.status === "pending" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => dismiss(item.id)}
                              disabled={busyId === item.id}
                              aria-label="Dismiss"
                            >
                              {busyId === item.id ? (
                                <AiThinking className="size-3.5" />
                              ) : (
                                <X className="size-3.5" aria-hidden />
                              )}
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpanded(isOpen ? null : item.id)}
                    className="mt-2 text-xs font-medium text-wb-accent hover:underline"
                  >
                    {isOpen ? "Hide" : "Preview"} extracted text
                  </button>
                  {isOpen && (
                    <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-md border bg-wb-canvas p-3 text-xs leading-relaxed">
                      {item.extracted_text || "(no text extracted)"}
                    </pre>
                  )}
                </motion.li>
              );
            })}
          </ul>
        )}
      </div>
    </WorkbenchShell>
  );
}
