"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, MessageSquare, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// Ask the AI, grounded in this run's dossier. The suggested questions are the
// ones the blueprint storyboards, and the first of them — "why was this
// referred?" — is the question the dossier exists to answer.

const SUGGESTED = [
  "Why was this referred?",
  "What are the five biggest risks in this account?",
  "Which appetite rules were triggered, and what would make this acceptable?",
  "What information is still missing, and who has it?",
  "Show me the source for the total insured value.",
];

interface Msg {
  role: "user" | "assistant";
  content: string;
}

export function StqCopilot({ runId }: { runId: number }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`/api/underwriting-workbench/stq/runs/${runId}/chat`)
      .then((r) => r.json())
      .then((d) => setMessages(d.messages ?? []))
      .catch(() => setMessages([]));
  }, [runId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pending]);

  const send = useCallback(
    async (text: string) => {
      const question = text.trim();
      if (!question || pending) return;
      setPending(true);
      setError(null);
      setInput("");
      setMessages((prev) => [...prev, { role: "user", content: question }]);
      try {
        const res = await fetch(`/api/underwriting-workbench/stq/runs/${runId}/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: question }),
        });
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status}).`);
        setMessages((prev) => [...prev, { role: "assistant", content: body.reply }]);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setPending(false);
      }
    },
    [pending, runId]
  );

  return (
    <section className="rounded-xl border bg-card">
      <header className="flex items-start gap-2 border-b px-4 py-3">
        <MessageSquare className="mt-0.5 size-4 text-[#0891B2]" aria-hidden />
        <div>
          <h3 className="text-sm font-semibold">Ask about this submission</h3>
          <p className="text-[11px] text-muted-foreground">
            Answers are grounded in this dossier and cite the rule and document behind each point. It will not discuss
            anything else.
          </p>
        </div>
      </header>

      <div className="px-4 py-3">
        {messages.length === 0 && (
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                disabled={pending}
                className="rounded-full border px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {messages.length > 0 && (
          <div className="max-h-96 space-y-2 overflow-y-auto">
            {messages.map((m, i) => (
              <div
                key={i}
                className={cn(
                  "rounded-lg p-2.5 text-sm",
                  m.role === "user" ? "ml-8 bg-[#0891B2]/10" : "mr-8 bg-muted/60"
                )}
              >
                <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {m.role === "user" ? "You" : "Copilot"}
                </p>
                <p className="whitespace-pre-wrap">{m.content}</p>
              </div>
            ))}
            {pending && (
              <p className="flex items-center gap-2 text-[11px] text-muted-foreground">
                <Loader2 className="size-3 animate-spin" aria-hidden /> Reading the dossier…
              </p>
            )}
            <div ref={endRef} />
          </div>
        )}

        {error && (
          <p className="mt-2 rounded-lg border border-red-300 bg-red-50 p-2 text-[11px] text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
            {error}
          </p>
        )}

        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about this submission…"
            className="flex-1 rounded-md border bg-background px-2.5 py-1.5 text-sm"
          />
          <Button type="submit" size="sm" disabled={pending || !input.trim()}>
            <Send className="size-3.5" aria-hidden />
          </Button>
        </form>
      </div>
    </section>
  );
}
