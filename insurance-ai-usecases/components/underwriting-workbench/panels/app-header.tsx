"use client";

import Link from "next/link";
import { ShieldHalf } from "lucide-react";
import { cn } from "@/lib/utils";

// UC4 accent per 00_MASTER_BUILD_SYSTEM.md §3: navy/teal shared base with a
// cyan #0891B2 use-case accent (security/tech feel).
/**
 * `audit` has no tab of its own — it's a per-submission detail view reached
 * from a result, so nothing in the nav should light up for it.
 */
export type AppHeaderTab =
  | "decisions"
  | "workbench"
  | "stq"
  | "stq-kpi"
  | "runs"
  | "worklist"
  | "inbox"
  | "intake"
  | "survey"
  | "appetite"
  | "portfolio"
  | "compare"
  | "feedback"
  | "claims-feedback"
  | "architecture"
  | "audit";

// Grouped rather than one flat run of eight: handling a submission, analysing
// a risk, and looking at the book are different jobs, and a divider makes the
// nav scannable instead of a wall of equally-weighted links.
const TAB_GROUPS: { key: AppHeaderTab; label: string; href: string }[][] = [
  [
    { key: "decisions", label: "Decision centre", href: "/underwriting/decisions" },
    { key: "workbench", label: "Workbench", href: "/underwriting" },
    { key: "stq", label: "Submission→Quote", href: "/underwriting/stq" },
    { key: "runs", label: "Ledger", href: "/underwriting/runs" },
    { key: "worklist", label: "Worklist", href: "/underwriting/worklist" },
    { key: "inbox", label: "Inbox", href: "/underwriting/inbox" },
  ],
  [
    { key: "intake", label: "Intake", href: "/underwriting/intake" },
    { key: "survey", label: "Survey", href: "/underwriting/survey" },
    { key: "appetite", label: "Appetite", href: "/underwriting/appetite" },
  ],
  [
    { key: "stq-kpi", label: "Cycle time", href: "/underwriting/stq/kpi" },
    { key: "portfolio", label: "Portfolio", href: "/underwriting/portfolio" },
    { key: "compare", label: "Compare", href: "/underwriting/compare" },
    { key: "feedback", label: "Feedback", href: "/underwriting/feedback" },
    { key: "claims-feedback", label: "From claims", href: "/underwriting/claims-feedback" },
  ],
  [{ key: "architecture", label: "Architecture", href: "/underwriting/architecture" }],
];

export function AppHeader({
  active,
  right,
}: {
  active: AppHeaderTab;
  right?: React.ReactNode;
}) {

  return (
    <div className="sticky top-0 z-30 border-b bg-[#0D2B54] text-slate-100 shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex shrink-0 items-center gap-3">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#0891B2]">
            <ShieldHalf className="size-4.5 text-white" aria-hidden />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight">Underwriting Workbench</p>
            <p className="text-[11px] text-slate-300">ITC Infotech Insurance Practice · UC4</p>
          </div>
        </div>
        {/* The tabs overflow on narrow viewports, so the nav scrolls rather
            than wrapping under the brand and pushing the page down. */}
        <nav className="flex min-w-0 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TAB_GROUPS.map((group, i) => (
            <div key={i} className="flex items-center gap-1">
              {i > 0 && <span className="mx-1 h-4 w-px shrink-0 bg-white/20" aria-hidden />}
              {group.map((t) => (
                <Link
                  key={t.key}
                  href={t.href}
                  aria-current={active === t.key ? "page" : undefined}
                  className={cn(
                    "whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors",
                    active === t.key
                      ? "bg-white/10 text-white"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  )}
                >
                  {t.label}
                </Link>
              ))}
            </div>
          ))}
          {right}
        </nav>
      </div>
    </div>
  );
}
