"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, BookOpen, Send, X, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RuleExplainedList } from "@/components/underwriting-workbench/panels/rule-citation";

interface Turn {
  role: "user" | "assistant";
  content: string;
  citedRules?: string[];
  unknownRules?: string[];
  ruleText?: Record<string, string>;
}

const SUGGESTIONS: Record<string, string[]> = {
  property: [
    // The questions a UK property underwriter actually asks. The three here
    // before were wildfire, FEMA flood zones and habitational — the American
    // set, and the first thing anybody in this market would have read.
    "Is composite panel construction with an EPS core within appetite?",
    "What do we require for a property in Environment Agency Flood Zone 3?",
    "Which protections are mandatory where sprinklers are not to LPC rules?",
  ],
  cyber: [
    "Is a risk with no MFA on privileged accounts within appetite?",
    "What are the auto-decline triggers?",
    "Which controls are mandatory for a healthcare risk?",
  ],
};

const DEFAULT_SUGGESTIONS = [
  "What are the auto-decline triggers?",
  "Which controls are mandatory?",
  "What routes a risk to referral?",
];

/**
 * Standalone appetite lookup — deliberately requires no submission, so an
 * underwriter can check appetite *before* deciding to run the pipeline on a
 * risk. Answers are restricted to the selected line's guidelines document,
 * and any rule ID the model cites that does not exist in that document is
 * flagged rather than shown as fact.
 */
export function AppetiteCopilot({
  lineId,
  lineLabel,
  variant = "inline",
  open = true,
  onClose,
}: {
  lineId: string;
  lineLabel: string;
  variant?: "inline" | "drawer";
  open?: boolean;
  onClose?: () => void;
}) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // A different line means a different guidelines document, so prior answers
  // no longer apply.
  useEffect(() => {
    setTurns([]);
    setError(null);
  }, [lineId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns, sending]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || sending) return;
    setInput("");
    setError(null);
    const history = turns.map((t) => ({ role: t.role, content: t.content }));
    setTurns((t) => [...t, { role: "user", content: message }]);
    setSending(true);
    try {
      const res = await fetch("/api/underwriting-workbench/appetite-copilot", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ line: lineId, message, history }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.detail ?? json.error);
      setTurns((t) => [
        ...t,
        {
          role: "assistant",
          content: json.reply,
          citedRules: json.citedRules ?? [],
          unknownRules: json.unknownRules ?? [],
          ruleText: json.ruleText ?? {},
        },
      ]);
    } catch (e) {
      setError(String(e));
    } finally {
      setSending(false);
    }
  }

  const suggestions = SUGGESTIONS[lineId] ?? DEFAULT_SUGGESTIONS;

  const body = (
    <>
      <div className={cn("space-y-3 overflow-y-auto p-4", variant === "drawer" ? "flex-1" : "max-h-[28rem]")}>
        {turns.length === 0 && !sending && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">
              Answers come only from the {lineLabel} appetite guidelines, and always cite the rule they rely on. If the
              guidelines don&apos;t cover something, it says so rather than guessing.
            </p>
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send(s)}
                className="block w-full rounded-md border p-2 text-left text-xs hover:bg-muted"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {turns.map((t, i) => (
          <div key={i}>
            <div
              className={cn(
                "max-w-[90%] whitespace-pre-wrap rounded-lg p-3 text-sm",
                t.role === "user" ? "ml-auto bg-primary text-primary-foreground" : "bg-muted"
              )}
            >
              {t.content}
            </div>

            {t.role === "assistant" && !!t.citedRules?.length && (
              <div className="mt-1.5">
                <RuleExplainedList
                  ruleIds={t.citedRules}
                  guidelines={t.ruleText ?? {}}
                  heading="Rules this answer relies on"
                />
              </div>
            )}

            {t.role === "assistant" && !!t.unknownRules?.length && (
              <p className="mt-1.5 flex items-start gap-1.5 rounded-md border border-red-200 bg-red-50 p-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                <ShieldAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                <span>
                  Cited {t.unknownRules.join(", ")}, which {t.unknownRules.length === 1 ? "does" : "do"} not exist in the{" "}
                  {lineLabel} guidelines. Treat {t.unknownRules.length === 1 ? "that citation" : "those citations"} as
                  unreliable and verify before acting.
                </span>
              </p>
            )}
          </div>
        ))}

        {sending && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" aria-hidden />
            Checking the appetite guidelines…
          </div>
        )}
        {error && (
          <p className="rounded-md border border-red-200 bg-red-50 p-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
            {error}
          </p>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex gap-2 border-t p-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask about ${lineLabel} appetite…`}
          className="flex-1 rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <Button type="submit" disabled={sending || !input.trim()} aria-label="Send">
          <Send className="size-4" aria-hidden />
        </Button>
      </form>
    </>
  );

  if (variant === "inline") {
    return (
      <section className="flex flex-col rounded-xl border bg-card">
        <header className="border-b p-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <BookOpen className="size-4" aria-hidden />
            Appetite Copilot — {lineLabel}
          </h2>
        </header>
        {body}
      </section>
    );
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/30"
            aria-hidden
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.25 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l bg-card shadow-xl"
            role="dialog"
            aria-label="Appetite copilot"
          >
            <header className="flex items-center justify-between border-b p-4">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold">
                  <BookOpen className="size-4" aria-hidden />
                  Appetite Copilot
                </h2>
                <p className="text-xs text-muted-foreground">{lineLabel} guidelines</p>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close appetite copilot">
                <X className="size-4" aria-hidden />
              </Button>
            </header>
            {body}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
