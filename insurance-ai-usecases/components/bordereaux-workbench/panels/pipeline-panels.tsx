"use client";

import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Circle,
  Cpu,
  Eye,
  Loader2,
  ShieldCheck,
  SkipForward,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Live pipeline panels.
//
// The explainability rule carried over from UC1/UC4: a reader must be able to
// tell, for every step, whether a model was involved and why. UC5 has six
// agents that are deliberately code, so "no model call" is not an absence to be
// glossed over — it is the design, and each one states its reason on screen.

export type StepStatus = "pending" | "running" | "done" | "skipped" | "error";

export interface StepState {
  agent: string;
  label: string;
  order: number;
  status: StepStatus;
  detail: string;
  ms?: number;
  kind: "llm" | "deterministic" | "hybrid";
  whyNotAModel?: string;
}

export function StepTracker({ steps, running }: { steps: StepState[]; running: boolean }) {
  const done = steps.filter((s) => s.status === "done" || s.status === "skipped").length;
  const hasError = steps.some((s) => s.status === "error");

  return (
    <div className="rounded-xl border bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-900">
          {hasError ? "Pipeline stopped" : running ? "Running the pipeline…" : done > 0 ? "Pipeline complete" : "Ready"}
        </p>
        <p className="text-xs text-slate-500">
          {done} of {steps.length} steps
        </p>
      </div>
      <ol className="space-y-2.5">
        {steps.map((step) => (
          <motion.li
            key={step.agent}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-2.5"
          >
            <span className="mt-0.5 shrink-0">
              {step.status === "done" && <CheckCircle2 className="size-4 text-emerald-600" aria-hidden />}
              {step.status === "skipped" && <SkipForward className="size-4 text-slate-400" aria-hidden />}
              {step.status === "running" && <Loader2 className="size-4 animate-spin text-[#7C3AED]" aria-hidden />}
              {step.status === "pending" && <Circle className="size-4 text-slate-300" aria-hidden />}
              {step.status === "error" && <XCircle className="size-4 text-red-600" aria-hidden />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "text-sm",
                    step.status === "pending" && "text-slate-400",
                    step.status === "running" && "font-medium text-slate-900",
                    (step.status === "done" || step.status === "skipped") && "text-slate-900"
                  )}
                >
                  {step.order}. {step.label}
                </span>
                <KindBadge kind={step.kind} />
                {step.ms != null && step.ms > 0 && (
                  <span className="text-[11px] text-slate-400">{step.ms}ms</span>
                )}
              </span>
              {step.detail && <span className="mt-0.5 block text-xs text-slate-600">{step.detail}</span>}
            </span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

export function KindBadge({ kind }: { kind: "llm" | "deterministic" | "hybrid" }) {
  if (kind === "deterministic") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700">
        <Cpu className="size-3" aria-hidden />
        code
      </span>
    );
  }
  if (kind === "hybrid") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-900">
        code + model
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-medium text-violet-900">
      model
    </span>
  );
}

/**
 * One card per agent. A deterministic agent shows WHY it is code rather than an
 * "Explain" affordance it has nothing to put behind.
 */
export function AgentCard({
  title,
  order,
  kind,
  whyNotAModel,
  detail,
  children,
}: {
  title: string;
  order: number;
  kind: "llm" | "deterministic" | "hybrid";
  whyNotAModel?: string;
  detail?: string;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <section className="rounded-xl border bg-white p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900">
          {order}. {title}
        </h3>
        <KindBadge kind={kind} />
      </div>
      {detail && <p className="text-sm text-slate-700">{detail}</p>}
      {children && <div className="mt-2 space-y-2 text-sm">{children}</div>}

      {kind === "deterministic" && whyNotAModel ? (
        <>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
            aria-expanded={open}
          >
            <ShieldCheck className="size-3.5" aria-hidden />
            Why this is code, not a model
            <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} aria-hidden />
          </button>
          {open && (
            <p className="mt-2 rounded-md bg-slate-50 p-2.5 text-xs leading-relaxed text-slate-700">
              {whyNotAModel}
            </p>
          )}
        </>
      ) : null}
    </section>
  );
}

const DECISION_STYLES: Record<string, { bg: string; text: string; icon: ReactNode }> = {
  "Accepted clean": {
    bg: "bg-emerald-50 border-emerald-200",
    text: "text-emerald-900",
    icon: <CheckCircle2 className="size-5 text-emerald-600" aria-hidden />,
  },
  "Accepted with queries": {
    bg: "bg-amber-50 border-amber-200",
    text: "text-amber-900",
    icon: <AlertTriangle className="size-5 text-amber-600" aria-hidden />,
  },
  "Accepted with exceptions — escalate": {
    bg: "bg-orange-50 border-orange-200",
    text: "text-orange-900",
    icon: <AlertTriangle className="size-5 text-orange-600" aria-hidden />,
  },
  "Rejected — returned to coverholder": {
    bg: "bg-red-50 border-red-200",
    text: "text-red-900",
    icon: <XCircle className="size-5 text-red-600" aria-hidden />,
  },
  "Rejected — cannot process": {
    bg: "bg-red-50 border-red-200",
    text: "text-red-900",
    icon: <XCircle className="size-5 text-red-600" aria-hidden />,
  },
};

export function DecisionBanner({ decision, reasons }: { decision: string; reasons: string[] }) {
  const style = DECISION_STYLES[decision] ?? {
    bg: "bg-slate-50 border-slate-200",
    text: "text-slate-900",
    icon: <Circle className="size-5 text-slate-500" aria-hidden />,
  };
  return (
    <div className={cn("rounded-xl border p-4", style.bg)}>
      <div className="flex items-start gap-3">
        <span className="mt-0.5 shrink-0">{style.icon}</span>
        <div className="min-w-0">
          <p className={cn("text-sm font-semibold", style.text)}>{decision}</p>
          <ul className="mt-1 space-y-0.5">
            {reasons.map((r) => (
              <li key={r} className="text-xs text-slate-700">
                {r}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] text-slate-500">
            Decided in code from the findings below, not by a model. The same file always reaches the
            same decision.
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * What the review could NOT check.
 *
 * Given the same weight as the findings on purpose. A clean-looking report that
 * quietly skipped half the binder is the most dangerous output this system can
 * produce, so the gaps are not a footnote.
 */
export function NotAssessedPanel({ items }: { items: string[] }) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
        <p className="text-sm font-semibold text-emerald-900">Everything the binder states was assessable</p>
        <p className="mt-1 text-xs text-emerald-800">
          No term was skipped for want of a column, and no check was unable to run.
        </p>
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
      <div className="flex items-center gap-2">
        <Eye className="size-4 text-amber-700" aria-hidden />
        <p className="text-sm font-semibold text-amber-900">
          Not assessed — {items.length} thing{items.length === 1 ? "" : "s"} this review could not check
        </p>
      </div>
      <ul className="mt-2 space-y-1.5">
        {items.map((n) => (
          <li key={n} className="text-xs leading-relaxed text-amber-900">
            • {n}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[11px] text-amber-800">
        These are not findings. They are the parts of the binder or the file the engine had no way to
        test — read the findings above as complete only in respect of everything not listed here.
      </p>
    </div>
  );
}
