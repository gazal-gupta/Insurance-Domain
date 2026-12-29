import { cn } from "@/lib/utils";

/**
 * The pieces every decision surface is built from.
 *
 * The product concept these follow labels its own figures "illustrative
 * workbench metric". That is fine on a slide and fatal in a product: a metric
 * drawn from authored data reads exactly as authoritative as a measured one,
 * and the repo's rule is that this difference is carried by the component, not
 * by whoever remembers to caveat it. So `MetricTile` cannot be rendered
 * without saying where its number came from, and `StatusPill` has a distinct,
 * deliberately grey treatment for "not established" so it can never be
 * mistaken for "fine".
 */

// ---------------------------------------------------------------------------
// Provenance
// ---------------------------------------------------------------------------

export type Provenance =
  /** Measured from real runs. The only kind that supports a claim. */
  | "observed"
  /** Measured, but from the shipped sample pack. Demonstrates; proves nothing. */
  | "synthetic"
  /** A number somebody chose, e.g. a shipped cycle-time baseline. */
  | "assumption"
  /** Cannot be produced here, and the tile says why rather than showing zero. */
  | "unavailable";

const PROVENANCE_LABEL: Record<Provenance, string> = {
  observed: "Observed",
  synthetic: "Synthetic runs",
  assumption: "Assumption",
  unavailable: "Not available",
};

const PROVENANCE_STYLE: Record<Provenance, string> = {
  observed: "bg-wb-good-surface text-wb-good",
  synthetic: "bg-wb-info-surface text-wb-info",
  assumption: "bg-wb-warn-surface text-wb-warn",
  unavailable: "bg-wb-unknown-surface text-wb-unknown",
};

export function ProvenanceTag({
  kind,
  label,
  className,
}: {
  kind: Provenance;
  /** Shorter wording for a tight row. The tone still carries the meaning. */
  label?: string;
  className?: string;
}) {
  return (
    <span
      title={PROVENANCE_LABEL[kind]}
      className={cn(
        "whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
        PROVENANCE_STYLE[kind],
        className
      )}
    >
      {label ?? PROVENANCE_LABEL[kind]}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Metric tile
// ---------------------------------------------------------------------------

export interface MetricTileProps {
  label: string;
  /** Already formatted. Null renders the unavailable state rather than "0". */
  value: string | null;
  /** One line under the number: what it is measured against. */
  detail: string;
  provenance: Provenance;
  /** Why this number cannot be produced. Required when provenance is unavailable. */
  unavailableReason?: string;
  delta?: { direction: "up" | "down"; text: string; good: boolean };
  /**
   * A plain-English line under the tile, for a figure whose *absence* needs
   * explaining to someone who does not know the system. An empty tile in a
   * board demo reads as a gap unless the screen says why it is empty on
   * purpose.
   */
  footnote?: string;
  /** Smaller padding and figure, for a dense row of business KPIs. */
  compact?: boolean;
}

export function MetricTile({
  label,
  value,
  detail,
  provenance,
  unavailableReason,
  delta,
  footnote,
  compact = false,
}: MetricTileProps) {
  const missing = provenance === "unavailable" || value == null;
  // A tile with no value is unavailable whatever it was told, so the badge can
  // never read "observed" above the words "Not measured". The ledger's machine
  // time tile did exactly that: the provenance was hard-coded at the call site
  // and the value was null, which is the one combination that must not be
  // renderable.
  const shown: Provenance = missing ? "unavailable" : provenance;
  return (
    <div className={cn("relative flex h-full flex-col overflow-hidden rounded-xl border border-wb-line bg-wb-surface", compact ? "p-3" : "p-4")}>
      {/* Wraps rather than truncating: a metric whose label is clipped is a
          metric nobody can name, and these labels are the question the number
          answers. */}
      <div className="flex min-h-[2.1rem] flex-wrap items-start justify-between gap-x-2 gap-y-1">
        <p className="min-w-0 text-[11px] font-semibold uppercase leading-snug tracking-[0.1em] text-wb-ink-muted">
          {label}
        </p>
        <ProvenanceTag kind={shown} />
      </div>

      {missing ? (
        <>
          <p className={cn("font-semibold text-wb-unknown", compact ? "mt-1.5 text-[14px]" : "mt-3 text-lg")}>Not measured</p>
          <p className="mt-1 text-xs leading-relaxed text-wb-ink-muted">
            {unavailableReason ?? detail}
          </p>
        </>
      ) : (
        <>
          <div className={cn("flex items-baseline gap-2", compact ? "mt-1.5" : "mt-2.5")}>
            <span className={cn("font-semibold leading-none tracking-tight", compact ? "text-[20px]" : "text-[30px]")}>{value}</span>
            {delta && (
              <span
                className={cn(
                  "text-xs font-semibold",
                  delta.good ? "text-wb-good" : "text-wb-alert"
                )}
              >
                {delta.direction === "up" ? "↗" : "↘"} {delta.text}
              </span>
            )}
          </div>
          <p className={cn("text-wb-ink-muted", compact ? "mt-1 text-[11px] leading-snug" : "mt-2 text-xs")}>{detail}</p>
        </>
      )}

      {footnote && (
        <p className="mt-auto pt-2.5 text-[11px] leading-relaxed text-wb-ink-muted border-t border-wb-line">
          {footnote}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Status pill
// ---------------------------------------------------------------------------

export type StatusTone = "good" | "warn" | "alert" | "info" | "unknown";

const TONE_STYLE: Record<StatusTone, string> = {
  good: "bg-wb-good-surface text-wb-good",
  warn: "bg-wb-warn-surface text-wb-warn",
  alert: "bg-wb-alert-surface text-wb-alert",
  info: "bg-wb-info-surface text-wb-info",
  unknown: "bg-wb-unknown-surface text-wb-unknown",
};

export function StatusPill({
  tone,
  children,
  title,
}: {
  tone: StatusTone;
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <span
      title={title}
      className={cn(
        "inline-flex shrink-0 items-center rounded-md px-2 py-1 text-[11px] font-semibold",
        TONE_STYLE[tone]
      )}
    >
      {children}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Rationale bar
// ---------------------------------------------------------------------------

/**
 * One driver behind a recommendation, with its weight shown.
 *
 * The bar is the component's *score*, and the weight is printed beside the
 * label, because "this scored 80" and "this counts for 30% of the band" are
 * different facts and an underwriter challenging a referral needs both. These
 * come from the deterministic triage engine, so the bar is reproducible — it
 * is not a model's self-reported confidence.
 */
export function RationaleBar({
  label,
  weightPct,
  scorePct,
  rationale,
}: {
  label: string;
  weightPct: number;
  scorePct: number;
  rationale: string;
}) {
  const clamped = Math.max(0, Math.min(100, scorePct));
  return (
    <div className="py-2">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[13px] font-semibold">
          {label}{" "}
          <span className="font-normal text-wb-ink-muted">· {weightPct}% of band</span>
        </p>
        <span className="shrink-0 text-xs tabular-nums text-wb-ink-muted">{clamped}</span>
      </div>
      <p className="mt-0.5 text-xs leading-relaxed text-wb-ink-muted">{rationale}</p>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-wb-unknown-surface">
        <div
          className="h-full rounded-full bg-wb-good"
          style={{ width: `${clamped}%` }}
          role="presentation"
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Panel
// ---------------------------------------------------------------------------

export function Panel({
  title,
  subtitle,
  right,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-xl border border-wb-line bg-wb-surface", className)}>
      <header className="flex items-start justify-between gap-3 border-b border-wb-line px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-wb-ink-muted">{subtitle}</p>}
        </div>
        {right}
      </header>
      {children}
    </section>
  );
}

/**
 * The human checkpoint. Material decisions pause here.
 *
 * Rendered as a distinct band rather than another pill: this is the moment the
 * product hands control back, and it should not look like one more status
 * among several.
 */
export function HumanCheckpoint({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-2.5 rounded-lg border border-wb-warn bg-wb-warn-surface px-3.5 py-3">
      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border-[1.5px] border-wb-warn text-[10px] font-bold text-wb-warn">
        !
      </span>
      <p className="text-xs leading-relaxed text-wb-warn">
        <span className="font-semibold">Human checkpoint: </span>
        {children}
      </p>
    </div>
  );
}
