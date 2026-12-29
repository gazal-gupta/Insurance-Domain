"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  FileSignature,
  Briefcase,
  Layers,
  BarChart3,
  ShieldCheck,
  Search,
  Bell,
  HelpCircle,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CopilotLauncher } from "@/components/workbench/copilot-launcher";

/**
 * The workbench shell: a command rail, a context bar, and a warm canvas.
 *
 * One shell across underwriting, claims, delegated authority, portfolio and
 * controls. The rail is the operating mode; everything inside it is the job.
 * Region and workspace stay visible at all times, because an underwriter
 * working a UK binder and a US account in the same session has to be able to
 * see which one they are in without opening anything.
 *
 * The rail carries counts, and a count is only shown when it was actually
 * measured. A mode that is not built yet says so in the rail rather than
 * displaying a plausible number — a badge reading "7" beside a screen that
 * does not exist is the cheapest possible way to lose a room's trust.
 */

export type WorkbenchMode =
  | "underwriting"
  | "claims"
  | "delegated-authority"
  | "portfolio"
  | "controls";

interface ModeDef {
  key: WorkbenchMode;
  label: string;
  href: string;
  icon: typeof FileSignature;
  /** What this mode is for, in one line, for the title attribute. */
  purpose: string;
}

const MODES: ModeDef[] = [
  {
    key: "underwriting",
    label: "Underwriting",
    href: "/underwriting/decisions",
    icon: FileSignature,
    purpose: "Submission to quote, appetite, referral and bind authority.",
  },
  {
    key: "claims",
    label: "Claims",
    href: "/claims",
    icon: Briefcase,
    purpose: "FNOL triage, coverage decisions and evidence review.",
  },
  {
    key: "delegated-authority",
    label: "Delegated Authority",
    href: "/bordereaux",
    icon: Layers,
    purpose: "Binder oversight, bordereaux quality and authority limits.",
  },
  {
    key: "portfolio",
    label: "Portfolio",
    href: "/underwriting/portfolio",
    icon: BarChart3,
    purpose: "Exposure, loss ratio movement and concentration signals.",
  },
  {
    key: "controls",
    label: "Regulatory & Controls",
    href: "/underwriting/architecture",
    icon: ShieldCheck,
    purpose: "Sanctions screening, model governance and audit readiness.",
  },
];

/**
 * Underwriting is two pipelines sharing one rail item, not one flat list of
 * thirteen screens.
 *
 * "Submission to Quote" (this codebase's original name) and "Submission to
 * Issuance" (the name given to what this codebase calls the assessment
 * pipeline) read different tables end to end — uw_stq_runs/uw_stq_decisions
 * versus uw_submissions/uw_audit_log — and a horizontal bar mixing both
 * under one "Underwriting" click read as thirteen links, most of them
 * irrelevant to whichever one somebody was actually working in. Two named
 * sub-menus, each showing only its own screens, is what a two-pipeline
 * product looks like on a nav rather than one product with extra links.
 *
 * Portfolio and Architecture exist once per workbench, not once shared: each
 * page reads its own data and tells its own build story, per workbench —
 * the STQ ones are new pages backed by a new API, the Issuance ones are the
 * pre-existing pages, unchanged in substance.
 *
 * `UNDERWRITING_SUBNAV` stays a flat array — `verify:shell-consistency`
 * reads it directly — derived here by flattening so the two never drift.
 */
export interface UnderwritingNavItem {
  key: string;
  label: string;
  href: string;
  group: string;
}

export interface UnderwritingWorkbenchDef {
  key: "stq" | "issuance" | "admin";
  label: string;
  /** Where clicking the workbench's own header lands. */
  href: string;
  items: UnderwritingNavItem[];
}

export const UNDERWRITING_WORKBENCHES: UnderwritingWorkbenchDef[] = [
  {
    key: "stq",
    label: "Submission to Quote",
    href: "/underwriting/decisions",
    items: [
      { key: "decisions", label: "Decision centre", href: "/underwriting/decisions", group: "stq" },
      // "Submission to quote" and "Run a submission" were two entries for one
      // action, and the first still wore the pre-workbench chrome.
      // /underwriting/stq now redirects here.
      { key: "new-run", label: "Run a submission", href: "/underwriting/runs/new", group: "stq" },
      { key: "runs", label: "Transaction ledger", href: "/underwriting/runs", group: "stq" },
      { key: "kpi", label: "Cycle time", href: "/underwriting/stq/kpi", group: "stq" },
      { key: "assurance", label: "Assurance", href: "/underwriting/assurance", group: "stq" },
      { key: "stq-portfolio", label: "Portfolio", href: "/underwriting/stq/portfolio", group: "stq" },
      { key: "london-market", label: "London market", href: "/underwriting/london-market", group: "stq" },
      { key: "stq-architecture", label: "Architecture", href: "/underwriting/stq/architecture", group: "stq" },
    ],
  },
  {
    key: "issuance",
    label: "Submission to Issuance",
    href: "/underwriting",
    items: [
      // The risk itself — a different pipeline from Submission-to-Quote,
      // reading different tables end to end.
      { key: "assess", label: "Risk assessment", href: "/underwriting", group: "issuance" },
      { key: "inbox", label: "Inbox", href: "/underwriting/inbox", group: "issuance" },
      { key: "intake", label: "Document intake", href: "/underwriting/intake", group: "issuance" },
      { key: "survey", label: "Survey analyser", href: "/underwriting/survey", group: "issuance" },
      { key: "appetite", label: "Appetite lookup", href: "/underwriting/appetite", group: "issuance" },
      { key: "worklist", label: "Worklist", href: "/underwriting/worklist", group: "issuance" },
      { key: "compare", label: "Comparison", href: "/underwriting/compare", group: "issuance" },
      { key: "feedback", label: "Feedback loop", href: "/underwriting/feedback", group: "issuance" },
      { key: "claims-feedback", label: "Claims feedback", href: "/underwriting/claims-feedback", group: "issuance" },
      { key: "portfolio", label: "Portfolio", href: "/underwriting/portfolio", group: "issuance" },
      { key: "architecture", label: "Architecture", href: "/underwriting/architecture", group: "issuance" },
    ],
  },
  {
    key: "admin",
    label: "Admin Studio",
    href: "/underwriting/admin",
    items: [{ key: "admin", label: "Configuration", href: "/underwriting/admin", group: "admin" }],
  },
];

export const UNDERWRITING_SUBNAV: UnderwritingNavItem[] = UNDERWRITING_WORKBENCHES.flatMap((wb) => wb.items);

/** Which workbench a given screen belongs to, for deciding which sub-menu to expand. */
export function underwritingWorkbenchFor(itemKey: string | undefined): UnderwritingWorkbenchDef["key"] {
  for (const wb of UNDERWRITING_WORKBENCHES) {
    if (wb.items.some((i) => i.key === itemKey)) return wb.key;
  }
  return "stq";
}

export interface WorkbenchShellProps {
  active: WorkbenchMode;
  /** Trail shown in the context bar, e.g. ["Operations", "Decision centre"]. */
  breadcrumb: string[];
  /**
   * Counts keyed by mode. A mode absent from this map shows no badge — the
   * absence of a number is honest, an invented one is not.
   */
  counts?: Partial<Record<WorkbenchMode, number>>;
  /**
   * Second-level nav within the active mode. Optional: a mode with one screen
   * does not need one, and an empty bar is chrome rather than navigation.
   */
  subnav?: { key: string; label: string; href: string; group?: string }[];
  subnavActive?: string;
  workspace: { name: string; scope: string };
  user: { name: string; role: string };
  children: React.ReactNode;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Who built this, on every screen.
 *
 * The logo is served from `public/` rather than hotlinked: a search-engine
 * thumbnail URL is a cache entry, not an address, and one that expires
 * mid-demo takes the branding with it. When no file is there — a fresh clone,
 * before anybody has dropped one in — the wordmark stands in, so a missing
 * asset never shows a broken image in front of an audience.
 *
 * **Several names are tried in turn**, because the failure this fixes was not
 * a missing file: the file was in `public/`, named `itc-infotech.png`, and the
 * app was looking for `itc-infotech-logo.png`. One character of difference
 * between a working demo and a blank rail, with nothing on screen to say
 * which. Asking the browser for each candidate costs one 404 in the network
 * tab and saves the person dropping the file in from having to guess the name
 * this component happened to pick.
 *
 * It sits on a light chip because the rail is dark and a colour logo has no
 * guaranteed contrast against it.
 */
/**
 * Filenames accepted for the brand mark, in order.
 *
 * `.svg` first where offered: the rail is 248px on a retina panel and a
 * bitmap wordmark at that width is the one piece of branding on every screen.
 */
const BRAND_MARK_SOURCES = [
  "/itc-infotech-logo.svg",
  "/itc-infotech-logo.png",
  "/itc-infotech.svg",
  "/itc-infotech.png",
  "/logo.svg",
  "/logo.png",
];

/**
 * Resolved once per browser session, not once per mount.
 *
 * `WorkbenchShell` is rendered by every underwriting page rather than by a
 * shared layout, so a click between any two of its fifteen-plus screens
 * unmounts and remounts `BrandMark` — and without this cache, re-ran the
 * whole probe below from nothing on every one of those clicks. `undefined`
 * means "not probed yet" in this session; `null` means "probed, nothing
 * found"; a string is the working candidate. Module scope rather than a
 * cache tied to one component instance, because the instance is exactly what
 * gets torn down.
 */
let brandMarkResolution: string | null | undefined;
let brandMarkProbe: Promise<string | null> | null = null;

function probeBrandMark(): Promise<string | null> {
  if (brandMarkProbe) return brandMarkProbe;
  brandMarkProbe = (async () => {
    // All six candidates in flight together. The original probed them one at
    // a time and paid for every 404 in the list, in series, before reaching a
    // working name (or giving up) — six round trips end to end. This pays for
    // only the slowest of the six, once, and still prefers the first name in
    // BRAND_MARK_SOURCES that actually loaded.
    const results = await Promise.all(
      BRAND_MARK_SOURCES.map(
        (candidate) =>
          new Promise<boolean>((resolve) => {
            const probe = new Image();
            probe.onload = () => resolve(probe.naturalWidth > 0);
            probe.onerror = () => resolve(false);
            probe.src = candidate;
          })
      )
    );
    const firstOkIndex = results.findIndex(Boolean);
    brandMarkResolution = firstOkIndex === -1 ? null : BRAND_MARK_SOURCES[firstOkIndex];
    return brandMarkResolution;
  })();
  return brandMarkProbe;
}

function BrandMark() {
  // Synchronous on every mount after the first: once `brandMarkResolution` is
  // set, later mounts (every subsequent navigation) skip the network and the
  // loading flicker entirely — the wordmark or the logo is simply there.
  const [src, setSrc] = useState<string | null>(
    brandMarkResolution !== undefined ? brandMarkResolution : null
  );

  useEffect(() => {
    if (brandMarkResolution !== undefined) return;
    let cancelled = false;
    // Shared in-flight promise: if two shell instances mount close together
    // before the first probe settles, both await the same one rather than
    // firing a second round of six requests.
    void probeBrandMark().then((resolved) => {
      if (!cancelled) setSrc(resolved);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-3 mb-1 border-t border-wb-rail-hover pt-3 lg:mx-5">
      {/* The wordmark needs room to sit on one line; in the 68px rail it wraps
          and reads worse than nothing. The logo itself still shows there. */}
      {!src && (
        <p className="hidden text-[13px] font-semibold tracking-tight text-white lg:block">ITC Infotech</p>
      )}
      {/* Still the logo, still on every screen — just a compact chip sized to
          sit beside the rest of the rail rather than a full-width plate that
          ate a third of the header's vertical space. The white backing stays
          because a colour logo has no guaranteed contrast against the dark
          rail. */}
      {src && (
        <span className="mt-1 inline-flex items-center justify-center rounded-md bg-white px-2.5 py-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="ITC Infotech" className="h-7 w-auto max-w-[140px] object-contain" />
        </span>
      )}
    </div>
  );
}

export function WorkbenchShell({
  active,
  breadcrumb,
  counts,
  subnavActive,
  user,
  children,
}: WorkbenchShellProps) {
  // The active screen's entry can sit below the fold in a panel taller than
  // the viewport. Scrolled into view on mount rather than on every render: it
  // is orientation, not an animation.
  const activeItemRef = useRef<HTMLAnchorElement | null>(null);
  useEffect(() => {
    activeItemRef.current?.scrollIntoView({ block: "nearest" });
  }, [subnavActive]);

  const activeWorkbench = underwritingWorkbenchFor(subnavActive);
  // Auto-open on every Underwriting screen (this component remounts per
  // navigation, so "already here" is exactly when a fresh mount should start
  // expanded) — and still collapsible by hand, for glancing at the rest of
  // the rail without leaving the screen you're on.
  const [underwritingOpen, setUnderwritingOpen] = useState(active === "underwriting");

  return (
    <div className="min-h-screen bg-wb-canvas text-wb-ink">
      <div className="flex min-h-screen">
        {/* --- Command rail ------------------------------------------- */}
        {/* The rail was `hidden lg:flex`, so on any window under 1024px the
            primary navigation was not there at all — and a menu that appears
            only when a cursor happens to cross it is a menu nobody can find.
            It is now always present: icon-only when there is no room for
            labels, full width when there is. Never absent.

            Below that same 1024px breakpoint, opening Underwriting's own
            accordion now widens the rail on the spot rather than the whole
            sub-menu disappearing into an icon-only column with no room left
            to show it — a menu that only exists once the window is wide
            enough is a menu that vanished for anyone on a laptop with the
            browser not maximised. */}
        <aside
          className={cn(
            "sticky top-0 flex h-screen shrink-0 flex-col bg-wb-rail transition-[width] lg:w-[248px]",
            underwritingOpen && active === "underwriting" ? "w-[248px]" : "w-[68px]"
          )}
        >
          <div className="flex items-center gap-3 px-4 py-5 lg:px-5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-wb-accent">
              <FileSignature className="size-[18px] text-wb-accent-ink" aria-hidden />
            </span>
            <div className="hidden leading-tight lg:block">
              <p className="text-[15px] font-semibold text-white">Underwriting Workbench</p>
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-wb-rail-muted">
                powered by K-Fabrik
              </p>
            </div>
          </div>

          <BrandMark />

          <div className="hidden px-5 pb-2 pt-4 lg:block">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-wb-rail-muted">
              Command centre
            </p>
          </div>
          <nav className="min-h-0 flex-1 overflow-y-auto px-2 pb-2 lg:px-3">
            <div className="flex flex-col gap-0.5">
            {MODES.map((mode) => {
              const Icon = mode.icon;
              const isActive = mode.key === active;
              const count = counts?.[mode.key];
              const isUnderwriting = mode.key === "underwriting";

              return (
                <div key={mode.key}>
                  <div
                    className={cn(
                      "flex items-center rounded-lg transition-colors",
                      isActive
                        ? "bg-wb-rail-active font-semibold text-white"
                        : "font-medium text-wb-rail-ink hover:bg-wb-rail-hover hover:text-white"
                    )}
                  >
                    <Link
                      href={mode.href}
                      title={mode.purpose}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => {
                        // Navigating in always opens the accordion — arriving
                        // at Underwriting and finding its own sub-menu closed
                        // would read as a dead end, not a mode with more in it.
                        if (isUnderwriting) setUnderwritingOpen(true);
                      }}
                      className="flex min-w-0 flex-1 items-center justify-center gap-3 px-3 py-2.5 text-sm lg:justify-start"
                    >
                      <Icon className="size-[18px] shrink-0" aria-hidden />
                      {/* The label is the accessible name at every width: hidden
                          visually on the compact rail, never removed from the
                          markup, so a screen reader still reads "Underwriting"
                          rather than an unnamed link. */}
                      <span
                        className={cn(
                          "min-w-0 flex-1 truncate",
                          isUnderwriting && active === "underwriting" ? "not-sr-only" : "sr-only lg:not-sr-only"
                        )}
                      >
                        {mode.label}
                      </span>
                      {count != null && (
                        <span className="hidden shrink-0 text-xs font-semibold text-wb-rail-muted lg:inline">{count}</span>
                      )}
                    </Link>
                    {/* A separate control from the label: clicking the name
                        still navigates like every other rail item always has,
                        so expand/collapse never costs a click that used to be
                        a navigation. Screen-reader only text on the compact
                        rail, same as the label above — the chevron alone
                        means nothing to a reader who cannot see it rotate. */}
                    {isUnderwriting && (
                      <button
                        type="button"
                        onClick={() => setUnderwritingOpen((o) => !o)}
                        aria-expanded={underwritingOpen}
                        aria-label={underwritingOpen ? "Collapse Underwriting's screens" : "Expand Underwriting's screens"}
                        className={cn(
                          "shrink-0 rounded-md p-1.5 hover:bg-wb-rail-hover lg:mr-1.5",
                          // Below lg: the rail only has room for this once
                          // Underwriting is actually the active mode, which is
                          // exactly when the aside above widens to fit it.
                          active === "underwriting" ? "block" : "hidden lg:block"
                        )}
                      >
                        <ChevronDown
                          className={cn("size-3.5 transition-transform", underwritingOpen && "rotate-180")}
                          aria-hidden
                        />
                      </button>
                    )}
                  </div>

                  {/* --- Underwriting's own accordion: two workbenches, each
                      showing only its own screens ------------------------ */}
                  {isUnderwriting && underwritingOpen && (
                    <div className={cn("lg:pb-1 lg:pl-2", active === "underwriting" ? "block" : "hidden lg:block")}>
                      {UNDERWRITING_WORKBENCHES.map((wb) => {
                        const isActiveWorkbench = wb.key === activeWorkbench;
                        return (
                          <div key={wb.key} className="mt-1">
                            <Link
                              href={wb.href}
                              aria-current={isActiveWorkbench ? "true" : undefined}
                              className={cn(
                                "block rounded-md py-1.5 pl-7 pr-2 text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors",
                                isActiveWorkbench ? "text-white" : "text-wb-rail-muted hover:text-white"
                              )}
                            >
                              {wb.label}
                            </Link>
                            {isActiveWorkbench && (
                              <div className="flex flex-col gap-0.5">
                                {wb.items.map((item) => (
                                  <Link
                                    key={item.key}
                                    href={item.href}
                                    ref={subnavActive === item.key ? activeItemRef : undefined}
                                    aria-current={subnavActive === item.key ? "page" : undefined}
                                    className={cn(
                                      "truncate rounded-md py-1.5 pl-7 pr-2 text-[13px] transition-colors",
                                      subnavActive === item.key
                                        ? "bg-wb-rail-active font-semibold text-white"
                                        : "font-medium text-wb-rail-ink hover:bg-wb-rail-hover hover:text-white"
                                    )}
                                  >
                                    {item.label}
                                  </Link>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
            </div>
          </nav>

          <div className="mt-auto hidden px-5 pb-5 pt-8 lg:block">
            <p className="text-[10px] leading-relaxed text-wb-rail-muted">
              AI prepares, prioritises and explains. People approve material outcomes.
            </p>
          </div>
        </aside>

        {/* --- Canvas -------------------------------------------------- */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-wb-line bg-wb-canvas px-6 py-3 backdrop-blur">
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
              {breadcrumb.map((crumb, i) => (
                <span key={crumb} className="flex items-center gap-1.5">
                  {i > 0 && <ChevronRight className="size-3.5 text-wb-ink-muted" aria-hidden />}
                  <span
                    className={cn(
                      "truncate",
                      i === breadcrumb.length - 1
                        ? "text-wb-ink-muted"
                        : "font-semibold text-wb-ink"
                    )}
                  >
                    {crumb}
                  </span>
                </span>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-lg border border-wb-line bg-wb-surface px-3 py-1.5 text-sm text-wb-ink-muted md:flex">
                <Search className="size-4" aria-hidden />
                <span>Search workbench</span>
              </div>
              <HelpCircle className="size-[18px] text-wb-ink-muted" aria-hidden />
              <Bell className="size-[18px] text-wb-ink-muted" aria-hidden />
              <div className="flex items-center gap-2.5 pl-1">
                <span className="flex size-8 items-center justify-center rounded-full bg-wb-good-surface text-xs font-semibold text-wb-good">
                  {initials(user.name)}
                </span>
                <div className="hidden leading-tight sm:block">
                  <p className="text-sm font-semibold">{user.name}</p>
                  <p className="text-[11px] text-wb-ink-muted">{user.role}</p>
                </div>
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1 px-6 py-6">{children}</main>
        </div>
      </div>

      {/* On the shell rather than on a page: "where did this get to" is asked
          from wherever somebody happens to be, and a copilot that exists on
          one screen is one nobody remembers. */}
      <CopilotLauncher userName={user.name} />
    </div>
  );
}
