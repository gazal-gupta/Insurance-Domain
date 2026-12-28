"use client";

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export function PricingBuildup({
  baseRate,
  keyLoadings,
  min,
  expected,
  max,
}: {
  baseRate: number;
  keyLoadings: { label: string; multiplier: number; driven_by: string[] }[];
  min: number;
  expected: number;
  max: number;
}) {
  const span = max - min || 1;

  return (
    <div className="space-y-3">
      <p className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">
        Indicative only — not a bound quote (PR-3).
      </p>

      <div className="flex items-baseline gap-2">
        <span className="text-xs text-muted-foreground">Base rate</span>
        <span className="font-mono text-sm font-semibold">{usd(baseRate)}</span>
      </div>

      <ul className="space-y-1">
        {keyLoadings.map((l) => (
          <li key={l.label} className="text-xs">
            <span className="font-semibold">{l.multiplier.toFixed(2)}x</span>{" "}
            <span className="text-muted-foreground">
              {l.label.replace(/ multiplier.*$/, "")}
              {l.driven_by.length > 0 && <span className="font-mono"> [{l.driven_by.join(", ")}]</span>}
            </span>
          </li>
        ))}
      </ul>

      <div>
        <div className="mb-1 flex justify-between text-xs text-muted-foreground">
          <span>{usd(min)}</span>
          <span className="font-semibold text-foreground">{usd(expected)} expected</span>
          <span>{usd(max)}</span>
        </div>
        <div className="relative h-3 rounded-full bg-muted">
          <div className="absolute inset-y-0 rounded-full bg-[#0891B2]/30" style={{ left: 0, right: 0 }} />
          <div
            className="absolute top-1/2 size-2.5 -translate-y-1/2 rounded-full bg-[#0891B2] ring-2 ring-background"
            style={{ left: `${((expected - min) / span) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
