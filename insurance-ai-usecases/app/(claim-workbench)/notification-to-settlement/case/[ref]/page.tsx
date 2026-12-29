"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CircleAlert, FileUp, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/claim-workbench/panels/app-header";
import { NtsDossier, Pill } from "@/components/claim-workbench/panels/nts-dossier";
import { NtsWorkflow } from "@/components/claim-workbench/panels/nts-workflow";
import { DiffPanel, FraudPanel, MarketPanel, PacksPanel, ReservePanel, WordingPanel } from "@/components/claim-workbench/panels/nts-case-panels";
import type { CaseView } from "@/lib/claim-workbench/nts/case-service";
import type { CaseAction } from "@/lib/claim-workbench/nts/workflow";

const TABS = [
  { key: "dossier", label: "Dossier" },
  { key: "decisions", label: "Decisions" },
  { key: "market", label: "Market & reinsurance" },
  { key: "reserve", label: "Reserve" },
  { key: "fraud", label: "Fraud indicators" },
  { key: "wording", label: "Policy wording" },
  { key: "packs", label: "Instruction packs" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export default function ClaimCasePage({ params }: { params: { ref: string } }) {
  const ref = decodeURIComponent(params.ref);
  const [view, setView] = useState<CaseView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabKey>("dossier");
  const [pending, setPending] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [useModel, setUseModel] = useState(false);

  const load = useCallback(
    async (version?: number) => {
      try {
        const res = await fetch(`/api/claim-workbench/nts/case/${encodeURIComponent(ref)}${version ? `?version=${version}` : ""}`);
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status}).`);
        setView(body);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    },
    [ref]
  );

  useEffect(() => {
    load();
  }, [load]);

  const onAction = useCallback(
    async (action: CaseAction) => {
      setPending(true);
      setRefusal(null);
      try {
        const res = await fetch(`/api/claim-workbench/nts/case/${encodeURIComponent(ref)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
        const body = await res.json();
        if (body.caseFile) setView(body);
        if (body.refused) setRefusal(body.reason);
        else if (!res.ok) setRefusal(body.error ?? `Request failed (${res.status}).`);
      } catch (err) {
        setRefusal(err instanceof Error ? err.message : String(err));
      } finally {
        setPending(false);
      }
    },
    [ref]
  );

  const addDocuments = useCallback(
    async (init: RequestInit) => {
      setAdding(true);
      setAddError(null);
      try {
        const res = await fetch(`/api/claim-workbench/nts/case/${encodeURIComponent(ref)}/documents`, { method: "POST", ...init });
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status}).`);
        setView(body);
        setTab("dossier");
      } catch (err) {
        setAddError(err instanceof Error ? err.message : String(err));
      } finally {
        setAdding(false);
      }
    },
    [ref]
  );

  if (error) {
    return (
      <main className="min-h-screen bg-slate-50">
        <AppHeader active="nts" />
        <div className="mx-auto max-w-6xl px-4 py-8">
          <div role="alert" className="flex gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}
          </div>
          <Link href="/notification-to-settlement" className="mt-4 inline-flex items-center gap-1.5 text-sm text-[#0A7A8C]"><ArrowLeft className="size-4" aria-hidden /> Back to claims</Link>
        </div>
      </main>
    );
  }

  if (!view) {
    return (
      <main className="min-h-screen bg-slate-50">
        <AppHeader active="nts" />
        <p className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-8 text-sm text-slate-600"><Loader2 className="size-4 animate-spin" aria-hidden /> Opening {ref}…</p>
      </main>
    );
  }

  const latestVersion = view.versions[view.versions.length - 1].version;
  const reading = view.versions.find((v) => v.version === view.version);
  const isLatest = view.version === latestVersion;
  const s = view.dossier.executiveSummary;
  const isSample = view.source === "sample";

  return (
    <main className="min-h-screen bg-slate-50">
      <AppHeader active="nts" />
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-6">
        <Link href="/notification-to-settlement" className="inline-flex items-center gap-1.5 text-xs text-[#0A7A8C]"><ArrowLeft className="size-3.5" aria-hidden /> All claims</Link>

        <header className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0A7A8C]">{view.claimRef} · received by {view.source}</p>
              <h1 className="mt-0.5 text-lg font-semibold text-slate-900">{s.insured ?? "Insured not stated"} — {s.causeOfLoss ?? "cause not stated"} at {view.dossier.coverage.location?.ref ?? s.lossLocation ?? "location not stated"}</h1>
              <p className="mt-0.5 text-xs text-slate-500">Policy {s.policyNumber}, bound from underwriting submission {s.submissionRef}</p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Pill value={view.caseFile.state} />
              <Pill value={s.recommendation.status} />
              <Pill value={s.triageBand} />
            </div>
          </div>

          {/* Versions */}
          <div className="mt-3 border-t border-slate-100 pt-3">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Dossier versions — a new one is cut each time a document arrives</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {view.versions.map((v) => (
                <button key={v.version} type="button" onClick={() => load(v.version === latestVersion ? undefined : v.version)} title={v.trigger} className={cn("rounded-md px-2.5 py-1 text-xs ring-1", v.version === view.version ? "bg-[#0D2B54] text-white ring-[#0D2B54]" : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50")}>
                  v{v.version} <span className={cn("ml-1", v.version === view.version ? "text-slate-300" : "text-slate-400")}>{v.at.slice(0, 10)}</span>
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">{reading?.trigger}</p>
            {!isLatest && <p className="mt-1 text-[11px] font-medium text-amber-800">You are reading an earlier version. Decisions are always taken against the latest (v{latestVersion}).</p>}
          </div>

          {/* Add documents */}
          {!view.caseFile.closed && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
              <label className={cn("inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50", adding && "pointer-events-none opacity-50")}>
                <FileUp className="size-3.5" aria-hidden /> Add documents
                <input
                  type="file"
                  multiple
                  className="sr-only"
                  accept=".txt,.csv,.xlsx,.xls,.pdf,.docx"
                  onChange={(e) => {
                    const picked = Array.from(e.target.files ?? []);
                    e.target.value = "";
                    if (picked.length === 0) return;
                    const form = new FormData();
                    for (const f of picked) form.append("files", f);
                    form.append("use_model", String(useModel));
                    addDocuments({ body: form });
                  }}
                />
              </label>
              {isSample && (
                <Button size="sm" variant="outline" disabled={adding} onClick={() => addDocuments({ headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sample_late_arrival: true, use_model: useModel }) })}>
                  Receive the sample&apos;s late-arriving document
                </Button>
              )}
              <label className="flex items-center gap-1.5 text-[11px] text-slate-600">
                <input type="checkbox" checked={useModel} onChange={(e) => setUseModel(e.target.checked)} /> re-draft the assessment with the model
              </label>
              {adding && <span className="flex items-center gap-1.5 text-xs text-slate-600"><Loader2 className="size-3.5 animate-spin" aria-hidden /> Re-reading the pack…</span>}
              {addError && <span role="alert" className="text-xs text-red-700">{addError}</span>}
            </div>
          )}
          <p className="mt-2 text-[11px] text-slate-400">{view.documents.length} document(s) on file: {view.documents.map((d) => `${d.fileName} (v${d.sinceVersion})`).join(", ")}</p>
        </header>

        {reading?.diff && <DiffPanel diff={reading.diff} />}

        {view.isSynthetic && (
          <p className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-600">
            <span className="font-semibold">Synthetic demonstration data.</span> The insured, the policy, the underwriting file and every document in this claim are invented.
          </p>
        )}

        <nav className="flex gap-1 overflow-x-auto border-b border-slate-200" aria-label="Case sections">
          {TABS.map((t) => (
            <button key={t.key} type="button" onClick={() => setTab(t.key)} aria-current={tab === t.key ? "page" : undefined} className={cn("whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium", tab === t.key ? "border-[#0A7A8C] text-[#0D2B54]" : "border-transparent text-slate-500 hover:text-slate-800")}>
              {t.label}
              {t.key === "decisions" && view.gates.some((g) => g.status === "open") && <span className="ml-1.5 rounded-full bg-[#0A7A8C] px-1.5 text-[10px] text-white">{view.gates.filter((g) => g.status === "open").length}</span>}
              {t.key === "fraud" && view.dossier.fraud.referralRecommended && <span className="ml-1.5 rounded-full bg-red-600 px-1.5 text-[10px] text-white">{view.dossier.fraud.score}</span>}
            </button>
          ))}
        </nav>

        {tab === "dossier" && <NtsDossier dossier={view.dossier} settlement={view.settlement} />}
        {tab === "decisions" &&
          (isLatest ? (
            <NtsWorkflow key={`${view.claimRef}-${latestVersion}`} dossier={view.dossier} caseFile={view.caseFile} gates={view.gates} pending={pending} refusal={refusal} onAction={onAction} />
          ) : (
            <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">Decisions are taken against the latest dossier. Switch to v{latestVersion} to act on this claim.</p>
          ))}
        {tab === "market" && <MarketPanel dossier={view.dossier} bordereauRow={view.bordereauRow} claimRef={view.claimRef} />}
        {tab === "reserve" && <ReservePanel dossier={view.dossier} caseFile={view.caseFile} />}
        {tab === "fraud" && <FraudPanel dossier={view.dossier} caseFile={view.caseFile} />}
        {tab === "wording" && <WordingPanel policyNumber={view.dossier.underwritingFile.policy.policyNumber} />}
        {tab === "packs" && <PacksPanel claimRef={view.claimRef} />}
      </div>
    </main>
  );
}
