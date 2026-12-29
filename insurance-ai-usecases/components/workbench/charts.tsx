"use client";

/**
 * The workbench's chart kit: horizontal bars, a donut with its own value
 * table, columns over time, and a diverging bar for change.
 *
 * Small and SVG-only on purpose. Every chart here is a view of figures the
 * pipeline already fixed, so it needs labels and a hover, not a library.
 * Colours come from the --wb-series-* tokens in fixed order and follow the
 * entity, never its rank; every mark carries its value as text, because three
 * of the series colours are below 3:1 on white and identity must never rest on
 * colour alone.
 */

import { cn } from "@/lib/utils";

export const SERIES = ["var(--wb-series-1)", "var(--wb-series-2)", "var(--wb-series-3)", "var(--wb-series-4)", "var(--wb-series-5)", "var(--wb-series-6)"];
const MAX_SLICES = 6;

export const fmtMoney = (n: number) =>
  Math.abs(n) >= 1_000_000 ? `£${(n / 1_000_000).toFixed(1)}m` : Math.abs(n) >= 1_000 ? `£${Math.round(n / 1_000)}k` : `£${Math.round(n)}`;

export function ChartCard({ title, source, children, className }: { title: string; source: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border border-wb-line bg-wb-surface p-4", className)}>
      <h4 className="text-[13px] font-semibold">{title}</h4>
      <div className="mt-3">{children}</div>
      <p className="mt-3 border-t border-wb-line pt-2 text-[11px] text-wb-ink-muted">Source: {source}</p>
    </section>
  );
}

export function EmptyChart({ reason }: { reason: string }) {
  return <p className="py-6 text-center text-[12px] text-wb-ink-muted">{reason}</p>;
}

/** Horizontal bars, largest first, each labelled with its value. One series, so no legend. */
export function HBarChart({ items, format = fmtMoney, max = 10 }: { items: { label: string; value: number; note?: string }[]; format?: (n: number) => string; max?: number }) {
  if (items.length === 0) return <EmptyChart reason="Nothing to show." />;
  const sorted = [...items].sort((a, b) => b.value - a.value);
  const shown = sorted.slice(0, max);
  const rest = sorted.slice(max);
  const top = Math.max(...shown.map((i) => i.value), 1);
  return (
    <div className="space-y-1.5">
      {shown.map((i) => (
        <div key={i.label} className="group grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] items-center gap-2 text-[12px]" title={`${i.label}: ${format(i.value)}${i.note ? ` — ${i.note}` : ""}`}>
          <span className="truncate text-wb-ink-muted">{i.label}</span>
          <span className="flex items-center gap-2">
            <span className="h-3 rounded-r-[4px] transition-opacity group-hover:opacity-80" style={{ width: `${Math.max(2, (i.value / top) * 100)}%`, background: SERIES[0] }} />
            <span className="whitespace-nowrap tabular-nums text-wb-ink">{format(i.value)}</span>
          </span>
        </div>
      ))}
      {rest.length > 0 && (
        <p className="pt-1 text-[11px] text-wb-ink-muted">
          {rest.length} more, together {format(rest.reduce((t, r) => t + r.value, 0))}, none above {format(rest[0].value)}.
        </p>
      )}
    </div>
  );
}

/**
 * A donut with its legend as a value table: label, amount and share, so the
 * figure is read from text and the ring only shows proportion. More than six
 * slices fold into "Other" rather than inventing a seventh colour.
 */
export function Donut({ slices, format = fmtMoney, center }: { slices: { label: string; value: number }[]; format?: (n: number) => string; center?: string }) {
  const positive = slices.filter((s) => s.value > 0).sort((a, b) => b.value - a.value);
  if (positive.length === 0) return <EmptyChart reason="Nothing to show." />;
  const folded =
    positive.length > MAX_SLICES
      ? [...positive.slice(0, MAX_SLICES - 1), { label: "Other", value: positive.slice(MAX_SLICES - 1).reduce((t, s) => t + s.value, 0) }]
      : positive;
  const total = folded.reduce((t, s) => t + s.value, 0);
  const R = 42;
  const C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <div className="flex flex-wrap items-center gap-4">
      <svg viewBox="0 0 100 100" className="size-28 shrink-0 -rotate-90" role="img" aria-label={folded.map((s) => `${s.label} ${Math.round((s.value / total) * 100)}%`).join(", ")}>
        {folded.map((s, i) => {
          const len = (s.value / total) * C;
          const gap = folded.length > 1 ? 1.2 : 0;
          const el = (
            <circle key={s.label} cx="50" cy="50" r={R} fill="none" strokeWidth="14" stroke={SERIES[i % SERIES.length]} strokeDasharray={`${Math.max(0, len - gap)} ${C}`} strokeDashoffset={-offset}>
              <title>{`${s.label}: ${format(s.value)} (${Math.round((s.value / total) * 100)}%)`}</title>
            </circle>
          );
          offset += len;
          return el;
        })}
        {center && (
          <text x="50" y="54" textAnchor="middle" className="rotate-90 fill-wb-ink text-[11px] font-semibold" transform="rotate(90 50 50)">
            {center}
          </text>
        )}
      </svg>
      <table className="min-w-0 flex-1 text-[12px]">
        <tbody>
          {folded.map((s, i) => (
            <tr key={s.label}>
              <td className="py-0.5 pr-2">
                <span className="mr-1.5 inline-block size-2.5 rounded-sm align-middle" style={{ background: SERIES[i % SERIES.length] }} aria-hidden />
                {s.label}
              </td>
              <td className="py-0.5 pr-2 text-right tabular-nums">{format(s.value)}</td>
              <td className="py-0.5 text-right tabular-nums text-wb-ink-muted">{Math.round((s.value / total) * 100)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Columns over time with the count printed on each. */
export function Columns({ points, format = fmtMoney }: { points: { label: string; value: number; note?: string }[]; format?: (n: number) => string }) {
  if (points.length === 0) return <EmptyChart reason="Nothing to show." />;
  const top = Math.max(...points.map((p) => p.value), 1);
  return (
    <div className="flex h-40 items-end gap-2 border-b border-wb-line">
      {points.map((p) => (
        <div key={p.label} className="group flex min-w-0 flex-1 flex-col items-center justify-end gap-1" title={`${p.label}: ${format(p.value)}${p.note ? ` — ${p.note}` : ""}`}>
          <span className="whitespace-nowrap text-[11px] tabular-nums">{format(p.value)}</span>
          <span className="w-full max-w-[44px] rounded-t-[4px] group-hover:opacity-80" style={{ height: `${Math.max(2, (p.value / top) * 110)}px`, background: SERIES[0] }} />
          <span className="pb-1 text-[11px] text-wb-ink-muted">{p.label}</span>
          {p.note && <span className="-mt-1 pb-1 text-[10px] text-wb-ink-muted">{p.note}</span>}
        </div>
      ))}
    </div>
  );
}

/**
 * Change from a zero line: increases right, decreases left. Two encodings at
 * once — side of the axis and colour — and the signed value in text, so the
 * direction never rests on colour.
 */
export function DivergingBars({ items, format = fmtMoney }: { items: { label: string; value: number; note?: string }[]; format?: (n: number) => string }) {
  if (items.length === 0) return <EmptyChart reason="Nothing to show." />;
  const top = Math.max(...items.map((i) => Math.abs(i.value)), 1);
  return (
    <div className="space-y-1.5">
      {items.map((i) => {
        const w = `${Math.max(1.5, (Math.abs(i.value) / top) * 50)}%`;
        const up = i.value >= 0;
        return (
          <div key={i.label} className="grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)_minmax(0,6rem)] items-center gap-2 text-[12px]" title={`${i.label}: ${up ? "+" : "−"}${format(Math.abs(i.value))}${i.note ? ` — ${i.note}` : ""}`}>
            <span className="truncate text-wb-ink-muted">{i.label}</span>
            <span className="relative h-3">
              <span className="absolute inset-y-[-3px] left-1/2 w-px bg-wb-line" aria-hidden />
              <span
                className={cn("absolute top-0 h-3", up ? "left-1/2 rounded-r-[4px]" : "right-1/2 rounded-l-[4px]")}
                style={{ width: w, background: up ? SERIES[0] : SERIES[1] }}
              />
            </span>
            <span className="whitespace-nowrap text-right tabular-nums">
              {up ? "+" : "−"}
              {format(Math.abs(i.value))}
              {i.note && <span className="block text-[10px] text-wb-ink-muted">{i.note}</span>}
            </span>
          </div>
        );
      })}
      <p className="pt-1 text-[11px] text-wb-ink-muted">
        <span className="mr-1 inline-block size-2.5 rounded-sm align-middle" style={{ background: SERIES[0] }} aria-hidden />Increase
        <span className="ml-3 mr-1 inline-block size-2.5 rounded-sm align-middle" style={{ background: SERIES[1] }} aria-hidden />Decrease
      </p>
    </div>
  );
}

/**
 * How a score was built: each part's weighted contribution as a segment, its
 * value printed, with the band thresholds marked on the same scale.
 */
export function ContributionBar({ parts, total, thresholds }: { parts: { label: string; value: number; detail: string }[]; total: number; thresholds: { at: number; label: string }[] }) {
  return (
    <div>
      <div className="relative h-7 w-full rounded-[4px] bg-wb-canvas">
        <div className="absolute inset-0 flex gap-[2px] overflow-hidden rounded-[4px]">
          {parts.map((p, i) => (
            <span key={p.label} className="h-full" style={{ width: `${Math.max(0, p.value)}%`, background: SERIES[i % SERIES.length] }} title={`${p.label}: ${p.value.toFixed(1)} points — ${p.detail}`} />
          ))}
        </div>
        {thresholds.map((t) => (
          <span key={t.at} className="absolute -top-1 bottom-[-4px] w-0.5 bg-wb-ink" style={{ left: `${t.at}%` }} title={t.label} aria-hidden />
        ))}
      </div>
      <div className="relative mt-1 h-4 text-[10px] text-wb-ink-muted">
        <span className="absolute left-0">0</span>
        {thresholds.map((t) => (
          <span key={t.at} className="absolute -translate-x-1/2" style={{ left: `${t.at}%` }}>{t.label}</span>
        ))}
        <span className="absolute right-0">100</span>
      </div>
      <p className="mt-1 text-[12px]">
        Total <span className="font-semibold tabular-nums">{total}</span> of 100
      </p>
    </div>
  );
}
