"use client";

import { StatusPill, type StatusTone } from "@/components/workbench/primitives";
import type { QuoteSheet } from "@/lib/underwriting-workbench/stq/types";

/**
 * The quote, laid out the way the market reads one.
 *
 * The workbench's own quote view was a system record: a status, a premium
 * range, a list of subjectivities. A broker receives something different, and
 * the difference is the terms the risk is placed on — sums insured by heading,
 * the basis they are stated on, the indemnity period, the excess, the rate it
 * works out at, and IPT shown apart from the net premium because they are two
 * different amounts of money.
 *
 * Three rules this screen keeps:
 *
 * - **A term nobody stated reads "not stated", never a market default.** "24
 *   months" printed against a submission that never mentioned an indemnity
 *   period is a term the broker never asked for.
 * - **A referred or declined sheet still shows its terms.** What would have
 *   been quoted is precisely what an underwriter is deciding about, and hiding
 *   it makes the decision harder rather than safer.
 * - **Nothing here says "quote" without saying what it is not.** The status,
 *   the blockers and the disclaimer travel with the numbers.
 */

function money(n: number | null | undefined): string {
  return n == null ? "Not stated" : `£${Math.round(n).toLocaleString("en-GB")}`;
}

const STATUS_TONE: Record<QuoteSheet["status"], StatusTone> = {
  QUOTE_READY: "good",
  REFERRED: "warn",
  DECLINED: "alert",
};

const STATUS_LABEL: Record<QuoteSheet["status"], string> = {
  QUOTE_READY: "Terms ready to issue",
  REFERRED: "Referred — not issuable yet",
  DECLINED: "Declined",
};

function Row({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-wb-line py-1.5 last:border-0">
      <span className="text-xs text-wb-ink-muted">{label}</span>
      <span className="text-right text-xs font-semibold tabular-nums">
        {value}
        {hint && <span className="ml-1.5 font-normal text-wb-ink-muted">{hint}</span>}
      </span>
    </div>
  );
}

export function QuoteSheetPanel({ sheet }: { sheet: QuoteSheet }) {
  const s = sheet.sumsInsured;
  const p = sheet.premium;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">{sheet.insured ?? "Insured not established"}</p>
          <p className="text-[11px] text-wb-ink-muted">
            {sheet.lineLabel} · {sheet.submissionRef}
            {sheet.inception && ` · inception ${sheet.inception}`}
          </p>
        </div>
        <StatusPill tone={STATUS_TONE[sheet.status]}>{STATUS_LABEL[sheet.status]}</StatusPill>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-wb-ink-muted">Sums insured</p>
          <Row label="Buildings" value={money(s.buildings)} />
          <Row label="Plant, machinery and stock" value={money(s.plantAndMachinery)} />
          <Row label="Business interruption" value={money(s.businessInterruption)} />
          <Row label="Total sum insured" value={money(s.total)} />
          <Row label="Basis of settlement" value={s.basis ?? "Not stated"} />
          <Row
            label="BI indemnity period"
            value={s.indemnityPeriodMonths ? `${s.indemnityPeriodMonths} months` : "Not stated"}
          />
          <Row label="Excess" value={sheet.excess ?? "Not stated"} />
        </div>

        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-wb-ink-muted">Premium</p>
          {p ? (
            <>
              <Row label="Net premium" value={money(p.expected.net)} hint={`(${money(p.min.net)} – ${money(p.max.net)})`} />
              <Row label={`Insurance Premium Tax at ${sheet.iptRatePct}%`} value={money(p.expected.ipt)} />
              <Row label="Gross payable" value={money(p.expected.gross)} />
              <Row
                label="Rate"
                value={sheet.ratePerMille != null ? `${sheet.ratePerMille.toFixed(2)}‰` : "Not calculable"}
                hint={sheet.ratePerMille != null ? "per £1,000 sum insured" : undefined}
              />
              <Row label="Written line" value={`${sheet.share.writtenLinePct}%`} />
              {sheet.validUntil && (
                <Row label="Terms valid until" value={new Date(sheet.validUntil).toLocaleDateString("en-GB")} />
              )}
            </>
          ) : (
            // A price that was never reached is stated as absent. A blank
            // premium block, or a zero, reads as cheap.
            <p className="rounded-lg border border-dashed border-wb-line p-3 text-xs leading-relaxed text-wb-ink-muted">
              No premium was reached for this submission, so there is nothing to tax, rate or issue. The terms above are
              what it would be quoted on.
            </p>
          )}
        </div>
      </div>

      {sheet.subjectivities.length > 0 && (
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-wb-ink-muted">
            Subject to ({sheet.subjectivities.length})
          </p>
          <ul className="space-y-1">
            {sheet.subjectivities.map((x, i) => (
              <li key={i} className="flex gap-2 text-xs leading-relaxed">
                <span className="text-wb-ink-muted">·</span>
                <span>{x}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-wb-ink-muted">Conditions</p>
        <ul className="space-y-1.5">
          {sheet.conditions.map((c) => (
            <li key={c.code} className="text-xs leading-relaxed">
              {/* The clause reference never stands alone. A bare LMA number is
                  the same failure as a bare rule code — and worse here, because
                  printing one implies a wording has been selected. */}
              <span className="font-mono text-[10px] font-semibold">{c.code}</span>{" "}
              <span className="font-semibold">{c.label}</span>
              <span className="block text-wb-ink-muted">{c.note}</span>
            </li>
          ))}
        </ul>
      </div>

      {sheet.blockers.length > 0 && (
        <div className="rounded-lg border border-wb-alert bg-wb-alert-surface p-3">
          <p className="mb-1 text-xs font-semibold text-wb-alert">
            {sheet.blockers.length} thing(s) stopping these terms being issued
          </p>
          <ul className="space-y-0.5">
            {sheet.blockers.map((b, i) => (
              <li key={i} className="text-[11px] leading-relaxed text-wb-alert">
                {b}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-1.5 border-t border-wb-line pt-2 text-[10px] leading-relaxed text-wb-ink-muted">
        <p>{sheet.share.basis}</p>
        <p>{sheet.iptBasis}</p>
        <p>The clause references above are market-standard examples for a proof of concept. No wording is selected or attached by this workbench.</p>
        <p className="font-semibold">{sheet.disclaimer}</p>
      </div>
    </div>
  );
}
