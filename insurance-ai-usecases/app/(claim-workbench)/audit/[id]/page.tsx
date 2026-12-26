"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronDown,
  Download,
  Loader2,
  Printer,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BandChip } from "@/components/claim-workbench/panels/status";
import { AppHeader } from "@/components/claim-workbench/panels/app-header";
import { cn } from "@/lib/utils";

interface AuditRow {
  agent_name: string;
  input_summary: string;
  prompt_sent: string;
  model_output: unknown;
  confidence: number | null;
  guardrail_triggered: boolean;
  created_at: string;
}

interface ClaimSummary {
  id: number;
  claim_ref: string;
  status: string;
  claimant_name: string | null;
  claim_type: string | null;
  severity_band: string | null;
  fraud_risk: string | null;
  stp_eligible: boolean | null;
  created_at: string;
}

// Full input → prompt → output → confidence record per agent call for one
// claim (Claude.md section 7.4), exportable as JSON.
export default function AuditTrailPage({ params }: { params: { id: string } }) {
  const [audit, setAudit] = useState<AuditRow[] | null>(null);
  const [claim, setClaim] = useState<ClaimSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  useEffect(() => {
    fetch(`/api/claim-workbench/claims/${params.id}/audit`)
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
        setAudit(j.audit);
        setClaim(j.claim);
      })
      .catch((e) => setError(String(e)));
  }, [params.id]);

  function exportJson() {
    if (!audit) return;
    const blob = new Blob(
      [JSON.stringify({ claim, audit }, null, 2)],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${claim?.claim_ref ?? `claim-${params.id}`}-audit.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportPdf() {
    if (!audit) return;
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const sections = audit
      .map(
        (r) => `<section>
          <h2>${esc(r.agent_name)} — ${new Date(r.created_at).toLocaleString("en-GB")}${
            r.guardrail_triggered ? " ⚠ GUARDRAIL TRIGGERED" : ""
          }${r.confidence != null ? ` — confidence ${(r.confidence * 100).toFixed(0)}%` : ""}</h2>
          <h3>Input received</h3><pre>${esc(r.input_summary ?? "")}</pre>
          <h3>Exact prompt sent</h3><pre>${esc(r.prompt_sent ?? "")}</pre>
          <h3>Model output</h3><pre>${esc(JSON.stringify(r.model_output, null, 2))}</pre>
        </section>`
      )
      .join("");
    const w = window.open("", "_blank", "width=900,height=1000");
    if (!w) return;
    w.document.write(`<!doctype html><html><head><title>${esc(claim?.claim_ref ?? `Claim ${params.id}`)} — Audit trail</title>
      <style>
        body{font-family:system-ui,sans-serif;max-width:760px;margin:32px auto;color:#0D2B54;}
        h1{font-size:20px;} h2{font-size:14px;margin:24px 0 4px;border-top:1px solid #ccc;padding-top:12px;}
        h3{font-size:11px;text-transform:uppercase;color:#555;margin:10px 0 2px;}
        pre{white-space:pre-wrap;word-break:break-word;background:#f4f6f8;padding:8px;border-radius:6px;font-size:10px;line-height:1.5;}
        section{page-break-inside:avoid;}
      </style></head><body>
      <h1>Audit trail — ${esc(claim?.claim_ref ?? `Claim ${params.id}`)}</h1>
      <p>${esc(claim?.claimant_name ?? "")} · ${esc(claim?.claim_type ?? "")} · ${esc(claim?.status ?? "")} · severity ${esc(claim?.severity_band ?? "—")} · fraud ${esc(claim?.fraud_risk ?? "—")}</p>
      ${sections}</body></html>`);
    w.document.close();
    w.focus();
    w.print();
  }

  return (
    <>
      <AppHeader active="audit" />
      <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Audit Trail</h1>
          {claim ? (
            <p className="text-sm text-muted-foreground">
              <span className="font-mono font-semibold text-foreground">{claim.claim_ref}</span>
              {" · "}
              {claim.claimant_name ?? "unknown claimant"} · {claim.claim_type ?? "—"} ·{" "}
              {claim.status}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Claim {params.id}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {claim?.severity_band && <BandChip band={claim.severity_band} prefix="Severity" />}
          {claim?.fraud_risk && <BandChip band={claim.fraud_risk} prefix="Fraud" />}
          <Button variant="outline" size="sm" onClick={exportJson} disabled={!audit}>
            <Download className="size-4" aria-hidden />
            Export JSON
          </Button>
          <Button variant="outline" size="sm" onClick={exportPdf} disabled={!audit}>
            <Printer className="size-4" aria-hidden />
            Export PDF
          </Button>
        </div>
      </div>

      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}
      {!audit && !error && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden /> Loading audit records…
        </p>
      )}
      {audit && audit.length === 0 && (
        <p className="text-sm text-muted-foreground">No audit records for this claim.</p>
      )}

      <ol className="space-y-3">
        {(audit ?? []).map((row, i) => {
          const open = openIdx === i;
          return (
            <motion.li
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="rounded-xl border bg-card"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : i)}
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-2 p-4 text-left"
              >
                <span className="flex items-center gap-2">
                  {row.guardrail_triggered ? (
                    <ShieldAlert className="size-4 text-red-600" aria-hidden />
                  ) : (
                    <ShieldCheck className="size-4 text-green-600" aria-hidden />
                  )}
                  <span className="font-mono text-sm font-semibold">{row.agent_name}</span>
                  {row.guardrail_triggered && (
                    <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                      guardrail triggered
                    </span>
                  )}
                </span>
                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  {row.confidence != null && <span>confidence {(row.confidence * 100).toFixed(0)}%</span>}
                  {new Date(row.created_at).toLocaleTimeString("en-GB")}
                  <ChevronDown
                    className={cn("size-4 transition-transform", open && "rotate-180")}
                    aria-hidden
                  />
                </span>
              </button>
              {open && (
                <div className="space-y-3 border-t p-4">
                  <div>
                    <p className="mb-1 text-xs font-semibold text-muted-foreground">Input received</p>
                    <pre className="max-h-40 overflow-auto rounded-md bg-muted p-2 text-[11px] leading-relaxed whitespace-pre-wrap">
                      {row.input_summary}
                    </pre>
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-semibold text-muted-foreground">Exact prompt sent</p>
                    <pre className="max-h-56 overflow-auto rounded-md bg-muted p-2 text-[11px] leading-relaxed whitespace-pre-wrap">
                      {row.prompt_sent}
                    </pre>
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-semibold text-muted-foreground">Model output</p>
                    <pre className="max-h-56 overflow-auto rounded-md bg-muted p-2 text-[11px] leading-relaxed">
                      {JSON.stringify(row.model_output, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </motion.li>
          );
        })}
      </ol>
      </main>
    </>
  );
}
