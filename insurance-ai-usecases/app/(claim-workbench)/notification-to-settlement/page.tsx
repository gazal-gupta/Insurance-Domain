"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, CircleAlert, FileUp, Inbox, Loader2, Mail, PlayCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/claim-workbench/panels/app-header";
import { fmtMoney, Pill } from "@/components/claim-workbench/panels/nts-dossier";
import type { InboxItem } from "@/lib/claim-workbench/nts/inbox";
import type { PortfolioSummary } from "@/lib/claim-workbench/nts/portfolio";

interface SamplePack {
  ref: string;
  policyNumber: string;
  submissionRef: string;
  label: string;
  description: string;
  lateArrivalFiles: string[];
}

interface StageEvent {
  stage: string;
  label: string;
  message: string;
  status: "running" | "done" | "error";
}

type InboxRow = Omit<InboxItem, "attachments"> & { attachments: { fileName: string; bytes: number }[] };

const FLOW = ["Email / pack intake", "Facts", "Underwriting file", "Validation ∥ Coverage ∥ Quantum ∥ Trigger points", "Controls", "Fraud ∥ Market ∥ Benchmark", "Triage", "Assessment", "Dossier", "Human gates"];

export default function NotificationToSettlementPage() {
  const router = useRouter();
  const [packs, setPacks] = useState<SamplePack[]>([]);
  const [inbox, setInbox] = useState<InboxRow[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioSummary | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [running, setRunning] = useState(false);
  const [stages, setStages] = useState<StageEvent[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [useModel, setUseModel] = useState(true);
  const [busyInbox, setBusyInbox] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const refresh = useCallback(async () => {
    const [i, c] = await Promise.all([
      fetch("/api/claim-workbench/nts/inbox").then((r) => r.json()).catch(() => ({ items: [] })),
      fetch("/api/claim-workbench/nts/cases").then((r) => r.json()).catch(() => null),
    ]);
    setInbox(i.items ?? []);
    setPortfolio(c && c.rows ? c : null);
  }, []);

  useEffect(() => {
    fetch("/api/claim-workbench/nts/sample-pack")
      .then((r) => r.json())
      .then((d) => setPacks(d.packs ?? []))
      .catch(() => setPacks([]));
    refresh();
  }, [refresh]);

  /** Consumes the NDJSON stream so the adjuster watches real backend state. */
  const consume = useCallback(
    async (res: Response) => {
      if (!res.body) throw new Error("No response body.");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const raw of lines) {
          if (!raw.trim()) continue;
          let event: Record<string, unknown>;
          try {
            event = JSON.parse(raw);
          } catch {
            continue;
          }
          if (event.type === "stage_start") {
            setStages((prev) => [...prev.filter((s) => s.stage !== event.stage), { stage: String(event.stage), label: String(event.label), message: String(event.message), status: "running" }]);
          } else if (event.type === "stage_complete") {
            setStages((prev) => {
              const existing = prev.find((s) => s.stage === event.stage);
              const next: StageEvent = { stage: String(event.stage), label: String(event.label ?? existing?.label ?? event.stage), message: String(event.message), status: "done" };
              if (event.stage === "intake_file") return [...prev, { ...next, stage: `intake_file-${prev.length}` }];
              return existing ? prev.map((s) => (s.stage === event.stage ? next : s)) : [...prev, next];
            });
          } else if (event.type === "stage_error") {
            setStages((prev) => {
              const hit = prev.some((s) => s.stage === event.stage);
              const row: StageEvent = { stage: String(event.stage), label: String(event.stage), message: String(event.message), status: "error" };
              return hit ? prev.map((s) => (s.stage === event.stage ? { ...s, status: "error", message: String(event.message) } : s)) : [...prev, row];
            });
          } else if (event.type === "state_change") {
            setStages((prev) => [...prev, { stage: `state-${event.state}-${prev.length}`, label: `State → ${String(event.state).replace(/_/g, " ")}`, message: String(event.reason), status: "done" }]);
          } else if (event.type === "error") {
            setError(String(event.message));
          } else if (event.type === "complete") {
            const data = event.data as { claim_ref: string };
            router.push(`/notification-to-settlement/case/${encodeURIComponent(data.claim_ref)}`);
          }
        }
      }
    },
    [router]
  );

  const start = useCallback(
    async (init: RequestInit) => {
      setRunning(true);
      setError(null);
      setStages([]);
      try {
        const res = await fetch("/api/claim-workbench/nts/process", { method: "POST", ...init });
        if (!res.ok && res.headers.get("content-type")?.includes("application/json")) {
          const body = await res.json();
          throw new Error(body.error ?? `Request failed (${res.status}).`);
        }
        await consume(res);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setRunning(false);
      }
    },
    [consume]
  );

  const runSample = (pack: SamplePack) => start({ headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sample_pack: pack.ref, use_model: useModel }) });

  const runUpload = () => {
    const form = new FormData();
    for (const f of files) form.append("files", f);
    form.append("use_model", String(useModel));
    return start({ body: form });
  };

  const inboxCall = async (key: string, url: string, body: object, onOk?: (b: Record<string, unknown>) => void) => {
    setBusyInbox(key);
    setError(null);
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status}).`);
      onOk?.(data);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyInbox(null);
    }
  };

  const pendingInbox = inbox.filter((i) => i.status === "pending");

  return (
    <main className="min-h-screen bg-slate-50">
      <AppHeader active="nts" />
      <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        <header>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0A7A8C]">Commercial property · UK specialty (London market)</p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">Notification to Settlement</h1>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-slate-600">
            A claim arrives by email or as a pack and is measured against the underwriting file the policy was bound from. Cover, quantum, the underwriting trigger
            points, fraud indicators and the market split are computed in code; a model only drafts commentary, and every quotation it gives is checked. The case is
            kept, updated when documents arrive, and every decision is taken by a named person.
          </p>
          <ol className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
            {FLOW.map((f, i) => (
              <li key={f} className="flex items-center gap-1.5">
                <span className={cn("rounded-md px-2 py-1 ring-1", i === FLOW.length - 1 ? "bg-[#0D2B54] text-white ring-[#0D2B54]" : f === "Assessment" ? "bg-amber-50 ring-amber-200" : "bg-white ring-slate-200")}>{f}</span>
                {i < FLOW.length - 1 && <span className="text-slate-300">→</span>}
              </li>
            ))}
          </ol>
          <p className="mt-1.5 text-[11px] text-slate-500">White: deterministic code. Amber: language model, verified. Navy: named people only.</p>
        </header>

        {error && (
          <div role="alert" className="flex gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p className="whitespace-pre-wrap">{error}</p>
          </div>
        )}

        {/* Inbox */}
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-900"><Inbox className="size-4 text-[#0A7A8C]" aria-hidden /> Claims inbox <span className="font-normal text-slate-500">— {pendingInbox.length} waiting</span></p>
              <p className="mt-0.5 text-xs text-slate-500">Emails to the claims address land here with the computed steps already run. Nothing is opened or sent without a person.</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {packs.map((p) => (
                <Button key={p.ref} size="sm" variant="outline" disabled={busyInbox != null} onClick={() => inboxCall(`sim-${p.ref}`, "/api/claim-workbench/nts/inbox/simulate", { sample_pack: p.ref })}>
                  {busyInbox === `sim-${p.ref}` ? <Loader2 className="mr-1.5 size-3.5 animate-spin" aria-hidden /> : <Mail className="mr-1.5 size-3.5" aria-hidden />}
                  Simulate email: {p.ref}
                </Button>
              ))}
            </div>
          </div>
          {inbox.length === 0 ? (
            <p className="px-4 py-4 text-xs text-slate-500">
              No emails yet. Point a mail provider&apos;s inbound webhook at <code className="rounded bg-slate-100 px-1">/api/claim-workbench/nts/inbound-email</code>, or simulate one above.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {inbox.map((i) => (
                <li key={i.id} className="px-4 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900">{i.subject ?? "(no subject)"}</p>
                      <p className="text-[11px] text-slate-500">
                        {i.fromEmail ?? "unknown sender"} · {i.emailDate} · {i.attachments.length} attachment(s) · {i.provider}
                        {i.detected.policyNumber ? ` · ${i.detected.policyNumber} found in ${i.detected.policyFoundIn}` : ""}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {i.prerun && <Pill value={i.prerun.triageBand} />}
                      {i.prerun && <Pill value={i.prerun.recommendation} />}
                      <Pill value={i.status === "opened" ? "PASS" : i.status === "rejected" ? "FAIL" : "REVIEW"} className="capitalize" />
                    </div>
                  </div>
                  {i.prerun ? (
                    <p className="mt-1.5 text-xs text-slate-700">
                      <span className="font-medium">Pre-run:</span> {i.prerun.cause ?? "cause not stated"} on {i.prerun.dateOfLoss ?? "date not stated"} at {i.prerun.location ?? "location not stated"} — {i.prerun.coveragePosition.toLowerCase()};
                      reserve {fmtMoney(i.prerun.recommendedReserve, i.prerun.currency)}; {i.prerun.triggeredCount} trigger point(s); fraud indicators {i.prerun.fraudScore}/100.
                    </p>
                  ) : (
                    <p className="mt-1.5 text-xs text-amber-800">{i.prerunError}</p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {i.status === "pending" && (
                      <Button size="sm" disabled={busyInbox != null || !i.detected.policyOnFile} onClick={() => inboxCall(`open-${i.id}`, `/api/claim-workbench/nts/inbox/${i.id}`, { action: "open", use_model: useModel }, (b) => router.push(`/notification-to-settlement/case/${encodeURIComponent(String(b.claim_ref))}`))}>
                        {busyInbox === `open-${i.id}` && <Loader2 className="mr-1.5 size-3.5 animate-spin" aria-hidden />} Open as claim
                      </Button>
                    )}
                    {i.status === "opened" && i.claimRef && <Link className="text-xs font-medium text-[#0A7A8C]" href={`/notification-to-settlement/case/${encodeURIComponent(i.claimRef)}`}>Opened as {i.claimRef} →</Link>}
                    {i.status === "rejected" && <span className="text-[11px] italic text-slate-500">Rejected: “{i.rejectedReason}”</span>}
                    <button type="button" className="text-xs text-slate-500 underline-offset-2 hover:underline" onClick={() => setExpanded(expanded === i.id ? null : i.id)}>
                      {expanded === i.id ? "Hide" : "Acknowledgement draft"} (due {i.acknowledgement.dueBy})
                    </button>
                  </div>
                  {expanded === i.id && (
                    <div className="mt-2 space-y-2">
                      <pre className="whitespace-pre-wrap rounded-md bg-slate-50 p-3 font-sans text-[11px] leading-relaxed text-slate-700">{i.acknowledgement.draft}</pre>
                      {i.status === "pending" && (
                        <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
                          <input className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs" placeholder="Reason for rejecting this email as a claim notification" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} aria-label="Reason for rejecting" />
                          <Button size="sm" variant="outline" disabled={busyInbox != null} onClick={() => inboxCall(`rej-${i.id}`, `/api/claim-workbench/nts/inbox/${i.id}`, { action: "reject", reason: rejectReason }, () => setRejectReason(""))}>Reject</Button>
                        </div>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Cases */}
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-semibold text-slate-900">Open claims <span className="font-normal text-slate-500">— {portfolio?.counts.open ?? 0}</span></p>
            <Link href="/notification-to-settlement/portfolio" className="text-xs font-medium text-[#0A7A8C]">Portfolio and early warning →</Link>
          </div>
          {!portfolio || portfolio.rows.length === 0 ? (
            <p className="px-4 py-4 text-xs text-slate-500">No claims yet. Open one from the inbox, or start from a pack below.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-[10px] uppercase tracking-wide text-slate-400">
                    <th className="px-4 py-2 font-semibold">Claim</th>
                    <th className="px-2 font-semibold">Loss</th>
                    <th className="px-2 font-semibold">Position</th>
                    <th className="px-2 text-right font-semibold">Reserve</th>
                    <th className="px-2 font-semibold">Waiting on</th>
                    <th className="px-4 font-semibold">Band</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolio.rows.map((r) => (
                    <tr key={r.claimRef} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="px-4 py-2">
                        <Link href={`/notification-to-settlement/case/${encodeURIComponent(r.claimRef)}`} className="font-semibold text-[#0D2B54] hover:underline">{r.claimRef}</Link>
                        <p className="text-[11px] text-slate-500">{r.insured} · v{r.version}</p>
                      </td>
                      <td className="px-2 text-slate-700">{r.cause} · {r.location}<p className="text-[11px] text-slate-500">{r.dateOfLoss}</p></td>
                      <td className="px-2"><Pill value={r.recommendation} /></td>
                      <td className="px-2 text-right tabular-nums">{fmtMoney(r.approvedReserve ?? r.recommendedReserve, r.currency)}<p className="text-[11px] text-slate-500">{r.approvedReserve != null ? "approved" : "recommended"}</p></td>
                      <td className="px-2 text-slate-700">{r.waitingOn}</td>
                      <td className="px-4"><Pill value={r.triageBand} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Start manually */}
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold text-slate-900">Start from a sample claim pack</p>
            {packs.map((p) => (
              <div key={p.ref} className="mt-3 border-t border-slate-100 pt-3 first:mt-2 first:border-0 first:pt-0">
                <p className="text-xs font-medium text-slate-800">{p.ref} — {p.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{p.description}</p>
                {p.lateArrivalFiles.length > 0 && <p className="mt-1 text-[11px] text-slate-500">Held back to arrive later, on the open case: {p.lateArrivalFiles.join(", ")}</p>}
                <Button className="mt-2" size="sm" disabled={running} onClick={() => runSample(p)}>
                  {running ? <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden /> : <PlayCircle className="mr-1.5 size-4" aria-hidden />}
                  Open {p.ref}
                </Button>
              </div>
            ))}
            {packs.length === 0 && <p className="mt-2 text-xs text-slate-500">No sample pack found.</p>}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold text-slate-900">Upload a claim pack</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Notification, loss adjuster&apos;s report, itemised estimate (CSV or XLSX), incident report and any certificates. The pack must quote a policy number
              that has a binding record — in this build, POL-2026-0001.
            </p>
            <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-4 text-xs text-slate-600 hover:border-[#0A7A8C]">
              <FileUp className="size-4" aria-hidden /> Choose files
              <input type="file" multiple className="sr-only" accept=".txt,.csv,.xlsx,.xls,.pdf,.docx,.eml" onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
            </label>
            {files.length > 0 && (
              <ul className="mt-2 space-y-1">
                {files.map((f) => (
                  <li key={f.name} className="flex items-center justify-between rounded bg-slate-50 px-2 py-1 text-[11px] text-slate-700">
                    {f.name}
                    <button type="button" aria-label={`Remove ${f.name}`} onClick={() => setFiles(files.filter((x) => x !== f))}><X className="size-3.5 text-slate-400" /></button>
                  </li>
                ))}
              </ul>
            )}
            <Button className="mt-3" size="sm" variant="outline" disabled={running || files.length === 0} onClick={runUpload}>Open uploaded pack</Button>
            <label className="mt-3 flex items-start gap-2 border-t border-slate-100 pt-3 text-xs text-slate-700">
              <input type="checkbox" className="mt-0.5" checked={useModel} onChange={(e) => setUseModel(e.target.checked)} />
              <span>Use the language model for the drafted assessment. Untick to run the computed steps only — the dossier is still complete in every figure and finding.</span>
            </label>
          </div>
        </div>

        {stages.length > 0 && (
          <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <p className="px-4 py-3 text-sm font-semibold text-slate-900">Pipeline progress <span className="font-normal text-slate-500">— {stages.length} event(s){running ? ", running…" : ""}</span></p>
            <ol className="space-y-1.5 border-t border-slate-100 px-4 py-3">
              {stages.map((s) => (
                <li key={s.stage} className="flex gap-2 text-xs">
                  {s.status === "running" ? <Loader2 className="mt-0.5 size-3.5 shrink-0 animate-spin text-[#0A7A8C]" aria-hidden /> : s.status === "error" ? <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-amber-600" aria-hidden /> : <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" aria-hidden />}
                  <p className="leading-snug text-slate-600"><span className="font-medium text-slate-800">{s.label}</span> — <span className="whitespace-pre-wrap">{s.message}</span></p>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </main>
  );
}
