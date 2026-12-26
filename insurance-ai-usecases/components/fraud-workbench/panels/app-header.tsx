"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

// UC3 accent per 00_MASTER_BUILD_SYSTEM.md §3: navy/teal shared base with
// an amber/red #B91C1C use-case accent (investigative feel).
export function AppHeader({
  active,
  right,
}: {
  active: "workbench" | "triage" | "backtest" | "feed";
  right?: React.ReactNode;
}) {
  const tabs: { key: typeof active; label: string; href: string }[] = [
    { key: "workbench", label: "Workbench", href: "/fraud" },
    { key: "triage", label: "Triage", href: "/fraud/triage" },
    { key: "backtest", label: "Backtest", href: "/fraud/backtest" },
    { key: "feed", label: "Live Feed", href: "/fraud/feed" },
  ];

  return (
    <div className="sticky top-0 z-30 border-b bg-[#0D2B54] text-slate-100 shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#B91C1C]">
            <ShieldAlert className="size-4.5 text-white" aria-hidden />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight">Fraud Detection Copilot</p>
            <p className="text-[11px] text-slate-300">ITC Infotech Insurance Practice · UC3</p>
          </div>
        </div>
        <nav className="flex items-center gap-1">
          {tabs.map((t) => (
            <Link
              key={t.key}
              href={t.href}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                active === t.key
                  ? "bg-white/10 text-white"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              )}
            >
              {t.label}
            </Link>
          ))}
          {right}
        </nav>
      </div>
    </div>
  );
}
