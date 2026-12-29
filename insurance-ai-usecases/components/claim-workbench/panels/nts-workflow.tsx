"use client";

import { useState } from "react";
import { Ban, CheckCircle2, CircleDot, Lock, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { fmtMoney, Pill } from "@/components/claim-workbench/panels/nts-dossier";
import type { ClaimDossier } from "@/lib/claim-workbench/nts/types";
import type { Actor, CaseAction, CaseFile, CoverageDecision, GateStatus } from "@/lib/claim-workbench/nts/workflow";

// The human half of the flow. Nothing on this panel decides anything: each
// button posts one action by one named person to the server, where the gate
// either records it or refuses it with a reason. A refusal is shown as-is.

const ROLES = ["Claims handler", "Senior adjuster", "Head of Property Claims", "Large Loss Committee"];

const COVERAGE_OPTIONS: { value: CoverageDecision; label: string }[] = [
  { value: "confirm_cover", label: "Confirm cover" },
  { value: "reserve_rights", label: "Reserve rights and investigate" },
  { value: "request_information", label: "Request information from the broker" },
  { value: "refer", label: "Refer for technical review" },
  { value: "propose_repudiation", label: "Propose repudiation (needs a second approval)" },
];

const inputCls = "w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-900 focus:border-[#0A7A8C] focus:outline-none focus:ring-1 focus:ring-[#0A7A8C]";

function GateIcon({ status }: { status: GateStatus["status"] }) {
  if (status === "done") return <CheckCircle2 className="size-4 text-emerald-600" aria-hidden />;
  if (status === "blocked") return <Lock className="size-4 text-slate-400" aria-hidden />;
  if (status === "not_required") return <Ban className="size-4 text-slate-300" aria-hidden />;
  return <CircleDot className="size-4 text-[#0A7A8C]" aria-hidden />;
}

function Gate({ g, children }: { g: GateStatus; children?: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <p className="flex items-center gap-2 text-xs font-semibold text-slate-900">
        <GateIcon status={g.status} /> {g.title}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-slate-600">{g.summary}</p>
      {children}
    </div>
  );
}

export function NtsWorkflow({
  dossier,
  caseFile,
  gates,
  pending,
  refusal,
  onAction,
}: {
  dossier: ClaimDossier;
  caseFile: CaseFile;
  gates: GateStatus[];
  pending: boolean;
  refusal: string | null;
  onAction: (action: CaseAction) => void;
}) {
  const cur = caseFile.currency;
  const [actor, setActor] = useState<Actor>({ name: "", role: ROLES[1] });
  const [decision, setDecision] = useState<CoverageDecision>("reserve_rights");
  const [coverageReason, setCoverageReason] = useState("");
  const [reserveAmount, setReserveAmount] = useState(String(caseFile.reserve.recommended ?? ""));
  const [reserveReason, setReserveReason] = useState("");
  const [payKind, setPayKind] = useState<"interim" | "final">("interim");
  const [payAmount, setPayAmount] = useState("");
  const [payee, setPayee] = useState(dossier.facts.insured_name ?? "");
  const [payRefs, setPayRefs] = useState<Record<string, string>>({});
  const [agreementRefs, setAgreementRefs] = useState<Record<string, string>>({});
  const [riRef, setRiRef] = useState("");
  const [siuReason, setSiuReason] = useState("");
  const [recoveryReason, setRecoveryReason] = useState("");
  const [closeReason, setCloseReason] = useState("");

  const closed = caseFile.closed != null;
  const named = actor.name.trim().length > 0;
  const disabled = pending || closed || !named;
  const gate = (g: GateStatus["gate"]) => gates.find((x) => x.gate === g) as GateStatus;
  const repudiationPending = caseFile.coverage.decision === "propose_repudiation" && !caseFile.coverage.repudiation?.approvedBy && caseFile.state !== "REPUDIATED";
  const latestAgreement = (party: string) => [...caseFile.market.agreements].reverse().find((a) => a.party === party);

  return (
    <div className="rounded-xl border border-[#0D2B54]/20 bg-white shadow-sm">
      <div className="rounded-t-xl bg-[#0D2B54] px-4 py-3 text-white">
        <p className="text-sm font-semibold">Human decisions — the gates to settlement</p>
        <p className="mt-0.5 text-[11px] text-slate-300">
          The pipeline stops at adjuster review. Each step below is taken by a named person and enforced on the server; a refused action says why. Reading dossier version {caseFile.dossierVersion}.
        </p>
      </div>

      <div className="space-y-4 p-4">
        <div className="rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-800"><UserRound className="size-3.5" aria-hidden /> Acting as</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <input className={inputCls} placeholder="Your name" value={actor.name} onChange={(e) => setActor({ ...actor, name: e.target.value })} aria-label="Your name" />
            <select className={inputCls} value={actor.role} onChange={(e) => setActor({ ...actor, role: e.target.value })} aria-label="Your role">
              {ROLES.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500">There is no sign-on in this demonstration, so the role is self-declared. Change the name and role to act as the second person a gate requires.</p>
        </div>

        {refusal && (
          <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-900">
            <p className="font-semibold">Refused by the gate</p>
            <p className="mt-0.5 leading-relaxed">{refusal}</p>
          </div>
        )}

        {/* Coverage */}
        <Gate g={gate("coverage")}>
          {caseFile.coverage.reason && <p className="mt-1 text-[11px] italic text-slate-500">Reason on file: “{caseFile.coverage.reason}”</p>}
          {caseFile.state !== "REPUDIATED" && (
            <div className="mt-2 space-y-2">
              <select className={inputCls} value={decision} onChange={(e) => setDecision(e.target.value as CoverageDecision)} aria-label="Coverage decision">
                {COVERAGE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <textarea className={inputCls} rows={2} placeholder="Reason — required when departing from the recommendation, reserving rights or proposing repudiation" value={coverageReason} onChange={(e) => setCoverageReason(e.target.value)} aria-label="Reason for the coverage decision" />
              <div className="flex flex-wrap gap-2">
                <Button size="sm" disabled={disabled} onClick={() => onAction({ type: "decide_coverage", actor, decision, reason: coverageReason })}>Record coverage decision</Button>
                {repudiationPending && <Button size="sm" variant="outline" disabled={disabled} onClick={() => onAction({ type: "approve_repudiation", actor, reason: coverageReason })}>Approve repudiation (second person)</Button>}
                {caseFile.state === "INFORMATION_REQUESTED" && <Button size="sm" variant="outline" disabled={disabled} onClick={() => onAction({ type: "information_received", actor })}>Record information received</Button>}
              </div>
            </div>
          )}
        </Gate>

        {/* Reserve */}
        <Gate g={gate("reserve")}>
          {caseFile.reserve.reviewNeeded && <p className="mt-1.5 rounded-md bg-amber-50 px-2 py-1.5 text-[11px] text-amber-900 ring-1 ring-amber-200">Review needed: {caseFile.reserve.reviewNeeded}</p>}
          {gate("reserve").status !== "not_required" && (
            <div className="mt-2 space-y-2">
              <div className="grid gap-2 sm:grid-cols-[160px_1fr]">
                <input className={inputCls} inputMode="numeric" placeholder={`Amount (${cur})`} value={reserveAmount} onChange={(e) => setReserveAmount(e.target.value)} aria-label="Reserve amount" />
                <input className={inputCls} placeholder="Reason — required if different from the recommended reserve" value={reserveReason} onChange={(e) => setReserveReason(e.target.value)} aria-label="Reason for the reserve" />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" disabled={disabled} onClick={() => onAction({ type: "propose_reserve", actor, amount: Number(reserveAmount.replace(/,/g, "")), reason: reserveReason })}>Propose reserve</Button>
                <Button size="sm" variant="outline" disabled={disabled || caseFile.reserve.proposed == null || caseFile.reserve.approved != null} onClick={() => onAction({ type: "approve_reserve", actor })}>Approve reserve (second person)</Button>
              </div>
            </div>
          )}
        </Gate>

        {/* Market */}
        <Gate g={gate("market")}>
          {dossier.market.agreementsRequired.length > 0 && (
            <ul className="mt-2 space-y-2">
              {dossier.market.agreementsRequired.map((a) => {
                const got = latestAgreement(a.party);
                return (
                  <li key={a.party} className="rounded-md bg-slate-50 p-2 ring-1 ring-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-medium text-slate-800">{a.party}</p>
                      <Pill value={got ? (got.agreed ? "PASS" : "FAIL") : "REVIEW"} />
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">{got ? `${got.agreed ? "Agreed" : "Does not agree"} — reference ${got.reference}, recorded by ${got.recordedBy.name}.` : a.why}</p>
                    <div className="mt-1.5 grid gap-2 sm:grid-cols-[1fr_auto_auto]">
                      <input className={inputCls} placeholder="Reference of the insurer's response" value={agreementRefs[a.party] ?? ""} onChange={(e) => setAgreementRefs({ ...agreementRefs, [a.party]: e.target.value })} aria-label={`Agreement reference for ${a.party}`} />
                      <Button size="sm" variant="outline" disabled={disabled} onClick={() => onAction({ type: "record_market_agreement", actor, party: a.party, agreed: true, reference: agreementRefs[a.party] ?? "" })}>Record agreement</Button>
                      <Button size="sm" variant="outline" disabled={disabled} onClick={() => onAction({ type: "record_market_agreement", actor, party: a.party, agreed: false, reference: agreementRefs[a.party] ?? "" })}>Record refusal</Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {dossier.market.reinsurance?.notificationRequired && !caseFile.market.reinsurerNotified && (
            <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_auto]">
              <input className={inputCls} placeholder="Reference under which the loss advice was sent to reinsurers" value={riRef} onChange={(e) => setRiRef(e.target.value)} aria-label="Reinsurer loss advice reference" />
              <Button size="sm" variant="outline" disabled={disabled} onClick={() => onAction({ type: "record_reinsurer_notification", actor, reference: riRef })}>Record loss advice sent</Button>
            </div>
          )}
        </Gate>

        {/* SIU */}
        <Gate g={gate("siu")}>
          {caseFile.siu.reason && <p className="mt-1 text-[11px] italic text-slate-500">Reason on file: “{caseFile.siu.reason}”</p>}
          <div className="mt-2 space-y-2">
            <input className={inputCls} placeholder="Reason — required for any SIU decision" value={siuReason} onChange={(e) => setSiuReason(e.target.value)} aria-label="Reason for the SIU decision" />
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" disabled={disabled} onClick={() => onAction({ type: "decide_siu", actor, decision: "referred", reason: siuReason })}>Refer to SIU</Button>
              <Button size="sm" variant="outline" disabled={disabled} onClick={() => onAction({ type: "decide_siu", actor, decision: "not_referred", reason: siuReason })}>Do not refer</Button>
              {caseFile.siu.decision === "referred" && <Button size="sm" variant="outline" disabled={disabled} onClick={() => onAction({ type: "decide_siu", actor, decision: "cleared", reason: siuReason })}>Clear (SIU, second person)</Button>}
            </div>
          </div>
        </Gate>

        {/* Payment */}
        <Gate g={gate("payment")}>
          {gate("payment").status !== "not_required" && (
            <div className="mt-2 space-y-2">
              <div className="grid gap-2 sm:grid-cols-[110px_150px_1fr]">
                <select className={inputCls} value={payKind} onChange={(e) => setPayKind(e.target.value as "interim" | "final")} aria-label="Payment type">
                  <option value="interim">Interim</option>
                  <option value="final">Final</option>
                </select>
                <input className={inputCls} inputMode="numeric" placeholder={`Amount (${cur})`} value={payAmount} onChange={(e) => setPayAmount(e.target.value)} aria-label="Payment amount" />
                <input className={inputCls} placeholder="Payee — screened against the OFSI list at this gate" value={payee} onChange={(e) => setPayee(e.target.value)} aria-label="Payee" />
              </div>
              <Button size="sm" disabled={disabled} onClick={() => onAction({ type: "request_payment", actor, kind: payKind, amount: Number(payAmount.replace(/,/g, "")), payee })}>Request payment</Button>
            </div>
          )}
          {caseFile.payments.length > 0 && (
            <ul className="mt-3 space-y-2">
              {caseFile.payments.map((p) => (
                <li key={p.id} className="rounded-md bg-slate-50 p-2 text-xs ring-1 ring-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium text-slate-800">{p.id} · {p.kind} · {fmtMoney(p.amount, cur)} → {p.payee}</p>
                    <Pill value={p.status === "paid" ? "PASS" : p.status === "rejected" ? "FAIL" : "REVIEW"} />
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {p.status.replace(/_/g, " ")} · requested by {p.requestedBy.name}{p.approvedBy ? ` · approved by ${p.approvedBy.name}` : ` · needs ${p.requiredLevel}`}{p.paidReference ? ` · reference ${p.paidReference}` : ""}
                  </p>
                  {p.status === "requested" && (
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" disabled={disabled} onClick={() => onAction({ type: "approve_payment", actor, paymentId: p.id })}>Approve (second person)</Button>
                    </div>
                  )}
                  {p.status === "approved_awaiting_release" && (
                    <div className="mt-1.5 grid gap-2 sm:grid-cols-[1fr_auto]">
                      <input className={inputCls} placeholder="Bank / finance-system reference, once released outside this system" value={payRefs[p.id] ?? ""} onChange={(e) => setPayRefs({ ...payRefs, [p.id]: e.target.value })} aria-label={`Payment reference for ${p.id}`} />
                      <Button size="sm" variant="outline" disabled={disabled} onClick={() => onAction({ type: "confirm_paid", actor, paymentId: p.id, reference: payRefs[p.id] ?? "" })}>Confirm as paid</Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Gate>

        {/* Recovery */}
        <Gate g={gate("recovery")}>
          {caseFile.recovery.reason && <p className="mt-1 text-[11px] italic text-slate-500">Reason on file: “{caseFile.recovery.reason}”</p>}
          {gate("recovery").status !== "not_required" && (
            <div className="mt-2 space-y-2">
              <input className={inputCls} placeholder="Reason — required either way" value={recoveryReason} onChange={(e) => setRecoveryReason(e.target.value)} aria-label="Reason for the recovery decision" />
              <div className="flex flex-wrap gap-2">
                <Button size="sm" disabled={disabled} onClick={() => onAction({ type: "decide_recovery", actor, pursue: true, reason: recoveryReason })}>Pursue recovery</Button>
                <Button size="sm" variant="outline" disabled={disabled} onClick={() => onAction({ type: "decide_recovery", actor, pursue: false, reason: recoveryReason })}>Do not pursue</Button>
              </div>
            </div>
          )}
        </Gate>

        {/* Underwriting feedback */}
        <Gate g={gate("underwriting")}>
          {gate("underwriting").status === "open" && (
            <Button className="mt-2" size="sm" variant="outline" disabled={disabled} onClick={() => onAction({ type: "release_uw_feedback", actor })}>Release findings to underwriting</Button>
          )}
        </Gate>

        {/* Closure */}
        <Gate g={gate("closure")}>
          {!closed && (
            <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_auto]">
              <input className={inputCls} placeholder="Closing reason" value={closeReason} onChange={(e) => setCloseReason(e.target.value)} aria-label="Closing reason" />
              <Button size="sm" variant="outline" disabled={disabled} onClick={() => onAction({ type: "close", actor, reason: closeReason })}>Close claim</Button>
            </div>
          )}
        </Gate>

        {/* Log */}
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Decision log — {caseFile.events.length} entr{caseFile.events.length === 1 ? "y" : "ies"}</p>
          {caseFile.events.length === 0 ? (
            <p className="mt-1 text-xs text-slate-500">No one has acted on this claim yet.</p>
          ) : (
            <ol className="mt-1 space-y-1.5">
              {caseFile.events.map((e, i) => (
                <li key={i} className={cn("rounded-md px-2 py-1.5 text-[11px] leading-snug", e.override ? "bg-amber-50 ring-1 ring-amber-200" : "bg-slate-50")}>
                  <p className="text-slate-800">
                    <span className="font-semibold">{e.action}</span> — {e.actor.name}, {e.actor.role}
                    {e.override && <span className="ml-1.5 font-semibold text-amber-800">· override of the recommendation</span>}
                  </p>
                  <p className="text-slate-600">{e.detail}</p>
                  {e.reason && <p className="italic text-slate-500">“{e.reason}”</p>}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
