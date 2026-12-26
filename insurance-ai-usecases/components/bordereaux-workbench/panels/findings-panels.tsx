"use client";

import { useState } from "react";
import { ChevronDown, FileText, Grid3x3, Scale } from "lucide-react";
import { cn } from "@/lib/utils";

// Findings, and the evidence under each one.
//
// The rule carried from UC4: no bare codes on screen. A rule id expands to what
// the rule checks, and a clause reference expands to the clause's own words —
// taken from the parsed binder, never regenerated. A reader clicking a citation
// is checking our claim, and regenerating the evidence would defeat the check.

export interface FindingRow {
  id: number;
  type: string;
  severity: string;
  scope: string;
  message: string;
  rule_id: string | null;
  sheet: string | null;
  source_row: number | null;
  source_column: string | null;
  raw_value: string | null;
  support: string;
  support_reason: string | null;
  dab_binder_terms: {
    id: number;
    kind: string;
    clause_ref: string | null;
    clause_quote: string | null;
    page: number | null;
    verified: boolean;
  } | null;
  dab_rows: {
    source_row: number;
    risk_reference: string | null;
    claim_reference: string | null;
    insured_name: string | null;
  } | null;
}

const SEVERITY_STYLE: Record<string, string> = {
  critical: "bg-red-100 text-red-900 border-red-200",
  major: "bg-orange-100 text-orange-900 border-orange-200",
  minor: "bg-amber-100 text-amber-900 border-amber-200",
  info: "bg-slate-100 text-slate-700 border-slate-200",
};

const TYPE_LABEL: Record<string, string> = {
  binder_breach: "Binder breach",
  data_quality: "Data quality",
  accumulation: "Accumulation",
  sanctions: "Sanctions",
  tax: "Premium tax",
  reconciliation: "Reconciliation",
  timeliness: "Timeliness",
  mapping: "Mapping",
  outcome: "Outcome",
};

export function FindingsTable({ findings }: { findings: FindingRow[] }) {
  const [severity, setSeverity] = useState<string | null>(null);
  const [type, setType] = useState<string | null>(null);

  const shown = findings.filter(
    (f) => (!severity || f.severity === severity) && (!type || f.type === type)
  );

  const severities = ["critical", "major", "minor", "info"].filter((s) =>
    findings.some((f) => f.severity === s)
  );
  const types = Array.from(new Set(findings.map((f) => f.type)));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <Chip active={severity === null && type === null} onClick={() => { setSeverity(null); setType(null); }}>
          All {findings.length}
        </Chip>
        {severities.map((s) => (
          <Chip key={s} active={severity === s} onClick={() => setSeverity(severity === s ? null : s)}>
            {s} {findings.filter((f) => f.severity === s).length}
          </Chip>
        ))}
        <span className="mx-1 h-4 w-px bg-slate-200" aria-hidden />
        {types.map((t) => (
          <Chip key={t} active={type === t} onClick={() => setType(type === t ? null : t)}>
            {TYPE_LABEL[t] ?? t}
          </Chip>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="rounded-xl border bg-white p-6 text-center text-sm text-slate-500">
          No findings match this filter.
        </p>
      ) : (
        <ul className="space-y-2">
          {shown.map((f) => (
            <FindingItem key={f.id} finding={f} />
          ))}
        </ul>
      )}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-2.5 py-1 text-xs font-medium capitalize transition-colors",
        active ? "border-[#7C3AED] bg-violet-50 text-violet-900" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
      )}
    >
      {children}
    </button>
  );
}

function FindingItem({ finding: f }: { finding: FindingRow }) {
  const [open, setOpen] = useState(false);
  const hasEvidence = Boolean(f.source_row || f.dab_binder_terms);

  return (
    <li className="rounded-xl border bg-white">
      <div className="flex items-start gap-3 p-3">
        <span
          className={cn(
            "mt-0.5 shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase",
            SEVERITY_STYLE[f.severity] ?? SEVERITY_STYLE.info
          )}
        >
          {f.severity}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-slate-900">{f.message}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500">
            <span>{TYPE_LABEL[f.type] ?? f.type}</span>
            <span aria-hidden>·</span>
            <span className="font-mono">{f.rule_id}</span>
            {f.sheet && f.source_row && (
              <>
                <span aria-hidden>·</span>
                <span className="font-mono">
                  {f.sheet}!{f.source_column}
                  {f.source_row}
                </span>
              </>
            )}
            {f.support === "weak" && (
              <>
                <span aria-hidden>·</span>
                <span className="rounded bg-amber-100 px-1.5 py-0.5 font-medium text-amber-900">
                  weak — excluded from the decision
                </span>
              </>
            )}
          </p>
          {f.support === "weak" && f.support_reason && (
            <p className="mt-1.5 rounded-md bg-amber-50 p-2 text-[11px] leading-relaxed text-amber-900">
              {f.support_reason}
            </p>
          )}

          {hasEvidence && (
            <>
              <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
                aria-expanded={open}
              >
                Evidence
                <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} aria-hidden />
              </button>
              {open && (
                <div className="mt-2 space-y-2">
                  {f.source_row && (
                    <div className="rounded-md border border-slate-200 bg-slate-50 p-2.5">
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                        <Grid3x3 className="size-3.5" aria-hidden />
                        The cell this finding cites
                      </p>
                      <p className="mt-1 font-mono text-xs text-slate-900">
                        {f.sheet}!{f.source_column}
                        {f.source_row} = {f.raw_value === "" ? <em className="text-slate-400">(empty)</em> : `"${f.raw_value}"`}
                      </p>
                      {f.dab_rows && (
                        <p className="mt-1 text-[11px] text-slate-600">
                          {[f.dab_rows.risk_reference, f.dab_rows.claim_reference, f.dab_rows.insured_name]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                      <p className="mt-1.5 text-[10px] text-slate-500">
                        The value shown is exactly what the cell displayed, before any parsing. It was
                        re-read from the stored row to confirm this citation.
                      </p>
                    </div>
                  )}

                  {f.dab_binder_terms && (
                    <div className="rounded-md border border-violet-200 bg-violet-50 p-2.5">
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold text-violet-900">
                        <Scale className="size-3.5" aria-hidden />
                        The binder clause it alleges was breached
                      </p>
                      <p className="mt-1 text-[11px] font-medium text-violet-900">
                        Clause {f.dab_binder_terms.clause_ref}
                        {f.dab_binder_terms.page ? `, page ${f.dab_binder_terms.page}` : ""}
                        {f.dab_binder_terms.verified ? " · located in the binder document" : " · NOT VERIFIED"}
                      </p>
                      <blockquote className="mt-1.5 border-l-2 border-violet-300 pl-2 text-xs italic leading-relaxed text-violet-950">
                        {f.dab_binder_terms.clause_quote}
                      </blockquote>
                      <p className="mt-1.5 text-[10px] text-violet-700">
                        Verbatim from the parsed binder, never regenerated. The page comes from where the
                        text was located, not from a model.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </li>
  );
}

export function EmptyFindings() {
  return (
    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
      <FileText className="mx-auto size-6 text-emerald-600" aria-hidden />
      <p className="mt-2 text-sm font-semibold text-emerald-900">No findings</p>
      <p className="mt-1 text-xs text-emerald-800">
        Every row passed validation, every risk was within the binder terms, and nothing was flagged
        for screening or reconciliation. Check the &ldquo;not assessed&rdquo; panel before reading this as a
        clean bill of health.
      </p>
    </div>
  );
}
