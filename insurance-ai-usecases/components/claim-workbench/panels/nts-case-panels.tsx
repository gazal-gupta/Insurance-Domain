"use client";

import { useState } from "react";
import { Download, FileText, Loader2, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { fmtMoney, Pill } from "@/components/claim-workbench/panels/nts-dossier";
import type { ClaimDossier, EvidenceRef, MarketResult } from "@/lib/claim-workbench/nts/types";
import type { CaseFile } from "@/lib/claim-workbench/nts/workflow";
import type { DossierDiff } from "@/lib/claim-workbench/nts/diff";
import type { WordingAnswer } from "@/lib/claim-workbench/nts/wording";
import type { InstructionPack, PackKind } from "@/lib/claim-workbench/nts/instruction-pack";

// The panels that sit beside the dossier on a case: what a new document
// changed, the market split, the reserve's history, the fraud indicators, the
// policy wording and the instruction packs.

const card = "rounded-xl border border-slate-200 bg-white p-4 shadow-sm";
const h3 = "text-sm font-semibold text-slate-900";
const label = "text-[10px] font-semibold uppercase tracking-wide text-slate-400";
const inputCls = "w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-900 focus:border-[#0A7A8C] focus:outline-none focus:ring-1 focus:ring-[#0A7A8C]";

function Evidence({ items }: { items: EvidenceRef[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="mt-1 space-y-0.5">
      {items.map((e, i) => (
        <li key={i} className="text-[11px] leading-snug text-slate-500">
          <span className="font-medium text-slate-600">{e.document}</span> · {e.locator} — “{e.value}”
        </li>
      ))}
    </ul>
  );
}

function Figure({ name, value, hint }: { name: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-slate-200 px-3 py-2">
      <p className={label}>{name}</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-900">{value}</p>
      {hint && <p className="text-[11px] text-slate-500">{hint}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// What changed
// ---------------------------------------------------------------------------

export function DiffPanel({ diff }: { diff: DossierDiff }) {
  return (
    <div className="rounded-xl border border-[#0A7A8C]/40 bg-[#0A7A8C]/5 p-4">
      <p className={h3}>What changed from version {diff.fromVersion} to version {diff.toVersion}</p>
      <p className="mt-1 text-xs text-slate-700">{diff.summary}</p>
      {diff.changes.length > 0 && (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[520px] text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-left text-[10px] uppercase tracking-wide text-slate-400">
                <th className="py-1 pr-2 font-semibold">Area</th>
                <th className="px-2 font-semibold">Item</th>
                <th className="px-2 font-semibold">Before</th>
                <th className="pl-2 font-semibold">After</th>
              </tr>
            </thead>
            <tbody>
              {diff.changes.map((c, i) => (
                <tr key={i} className="border-b border-slate-100 align-top">
                  <td className="py-1 pr-2 text-slate-500">{c.area}</td>
                  <td className="px-2 font-medium text-slate-800">{c.item}</td>
                  <td className="px-2 text-slate-500 line-through decoration-slate-300">{c.before}</td>
                  <td className="pl-2 font-medium text-slate-900">{c.after}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-2 text-[11px] text-slate-500">Nothing a person decided was undone. Decisions already recorded stand until a person changes them.</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Market and reinsurance
// ---------------------------------------------------------------------------

export function MarketPanel({ dossier, bordereauRow, claimRef }: { dossier: ClaimDossier; bordereauRow: MarketResult["bordereauRow"]; claimRef: string }) {
  const m = dossier.market;
  const cur = dossier.executiveSummary.currency;
  const ri = m.reinsurance;
  return (
    <div className="space-y-4">
      <div className={card}>
        <p className={h3}>Subscription — who carries what</p>
        <p className="mt-0.5 text-xs text-slate-500">{m.umr ? `UMR ${m.umr}. ` : ""}{m.subscription?.note ?? "No subscription is recorded; the policy is treated as written 100% by one insurer."}</p>
        {m.shares.length > 0 && (
          <table className="mt-3 w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-left text-[10px] uppercase tracking-wide text-slate-400">
                <th className="py-1 pr-2 font-semibold">Insurer</th>
                <th className="px-2 font-semibold">Role</th>
                <th className="px-2 text-right font-semibold">Line</th>
                <th className="pl-2 text-right font-semibold">Share of reserve</th>
              </tr>
            </thead>
            <tbody>
              {m.shares.map((s) => (
                <tr key={s.insurer} className="border-b border-slate-100">
                  <td className="py-1.5 pr-2 font-medium text-slate-800">{s.insurer}</td>
                  <td className="px-2 capitalize text-slate-600">{s.role}</td>
                  <td className="px-2 text-right tabular-nums">{s.sharePct}%</td>
                  <td className="pl-2 text-right tabular-nums">{fmtMoney(s.recommendedReserve, cur)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {m.agreementsRequired.length > 0 && (
          <div className="mt-3">
            <p className={label}>Agreements required before a payment binds the market</p>
            <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-slate-700">
              {m.agreementsRequired.map((a) => (
                <li key={a.party}><span className="font-medium">{a.party}.</span> {a.why}</li>
              ))}
            </ul>
            <p className="mt-1 text-[11px] text-slate-500">Recorded at the market gate under Decisions.</p>
          </div>
        )}
      </div>

      {ri && (
        <div className={card}>
          <p className={h3}>Outward reinsurance — {ri.treaty}</p>
          <p className="mt-0.5 text-xs text-slate-500">{ri.reinsurers}</p>
          <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
            <Figure name="Our share of loss" value={fmtMoney(ri.ourShareLoss, cur)} />
            <Figure name="Retention" value={fmtMoney(ri.retention, cur)} />
            <Figure name="Recoverable" value={fmtMoney(ri.recoverable, cur)} hint={ri.exhausted ? "treaty limit exhausted" : `limit ${fmtMoney(ri.limit, cur)}`} />
            <Figure name="Net retained" value={fmtMoney(ri.netRetained, cur)} />
          </div>
          <ol className="mt-3 list-decimal space-y-0.5 pl-5 text-[11px] text-slate-600">
            {ri.workings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ol>
          {ri.notificationDraft && (
            <details className="mt-3">
              <summary className="cursor-pointer text-xs font-medium text-[#0A7A8C]">Draft loss advice to reinsurers (nothing has been sent)</summary>
              <pre className="mt-1.5 whitespace-pre-wrap rounded-md bg-slate-50 p-3 font-sans text-[11px] leading-relaxed text-slate-700">{ri.notificationDraft}</pre>
            </details>
          )}
        </div>
      )}

      <div className={card}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className={h3}>Claims bordereau row</p>
            <p className="mt-0.5 text-xs text-slate-500">This claim as it would be reported, from the approved reserve and payments confirmed as paid.</p>
          </div>
          <a className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50" href={`/api/claim-workbench/nts/case/${claimRef}/bordereau`}>
            <Download className="size-3.5" aria-hidden /> CSV
          </a>
        </div>
        <dl className="mt-3 grid gap-x-6 gap-y-1 text-xs sm:grid-cols-2">
          {bordereauRow.map((c) => (
            <div key={c.column} className="flex justify-between gap-3 border-b border-slate-100 py-0.5">
              <dt className="text-slate-500">{c.column}</dt>
              <dd className="text-right font-medium text-slate-800">{typeof c.value === "number" ? c.value.toLocaleString("en-GB") : c.value ?? "—"}</dd>
            </div>
          ))}
        </dl>
      </div>

      {m.notes.length > 0 && (
        <ul className="list-disc space-y-1 pl-5 text-[11px] text-slate-500">
          {m.notes.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Reserve history and benchmark
// ---------------------------------------------------------------------------

export function ReservePanel({ dossier, caseFile }: { dossier: ClaimDossier; caseFile: CaseFile }) {
  const cur = caseFile.currency;
  const b = dossier.benchmark;
  const paid = caseFile.payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  return (
    <div className="space-y-4">
      <div className={card}>
        <p className={h3}>Reserve position</p>
        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
          <Figure name="Supported by documents" value={fmtMoney(caseFile.reserve.recommended, cur)} hint={`dossier version ${caseFile.dossierVersion}`} />
          <Figure name="Approved" value={fmtMoney(caseFile.reserve.approved, cur)} hint={caseFile.reserve.approvedBy ? `by ${caseFile.reserve.approvedBy.name}` : "not yet approved"} />
          <Figure name="Paid" value={fmtMoney(paid, cur)} hint="confirmed as paid" />
          <Figure name="Outstanding" value={caseFile.reserve.approved == null ? "—" : fmtMoney(Math.max(0, caseFile.reserve.approved - paid), cur)} />
        </div>
        {caseFile.reserve.reviewNeeded && <p className="mt-3 rounded-md bg-amber-50 px-2 py-1.5 text-xs text-amber-900 ring-1 ring-amber-200">Review needed: {caseFile.reserve.reviewNeeded}</p>}
      </div>

      <div className={card}>
        <p className={h3}>Reserve movements</p>
        <p className="mt-0.5 text-xs text-slate-500">Every figure proposed, who proposed it, who approved it, and what the documents supported at the time.</p>
        {caseFile.reserve.history.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">No reserve has been proposed yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px] text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-left text-[10px] uppercase tracking-wide text-slate-400">
                  <th className="py-1 pr-2 font-semibold">When</th>
                  <th className="px-2 text-right font-semibold">Amount</th>
                  <th className="px-2 text-right font-semibold">Movement</th>
                  <th className="px-2 text-right font-semibold">Documents supported</th>
                  <th className="px-2 font-semibold">Proposed / approved</th>
                  <th className="pl-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {caseFile.reserve.history.map((h, i) => (
                  <tr key={i} className="border-b border-slate-100 align-top">
                    <td className="py-1.5 pr-2 text-slate-500">{h.at.slice(0, 10)}</td>
                    <td className="px-2 text-right font-medium tabular-nums">{fmtMoney(h.amount)}</td>
                    <td className="px-2 text-right tabular-nums">{h.movement == null ? "initial" : `${h.movement >= 0 ? "+" : "−"}${fmtMoney(Math.abs(h.movement))}`}</td>
                    <td className="px-2 text-right tabular-nums">{fmtMoney(h.recommendedAtTime)}</td>
                    <td className="px-2 text-slate-700">
                      {h.proposedBy.name}{h.approvedBy ? ` / ${h.approvedBy.name}` : " / —"}
                      {h.reason && <p className="italic text-slate-500">“{h.reason}”</p>}
                    </td>
                    <td className="pl-2"><Pill value={h.status === "approved" ? "PASS" : h.status === "proposed" ? "REVIEW" : "superseded"} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className={card}>
        <p className={h3}>Benchmark against the insured&apos;s own loss record</p>
        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
          {b.statements.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
        {b.comparables.length > 0 && (
          <table className="mt-3 w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-left text-[10px] uppercase tracking-wide text-slate-400">
                <th className="py-1 pr-2 font-semibold">Claim</th>
                <th className="px-2 font-semibold">Date</th>
                <th className="px-2 font-semibold">Location</th>
                <th className="px-2 text-right font-semibold">Incurred</th>
                <th className="pl-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {b.comparables.map((c, i) => (
                <tr key={i} className="border-b border-slate-100">
                  <td className="py-1.5 pr-2 font-medium text-slate-800">{c.claimRef ?? "—"}</td>
                  <td className="px-2 text-slate-600">{c.dateOfLoss ?? "—"}</td>
                  <td className="px-2 text-slate-600">{c.location ?? "—"}{c.sameLocation && <span className="ml-1 text-amber-700">· same location</span>}</td>
                  <td className="px-2 text-right tabular-nums">{fmtMoney(c.incurred, cur)}</td>
                  <td className="pl-2 text-slate-600">{c.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Fraud indicators
// ---------------------------------------------------------------------------

export function FraudPanel({ dossier, caseFile }: { dossier: ClaimDossier; caseFile: CaseFile }) {
  const f = dossier.fraud;
  return (
    <div className="space-y-4">
      <div className={card}>
        <div className="flex flex-wrap items-center gap-2">
          <p className={h3}>Fraud indicators</p>
          <Pill value={f.band === "HIGH" ? "RED" : f.band === "ELEVATED" ? "AMBER" : "GREEN"} />
          <span className="text-xs text-slate-600">{f.score}/100 · {f.presentCount} of {f.indicators.length} present · referral threshold {f.threshold}</span>
        </div>
        <p className="mt-1 text-xs text-slate-600">
          {f.referralRecommended ? "At or above the threshold: a person must record an SIU decision before any payment." : "Below the threshold: no SIU decision is required."}
          {caseFile.siu.decision && ` Decision on file: ${caseFile.siu.decision.replace(/_/g, " ")} — ${caseFile.siu.decidedBy?.name}.`}
        </p>
        <ul className="mt-3 divide-y divide-slate-100">
          {f.indicators.map((i) => (
            <li key={i.id} className="py-2.5">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-medium text-slate-800">
                  <span className="mr-1.5 font-mono text-[11px] text-slate-400">{i.id}</span>
                  {i.title} <span className="font-normal text-slate-400">· weight {i.weight}</span>
                </p>
                <Pill value={i.status === "PRESENT" ? "TRIGGERED" : i.status === "ABSENT" ? "CLEAR" : "NOT_ASSESSED"} />
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{i.detail}</p>
              {i.status === "PRESENT" && <Evidence items={i.evidence} />}
            </li>
          ))}
        </ul>
      </div>
      <div className={card}>
        <p className={h3}>Narrative for the fraud workbench</p>
        <p className="mt-0.5 text-xs text-slate-500">Built from the indicators present, for an SIU investigator to take into the fraud detection workbench.</p>
        <pre className="mt-2 whitespace-pre-wrap rounded-md bg-slate-50 p-3 font-sans text-[11px] leading-relaxed text-slate-700">{f.siuNarrative}</pre>
      </div>
      <ul className="list-disc space-y-1 pl-5 text-[11px] text-slate-500">
        {f.limitations.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Policy wording
// ---------------------------------------------------------------------------

const SUGGESTED = [
  "How does average apply if contents are under-insured?",
  "What does the policy say about non-compliance with a risk improvement condition?",
  "When must a loss be notified?",
  "Are interim payments available?",
  "What happens if a claim is fraudulent?",
];

export function WordingPanel({ policyNumber }: { policyNumber: string }) {
  const [question, setQuestion] = useState("");
  const [useModel, setUseModel] = useState(true);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<WordingAnswer | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ask = async (q: string) => {
    if (q.trim().length < 5) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/claim-workbench/nts/wording", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ policy_number: policyNumber, question: q, use_model: useModel }) });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status}).`);
      setResult(body);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={card}>
      <p className={h3}>Ask the policy wording</p>
      <p className="mt-0.5 text-xs text-slate-500">The clauses are found by matching the question in code and are always shown. A model, when used, only summarises them, and its quotations are checked against the clause.</p>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          ask(question);
        }}
      >
        <input className={inputCls} placeholder={`A question about the wording of ${policyNumber}`} value={question} onChange={(e) => setQuestion(e.target.value)} aria-label="Question about the policy wording" />
        <Button size="sm" type="submit" disabled={busy || question.trim().length < 5}>
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Search className="size-4" aria-hidden />}
        </Button>
      </form>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {SUGGESTED.map((s) => (
          <button key={s} type="button" disabled={busy} onClick={() => { setQuestion(s); ask(s); }} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] text-slate-700 hover:bg-slate-200">
            {s}
          </button>
        ))}
      </div>
      <label className="mt-2 flex items-center gap-2 text-[11px] text-slate-600">
        <input type="checkbox" checked={useModel} onChange={(e) => setUseModel(e.target.checked)} /> Draft a short answer with the language model
      </label>

      {error && <p role="alert" className="mt-3 text-xs text-red-700">{error}</p>}

      {result && (
        <div className="mt-4 space-y-3">
          {result.answer && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
              <p className={label}>Answer — every quotation verified against its clause</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-800">{result.answer}</p>
              <ul className="mt-2 space-y-1">
                {result.citations.map((c, i) => (
                  <li key={i} className="text-[11px] text-slate-600"><span className="font-semibold">Clause {c.clause}:</span> “{c.quote}”</li>
                ))}
              </ul>
            </div>
          )}
          {result.note && <p className="text-[11px] text-amber-800">{result.note}</p>}
          {result.clauses.length > 0 && (
            <div>
              <p className={label}>Clauses — {result.wordingFile}</p>
              <ul className="mt-1 space-y-2">
                {result.clauses.map((c) => (
                  <li key={c.number} className="rounded-md border border-slate-200 p-2.5">
                    <p className="text-[11px] text-slate-500"><span className="mr-1.5 rounded bg-[#0D2B54] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">{c.number}</span>{c.section} · line {c.line}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-800">{c.text}</p>
                    {c.matched.length > 0 && <p className="mt-1 text-[10px] text-slate-400">matched on: {c.matched.join(", ")}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Instruction packs
// ---------------------------------------------------------------------------

const PACKS: { kind: PackKind; label: string; purpose: string }[] = [
  { kind: "coverage_counsel", label: "Coverage counsel", purpose: "Whether insurers may rely on a policy term or a breach of fair presentation." },
  { kind: "forensic_engineer", label: "Forensic engineer", purpose: "Independent opinion on cause and origin." },
  { kind: "loss_adjuster", label: "Loss adjuster", purpose: "Verification of quantum and the outstanding documents." },
];

export function PacksPanel({ claimRef }: { claimRef: string }) {
  const [pack, setPack] = useState<InstructionPack | null>(null);
  const [busy, setBusy] = useState<PackKind | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async (kind: PackKind) => {
    setBusy(kind);
    setError(null);
    try {
      const res = await fetch(`/api/claim-workbench/nts/case/${claimRef}/pack?kind=${kind}`);
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status}).`);
      setPack(body);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className={card}>
      <p className={h3}>Instruction packs</p>
      <p className="mt-0.5 text-xs text-slate-500">Assembled from the current dossier. Each recipient gets what their question needs — and each pack lists what was deliberately left out.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {PACKS.map((p) => (
          <button key={p.kind} type="button" onClick={() => load(p.kind)} disabled={busy != null} className={cn("rounded-lg border p-3 text-left hover:border-[#0A7A8C]", pack?.kind === p.kind ? "border-[#0A7A8C] bg-[#0A7A8C]/5" : "border-slate-200")}>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
              {busy === p.kind ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <FileText className="size-3.5 text-[#0A7A8C]" aria-hidden />} {p.label}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">{p.purpose}</p>
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-3 text-xs text-red-700">{error}</p>}
      {pack && (
        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-600"><span className="font-semibold text-slate-900">{pack.title}</span> · {pack.questionCount} question(s) · {pack.excluded.length} item(s) withheld</p>
            <a className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50" href={`/api/claim-workbench/nts/case/${claimRef}/pack?kind=${pack.kind}&download=1`}>
              <Download className="size-3.5" aria-hidden /> Markdown
            </a>
          </div>
          <pre className="mt-2 max-h-[520px] overflow-auto whitespace-pre-wrap rounded-md bg-slate-50 p-3 font-sans text-[11px] leading-relaxed text-slate-700">{pack.markdown}</pre>
        </div>
      )}
    </div>
  );
}
