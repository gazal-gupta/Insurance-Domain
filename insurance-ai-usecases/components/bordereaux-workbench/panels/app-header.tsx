"use client";

import Link from "next/link";
import { FileSpreadsheet } from "lucide-react";
import { cn } from "@/lib/utils";

// UC5 accent: violet #7C3AED on the shared navy base, distinct from UC4's cyan.

export type AppHeaderTab = "workbench" | "architecture" | "audit";

const TABS: { key: AppHeaderTab; label: string; href: string }[] = [
  { key: "workbench", label: "Workbench", href: "/bordereaux" },
  { key: "architecture", label: "Architecture", href: "/bordereaux/architecture" },
];

export function AppHeader({ active }: { active: AppHeaderTab }) {
  return (
    <div className="sticky top-0 z-30 border-b bg-[#0D2B54] text-slate-100 shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/bordereaux" className="flex shrink-0 items-center gap-3">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#7C3AED]">
            <FileSpreadsheet className="size-4.5 text-white" aria-hidden />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight">Bordereaux Workbench</span>
            <span className="block text-[11px] text-slate-300">
              ITC Infotech Insurance Practice · UC5 · Delegated Authority
            </span>
          </span>
        </Link>
        <nav className="flex min-w-0 items-center gap-1">
          {TABS.map((t) => (
            <Link
              key={t.key}
              href={t.href}
              aria-current={active === t.key ? "page" : undefined}
              className={cn(
                "whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors",
                active === t.key ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
              )}
            >
              {t.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
