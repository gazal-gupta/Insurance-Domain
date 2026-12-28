"use client";

import { useState } from "react";
import { Copy, Check, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SiuCaseFile {
  summary: string;
  fraud_type_classification: string;
  evidence_inventory: { item: string; source: string }[];
  investigation_plan: string[];
  interview_questions: string[];
  document_requests: string[];
}

export function SiuCaseFilePanel({ caseFile, claimRef }: { caseFile: SiuCaseFile; claimRef: string }) {
  const [copied, setCopied] = useState(false);

  const asText = () =>
    `SIU CASE FILE — ${claimRef}\n\n` +
    `Classification: ${caseFile.fraud_type_classification}\n\n` +
    `Summary:\n${caseFile.summary}\n\n` +
    `Evidence inventory:\n${caseFile.evidence_inventory.map((e) => `- ${e.item} (${e.source})`).join("\n")}\n\n` +
    `Investigation plan:\n${caseFile.investigation_plan.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\n` +
    `Interview questions:\n${caseFile.interview_questions.map((s) => `- ${s}`).join("\n")}\n\n` +
    `Document requests:\n${caseFile.document_requests.map((s) => `- ${s}`).join("\n")}`;

  function copy() {
    navigator.clipboard.writeText(asText());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function exportPdf() {
    const w = window.open("", "_blank", "width=800,height=1000");
    if (!w) return;
    w.document.write(
      `<!doctype html><html><head><title>${claimRef} — SIU case file</title>
      <style>body{font-family:system-ui;max-width:640px;margin:48px auto;line-height:1.6;white-space:pre-wrap;}</style>
      </head><body>${asText().replace(/</g, "&lt;")}</body></html>`
    );
    w.document.close();
    w.focus();
    w.print();
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-xs font-semibold uppercase text-muted-foreground">{caseFile.fraud_type_classification}</p>
        <div className="flex gap-1.5">
          <Button variant="outline" size="sm" onClick={copy}>
            {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
            {copied ? "Copied" : "Copy"}
          </Button>
          <Button variant="outline" size="sm" onClick={exportPdf}>
            <Printer className="size-3.5" aria-hidden />
            Export
          </Button>
        </div>
      </div>
      <p className="text-sm">{caseFile.summary}</p>

      <div>
        <p className="mb-1 text-xs font-semibold text-muted-foreground">Evidence inventory</p>
        <ul className="space-y-1 text-sm">
          {caseFile.evidence_inventory.map((e, i) => (
            <li key={i}>
              {e.item} <span className="text-xs text-muted-foreground">— {e.source}</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="mb-1 text-xs font-semibold text-muted-foreground">Investigation plan</p>
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          {caseFile.investigation_plan.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      </div>
      <div>
        <p className="mb-1 text-xs font-semibold text-muted-foreground">Interview questions</p>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {caseFile.interview_questions.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      </div>
      <div>
        <p className="mb-1 text-xs font-semibold text-muted-foreground">Document requests</p>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {caseFile.document_requests.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
