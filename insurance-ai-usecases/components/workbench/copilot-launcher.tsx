"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageSquare, X, CornerDownLeft, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The copilot, reachable from every screen.
 *
 * It answers over `stq/ask`, which reads the ledger and calls no model: where
 * a submission has got to, what needs attention, what is with the broker.
 * Those are facts in rows, and a fabricated status is acted on rather than
 * checked.
 *
 * Two things this deliberately does not look like:
 *
 * - **It is not a general assistant.** The opening questions are the set it
 *   can answer, shown rather than described, so the boundary is visible before
 *   somebody hits it.
 * - **It does not claim to think.** Every answer carries the basis it was
 *   computed from and links the runs it read, so it reads as a lookup — which
 *   is what it is — rather than as an opinion.
 */

interface Turn {
  question: string;
  answer: string;
  runs: { id: number; ref: string | null; label: string }[];
  basis: string;
  unanswered: boolean;
}

const OPENERS = [
  "Which submissions are critical?",
  "What is new today?",
  "What is waiting for a decision?",
  "What is with the broker?",
  "Which steps did not run?",
  "What has been quoted?",
];

/** "Gazal Gupta" → "Gazal". A greeting uses the name somebody is called. */
function firstName(full: string): string {
  return full.trim().split(/\s+/)[0] || full;
}

export function CopilotLauncher({ userName }: { userName: string }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [asking, setAsking] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns, asking]);

  // Escape closes it, because a panel that covers the screen corner and cannot
  // be dismissed from the keyboard is in the way during a demo.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function run(q: string): Promise<void> {
    if (!q.trim() || asking) return;
    setQuestion("");
    setAsking(true);
    try {
      const res = await fetch("/api/underwriting-workbench/stq/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const body = await res.json();
      setTurns((t) => [
        ...t,
        {
          question: q,
          answer: body.answer ?? body.error ?? "Nothing came back.",
          runs: body.runs ?? [],
          basis: body.basis ?? "",
          unanswered: body.unanswered ?? false,
        },
      ]);
    } catch (err) {
      setTurns((t) => [
        ...t,
        {
          question: q,
          answer: `The workbench could not be reached: ${err instanceof Error ? err.message : String(err)}`,
          runs: [],
          basis: "",
          unanswered: true,
        },
      ]);
    } finally {
      setAsking(false);
    }
  }

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label="Workbench copilot"
          className="fixed bottom-24 right-6 z-50 flex max-h-[min(560px,calc(100vh-8rem))] w-[min(380px,calc(100vw-3rem))] flex-col overflow-hidden rounded-2xl border border-wb-line bg-wb-surface shadow-2xl"
        >
          <div className="flex items-center justify-between gap-2 border-b border-wb-line bg-wb-rail px-4 py-3">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-wb-accent" aria-hidden />
              <div className="leading-tight">
                <p className="text-[13px] font-semibold text-white">Workbench copilot</p>
                <p className="text-[10px] text-wb-rail-muted">Reads the ledger · no model</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close the copilot"
              className="rounded-md p-1 text-wb-rail-muted transition-colors hover:bg-wb-rail-hover hover:text-white"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            <div className="rounded-xl border border-wb-line bg-wb-canvas px-3.5 py-3">
              <p className="text-[13px] font-semibold">Hello {firstName(userName)}, how can I help today?</p>
              <p className="mt-1 text-xs leading-relaxed text-wb-ink-muted">
                I answer from the transaction ledger — status, what needs attention, what is outstanding. For why a
                submission was referred, open its dossier.
              </p>
            </div>

            {turns.length === 0 && (
              <div className="flex flex-col gap-1.5">
                {OPENERS.map((o) => (
                  <button
                    key={o}
                    onClick={() => void run(o)}
                    className="rounded-lg border border-wb-line px-3 py-2 text-left text-xs transition-colors hover:bg-wb-canvas"
                  >
                    {o}
                  </button>
                ))}
              </div>
            )}

            {turns.map((t, i) => (
              <div key={i} className="space-y-2">
                <p className="ml-auto w-fit max-w-[85%] rounded-xl rounded-br-sm bg-wb-accent px-3 py-2 text-xs font-medium text-wb-accent-ink">
                  {t.question}
                </p>
                <div
                  className={cn(
                    "rounded-xl rounded-bl-sm border px-3 py-2.5",
                    t.unanswered ? "border-wb-line bg-wb-canvas" : "border-wb-line bg-wb-canvas"
                  )}
                >
                  <p className="text-xs leading-relaxed">{t.answer}</p>
                  {t.runs.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {t.runs.slice(0, 6).map((r) => (
                        <Link
                          key={r.id}
                          href={`/underwriting/runs/${r.id}`}
                          onClick={() => setOpen(false)}
                          className="rounded-md border border-wb-line bg-wb-surface px-1.5 py-0.5 text-[10px] transition-colors hover:bg-wb-canvas"
                        >
                          {r.label}
                        </Link>
                      ))}
                    </div>
                  )}
                  {/* Shown, not buried: an answer whose basis is invisible is
                      one nobody can check. */}
                  {t.basis && <p className="mt-2 text-[10px] leading-relaxed text-wb-ink-muted">{t.basis}</p>}
                </div>
              </div>
            ))}

            {asking && <p className="text-xs text-wb-ink-muted">Reading the ledger…</p>}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void run(question);
            }}
            className="flex items-center gap-2 border-t border-wb-line px-3 py-3"
          >
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Where is UK-PROP-2026-01?"
              aria-label="Ask the copilot"
              className="w-full rounded-lg border border-wb-line bg-wb-canvas px-3 py-2 text-xs outline-none placeholder:text-wb-ink-muted"
            />
            <button
              type="submit"
              disabled={asking || !question.trim()}
              aria-label="Ask"
              className="rounded-lg bg-wb-accent p-2 text-wb-accent-ink transition-colors hover:bg-wb-accent-hover disabled:opacity-50"
            >
              <CornerDownLeft className="size-4" aria-hidden />
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close the copilot" : "Open the copilot"}
        aria-expanded={open}
        className="fixed bottom-6 right-6 z-50 flex size-14 items-center justify-center rounded-full bg-wb-accent text-wb-accent-ink shadow-xl transition-colors hover:bg-wb-accent-hover"
      >
        {open ? <X className="size-5" aria-hidden /> : <MessageSquare className="size-5" aria-hidden />}
      </button>
    </>
  );
}
