"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

// Shared production-style top bar across all UC1 screens — brand mark,
// navy background per the ITC design tokens, and section nav.
export function AppHeader({
  active,
  right,
}: {
  active: "workbench" | "portfolio" | "audit" | "nts" | "nts-portfolio";
  right?: React.ReactNode;
}) {
  const tabs: { key: typeof active; label: string; href: string }[] = [
    { key: "workbench", label: "Workbench", href: "/" },
    { key: "portfolio", label: "Portfolio", href: "/portfolio" },
    { key: "nts", label: "Notification to Settlement", href: "/notification-to-settlement" },
    { key: "nts-portfolio", label: "NTS Portfolio", href: "/notification-to-settlement/portfolio" },
  ];

  return (
    <div className="sticky top-0 z-30 border-b bg-[#0D2B54] text-slate-100 shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#0A7A8C]">
            <ShieldCheck className="size-4.5 text-white" aria-hidden />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight">Claims Triage &amp; FNOL Workbench</p>
            <p className="text-[11px] text-slate-300">ITC Infotech Insurance Practice · UC1</p>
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
