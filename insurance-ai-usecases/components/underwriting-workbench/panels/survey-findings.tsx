"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AlertOctagon, AlertTriangle, Info, Quote, ChevronRight, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Citation {
  page: number;
  section: string | null;
  quote: string;
}

export interface SurveyFinding {
  category: string;
  finding: string;
  severity: "info" | "attention" | "deficiency";
  citation: Citation | null;
  verified: boolean;
  /** Whether the quote actually states the finding. Older analyses lack this. */
  support?: "supported" | "weak" | "unsupported";
  supportNotes?: string[];
}

const SEVERITY: Record<
  SurveyFinding["severity"],
  { label: string; classes: string; Icon: typeof Info }
> = {
  deficiency: {
    label: "Deficiency",
    classes: "text-red-700 bg-red-50 border-red-200 dark:text-red-300 dark:bg-red-950 dark:border-red-900",
    Icon: AlertOctagon,
  },
  attention: {
    label: "Attention",
    classes: "text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950 dark:border-amber-900",
    Icon: AlertTriangle,
  },
  info: {
    label: "Info",
    classes: "text-slate-600 bg-slate-50 border-slate-200 dark:text-slate-300 dark:bg-slate-900 dark:border-slate-700",
    Icon: Info,
  },
};

function FindingRow({ finding }: { finding: SurveyFinding }) {
  const [open, setOpen] = useState(false);
  const sev = SEVERITY[finding.severity];
  const { Icon } = sev;
  const weak = finding.support === "weak";

  return (
    <li
      className={cn(
        "rounded-md border-l-2 bg-muted p-2.5",
        weak ? "border-amber-500" : "border-[#B45309]"
      )}
    >
      <div className="flex flex-wrap items-start gap-2">
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
            sev.classes
          )}
        >
          <Icon className="size-3" aria-hidden />
          {sev.label}
        </span>
        <p className="min-w-0 flex-1 text-sm">{finding.finding}</p>
      </div>

      {finding.citation && (
        <div className="mt-1.5">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
          >
            <ChevronRight className={cn("size-3 transition-transform", open && "rotate-90")} aria-hidden />
            <span className="font-mono">
              page {finding.citation.page}
              {finding.citation.section ? ` · ${finding.citation.section}` : ""}
            </span>
            {weak ? (
              <>
                <AlertTriangle className="size-3 text-amber-500" aria-hidden />
                <span>quote verified · support partial</span>
              </>
            ) : (
              <>
                <ShieldCheck className="size-3 text-emerald-500" aria-hidden />
                <span>evidence verified</span>
              </>
            )}
          </button>
          {open && (
            <p className="mt-1 flex items-start gap-1.5 rounded-md border bg-background p-2 text-xs italic leading-relaxed text-muted-foreground">
              <Quote className="mt-0.5 size-3 shrink-0" aria-hidden />
              &ldquo;{finding.citation.quote}&rdquo;
            </p>
          )}
        </div>
      )}

      {/* The quote is genuine but does not fully state the claim. Shown rather
          than hidden, with the specific reason, so the underwriter can judge it
          instead of taking the finding at face value. */}
      {weak && finding.supportNotes && finding.supportNotes.length > 0 && (
        <ul className="mt-1.5 space-y-0.5 rounded-md border border-amber-200 bg-amber-50 p-2 text-[11px] text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">
          {finding.supportNotes.map((n, i) => (
            <li key={i} className="flex items-start gap-1.5">
              <AlertTriangle className="mt-0.5 size-3 shrink-0" aria-hidden />
              <span>{n}</span>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export function SurveyFindings({
  findings,
  categories,
  categoriesWithNoContent,
}: {
  findings: SurveyFinding[];
  categories: { id: string; label: string }[];
  categoriesWithNoContent: string[];
}) {
  return (
    <div className="space-y-4">
      {categories.map((cat) => {
        const rows = findings.filter((f) => f.category === cat.id);
        const empty = categoriesWithNoContent.includes(cat.id);

        return (
          <motion.section
            key={cat.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border bg-card p-4"
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">{cat.label}</h3>
              <span className="text-xs text-muted-foreground">
                {rows.length} finding{rows.length === 1 ? "" : "s"}
              </span>
            </div>

            {rows.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                {empty
                  ? "Nothing in this survey relates to this category."
                  : "No finding could be evidenced from the survey text for this category."}
              </p>
            ) : (
              <ul className="space-y-2">
                {rows.map((f, i) => (
                  <FindingRow key={`${cat.id}-${i}`} finding={f} />
                ))}
              </ul>
            )}
          </motion.section>
        );
      })}
    </div>
  );
}
