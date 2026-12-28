"use client";

import { Fragment, Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDown, UserPlus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/fraud-workbench/panels/app-header";
import { RiskBandChip } from "@/components/fraud-workbench/panels/status";
import { GuardrailBanner } from "@/components/fraud-workbench/panels/guardrail-banner";

interface FraudClaim {
  id: number;
  created_at: string;
  product_line: string;
  claim_ref: string;
  claim_narrative: string;
  fraud_score: number | null;
  risk_band: string | null;
  scenario_match: string | null;
  scenario_confidence: number | null;
  status: string;
}

const STATUSES = ["Open", "Investigating", "Confirmed", "Cleared"] as const;

export default function TriagePage() {
  return (
    <Suspense
      fallback={
        <>
          <AppHeader active="triage" />
          <main className="mx-auto max-w-6xl px-4 py-8">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden /> Loading…
            </p>
          </main>
        </>
      }
    >
      <TriageContent />
    </Suspense>
  );
}

function TriageContent() {
  const searchParams = useSearchParams();
  const idsParam = searchParams.get("ids");
  const highlightIds = useMemo(() => new Set((idsParam ?? "").split(",").filter(Boolean).map(Number)), [idsParam]);

  const [claims, setClaims] = useState<FraudClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [assigning, setAssigning] = useState<number | null>(null);

  function load() {
    setLoading(true);
    fetch("/api/fraud-workbench/claims")
      .then((r) => r.json())
      .then((d) => setClaims(d.claims ?? []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  const sorted = [...claims]
    .filter((c) => statusFilter === "All" || c.status === statusFilter)
    .sort((a, b) => (b.fraud_score ?? 0) - (a.fraud_score ?? 0));

  async function assignToInvestigator(id: number) {
    setAssigning(id);
    try {
      const res = await fetch(`/api/fraud-workbench/claims/${id}/status`, { method: "POST" });
      if (!res.ok) throw new Error((await res.json()).error);
      setClaims((cs) => cs.map((c) => (c.id === id ? { ...c, status: "Investigating" } : c)));
    } finally {
      setAssigning(null);
    }
  }

  return (
    <>
      <AppHeader active="triage" />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-4">
          <h1 className="text-xl font-bold">Batch Triage Worklist</h1>
          <p className="text-sm text-muted-foreground">All processed claims, ranked by fraud score.</p>
        </div>

        <div className="mb-4">
          <GuardrailBanner />
        </div>

        <div className="mb-4 flex flex-wrap gap-1.5">
          {["All", ...STATUSES].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium",
                statusFilter === s ? "bg-[#0D2B54] text-white border-[#0D2B54]" : "hover:bg-muted"
              )}
            >
              {s}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
            <Loader2 className="mr-2 size-4 animate-spin" aria-hidden /> Loading claims…
          </div>
        ) : sorted.length === 0 ? (
          <div className="flex h-40 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
            No claims match this filter yet.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium"></th>
                  <th className="px-3 py-2 font-medium">Ref</th>
                  <th className="px-3 py-2 font-medium">Line</th>
                  <th className="px-3 py-2 font-medium">Score</th>
                  <th className="px-3 py-2 font-medium">Risk band</th>
                  <th className="px-3 py-2 font-medium">Scenario match</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((c) => (
                  <Fragment key={c.id}>
                    <tr
                      className={cn("cursor-pointer border-t hover:bg-muted/30", highlightIds.has(c.id) && "bg-amber-50 dark:bg-amber-950/30")}
                      onClick={() => setExpanded(expanded === c.id ? null : c.id)}
                    >
                      <td className="px-3 py-2">
                        <ChevronDown className={cn("size-3.5 transition-transform text-muted-foreground", expanded === c.id && "rotate-180")} aria-hidden />
                      </td>
                      <td className="px-3 py-2 font-mono text-xs">{c.claim_ref}</td>
                      <td className="px-3 py-2 capitalize">{c.product_line}</td>
                      <td className="px-3 py-2 tabular-nums font-semibold">{c.fraud_score ?? "—"}</td>
                      <td className="px-3 py-2">{c.risk_band ? <RiskBandChip band={c.risk_band} /> : "—"}</td>
                      <td className="px-3 py-2 text-xs text-muted-foreground">
                        {c.scenario_match ? `${c.scenario_match} (${c.scenario_confidence}%)` : "—"}
                      </td>
                      <td className="px-3 py-2 text-xs">{c.status}</td>
                      <td className="px-3 py-2" onClick={(e) => e.stopPropagation()}>
                        {c.status === "Open" ? (
                          <Button size="sm" variant="outline" disabled={assigning === c.id} onClick={() => assignToInvestigator(c.id)}>
                            {assigning === c.id ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <UserPlus className="size-3.5" aria-hidden />}
                            Assign to investigator
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                    </tr>
                    {expanded === c.id && (
                      <tr className="border-t bg-muted/20">
                        <td colSpan={8} className="px-3 py-3 text-xs">
                          <p className="text-muted-foreground">{c.claim_narrative}</p>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
