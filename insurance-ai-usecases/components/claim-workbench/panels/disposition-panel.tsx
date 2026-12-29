"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Banknote,
  Check,
  Gavel,
  Handshake,
  Loader2,
  Play,
  Quote,
  ShieldAlert,
  Wallet,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BandChip } from "@/components/claim-workbench/panels/status";
import { AgentCard, AuditEntry, Field } from "@/components/claim-workbench/panels/agent-card";

const gbp = (n: number) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(n);

export interface DispositionResponse {
  claim_id: number;
  processing_time_ms: number;
  total_tokens: number;
  litigation: {
    litigation_band: string;
    litigation_score: number;
    factors: { factor: string; quote: string; weight: string }[];
    rationale: string;
    mitigating_actions: string[];
  };
  settlement: {
    settlement_recommended: number | null;
    settlement_min: number | null;
    settlement_max: number | null;
    rationale: string;
    basis: string[];
  };
  reserve_review: {
    reserve_revised: number;
    change_direction: string;
    rationale: string;
    drivers: string[];
  };
  payment: {
    recommend_payment: boolean;
    payment_type: string | null;
    amount: number | null;
    payee: string | null;
    reason: string;
    blocked_reason: string | null;
  };
  payment_request_id: number | null;
}

export interface PaymentRequest {
  id: number;
  amount: number;
  payee: string;
  payment_type: string;
  reason: string;
  status: string;
  approved_by: string | null;
  rejection_reason: string | null;
}

// Post-triage disposition phase (agents 10-13). Triggered by the handler
// when a claim moves past triage, not automatically at FNOL.
export function DispositionPanel({
  claimId,
  claimStatus,
  audit,
  result,
  payments,
  running,
  onRun,
  onPaymentAction,
}: {
  claimId: number;
  claimStatus: string;
  audit: Record<string, AuditEntry> | null;
  result: DispositionResponse | null;
  payments: PaymentRequest[];
  running: boolean;
  onRun: () => void;
  onPaymentAction: (paymentId: number, action: string, rejectionReason?: string) => Promise<void>;
}) {
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  async function act(paymentId: number, action: string, reason?: string) {
    setPendingId(paymentId);
    try {
      await onPaymentAction(paymentId, action, reason);
      setRejectingId(null);
      setRejectReason("");
    } finally {
      setPendingId(null);
    }
  }

  if (!result) {
    return (
      <section className="rounded-xl border bg-card p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Gavel className="size-4" aria-hidden />
            Disposition phase
          </h3>
          <span className="text-xs text-muted-foreground">status: {claimStatus}</span>
        </div>
        <p className="mb-3 text-sm text-muted-foreground">
          Litigation propensity, settlement recommendation, reserve review, and a payment
          recommendation for human approval. Run this once the claim has moved past initial triage.
        </p>
        <Button size="sm" onClick={onRun} disabled={running}>
          {running ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <Play className="size-4" aria-hidden />
          )}
          {running ? "Running disposition…" : "Run disposition phase"}
        </Button>
      </section>
    );
  }

  const { litigation, settlement, reserve_review: reserveReview, payment } = result;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      {/* Agent 10 — litigation propensity */}
      <AgentCard
        agentKey="agent10_litigation"
        title="Agent 10 — Litigation Propensity"
        audit={audit}
        claimId={claimId}
        badge={<BandChip band={litigation.litigation_band} prefix="Litigation" />}
      >
        <Field label="Score">{litigation.litigation_score}/100</Field>
        <p className="text-sm">{litigation.rationale}</p>
        {litigation.factors.length > 0 && (
          <ul className="space-y-2">
            {litigation.factors.map((f, i) => (
              <li key={i} className="rounded-md border-l-2 border-amber-400 bg-muted p-2">
                <p className="text-sm font-medium">
                  {f.factor}{" "}
                  <span className="text-xs font-normal text-muted-foreground">({f.weight})</span>
                </p>
                <p className="mt-1 flex items-start gap-1.5 text-xs italic text-muted-foreground">
                  <Quote className="mt-0.5 size-3 shrink-0" aria-hidden />
                  &ldquo;{f.quote}&rdquo;
                </p>
              </li>
            ))}
          </ul>
        )}
        {litigation.mitigating_actions.length > 0 && (
          <div>
            <p className="mb-1 text-xs font-semibold text-muted-foreground">Mitigating actions</p>
            <ol className="list-decimal space-y-0.5 pl-5 text-sm">
              {litigation.mitigating_actions.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ol>
          </div>
        )}
      </AgentCard>

      {/* Agent 11 — settlement recommendation */}
      <AgentCard
        agentKey="agent11_settlement"
        title="Agent 11 — Settlement Recommendation"
        audit={audit}
        claimId={claimId}
        badge={
          <span className="text-xs font-semibold">
            {settlement.settlement_recommended != null
              ? gbp(settlement.settlement_recommended)
              : "No recommendation"}
          </span>
        }
      >
        <p className="rounded-md border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">
          <ShieldAlert className="mr-1 inline size-3.5" aria-hidden />
          Internal only. Settlement figures are never included in customer-facing correspondence.
        </p>
        {settlement.settlement_recommended != null && (
          <Field label="Range">
            {settlement.settlement_min != null ? gbp(settlement.settlement_min) : "—"} —{" "}
            {settlement.settlement_max != null ? gbp(settlement.settlement_max) : "—"}
          </Field>
        )}
        <p className="text-sm">{settlement.rationale}</p>
        {settlement.basis.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {settlement.basis.map((b, i) => (
              <span key={i} className="rounded bg-muted px-1.5 py-0.5 text-[11px]">
                {b}
              </span>
            ))}
          </div>
        )}
      </AgentCard>

      {/* Agent 12 — reserve review */}
      <AgentCard
        agentKey="agent12_reserve_review"
        title="Agent 12 — Reserve Review"
        audit={audit}
        claimId={claimId}
        badge={
          <span className="flex items-center gap-1.5 text-xs font-semibold">
            <Handshake className="size-3.5" aria-hidden />
            {gbp(reserveReview.reserve_revised)} ({reserveReview.change_direction})
          </span>
        }
      >
        <p className="text-sm">{reserveReview.rationale}</p>
        {reserveReview.drivers.length > 0 && (
          <ul className="space-y-0.5 text-xs text-muted-foreground">
            {reserveReview.drivers.map((d, i) => (
              <li key={i}>• {d}</li>
            ))}
          </ul>
        )}
      </AgentCard>

      {/* Agent 13 — payment recommendation */}
      <AgentCard
        agentKey="agent13_payment"
        title="Agent 13 — Payment Recommendation"
        audit={audit}
        claimId={claimId}
        badge={
          payment.recommend_payment ? (
            <span className="flex items-center gap-1.5 text-xs font-semibold">
              <Banknote className="size-3.5" aria-hidden />
              {payment.amount != null ? gbp(payment.amount) : "—"}
            </span>
          ) : (
            <BandChip band="MEDIUM" prefix="No payment" />
          )
        }
      >
        {payment.recommend_payment ? (
          <>
            <Field label="Type">{payment.payment_type ?? "—"}</Field>
            <Field label="Payee">{payment.payee ?? "—"}</Field>
            <p className="text-sm">{payment.reason}</p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            {payment.blocked_reason ?? payment.reason}
          </p>
        )}
      </AgentCard>

      {/* Payment approval queue — the human gate */}
      {payments.length > 0 && (
        <section className="rounded-xl border bg-card p-4">
          <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold">
            <Wallet className="size-4" aria-hidden />
            Payment approval queue
          </h3>
          <p className="mb-3 text-xs text-muted-foreground">
            No payment is made by this system. Approving records an authorisation decision;
            marking Paid confirms a transfer made in the finance system.
          </p>
          <ul className="space-y-2">
            {payments.map((p) => (
              <li key={p.id} className="rounded-md border p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">
                      {gbp(Number(p.amount))} — {p.payment_type}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Payee: {p.payee}
                      {p.approved_by ? ` · decided by ${p.approved_by}` : ""}
                    </p>
                  </div>
                  <span
                    className={
                      p.status === "Paid"
                        ? "rounded-full border border-green-200 bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-300"
                        : p.status === "Rejected"
                          ? "rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                          : "rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300"
                    }
                  >
                    {p.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{p.reason}</p>
                {p.rejection_reason && (
                  <p className="mt-1 text-xs text-red-700 dark:text-red-400">
                    Rejected: {p.rejection_reason}
                  </p>
                )}

                {p.status === "Pending Approval" && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => act(p.id, "Approved")}
                      disabled={pendingId === p.id}
                    >
                      {pendingId === p.id ? (
                        <Loader2 className="size-3.5 animate-spin" aria-hidden />
                      ) : (
                        <Check className="size-3.5" aria-hidden />
                      )}
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setRejectingId(rejectingId === p.id ? null : p.id)}
                      disabled={pendingId === p.id}
                    >
                      <X className="size-3.5" aria-hidden />
                      Reject
                    </Button>
                  </div>
                )}
                {rejectingId === p.id && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <input
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Reason for rejection"
                      className="flex-1 rounded-md border bg-background px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => act(p.id, "Rejected", rejectReason)}
                      disabled={pendingId === p.id || !rejectReason.trim()}
                    >
                      Confirm rejection
                    </Button>
                  </div>
                )}
                {p.status === "Approved" && (
                  <div className="mt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => act(p.id, "Paid")}
                      disabled={pendingId === p.id}
                    >
                      {pendingId === p.id ? (
                        <Loader2 className="size-3.5 animate-spin" aria-hidden />
                      ) : (
                        <Banknote className="size-3.5" aria-hidden />
                      )}
                      Mark as paid
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </motion.div>
  );
}
