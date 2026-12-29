"use client";

import { useEffect, useMemo, useState } from "react";
import { Settings2, Plus, X, History, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { WorkbenchShell, UNDERWRITING_SUBNAV } from "@/components/workbench/shell";
import { StatusPill, type StatusTone } from "@/components/workbench/primitives";
import { DOCUMENT_KINDS } from "@/lib/underwriting-workbench/stq/doc-kinds";
import type { LondonMarketSettings, StqConfig } from "@/lib/underwriting-workbench/stq/types";

/**
 * A blank London-market section for a line that has none. Every number starts
 * empty, so saving it forces each limit to be chosen; copying another line's
 * figures in would be a limit nobody set for this one.
 */
const BLANK_LONDON_MARKET: LondonMarketSettings = {
  ourMarket: "",
  maxLinePct: NaN,
  maxGrossLineAmount: NaN,
  floodExposedSharePct: NaN,
  minRateAdequacy: NaN,
  fullLineRateAdequacy: NaN,
  maxBrokeragePct: NaN,
  minDeductible: NaN,
  requiredClauses: [],
  reinsurance: { quotaSharePct: NaN, xolRetention: NaN, xolLimit: NaN },
  facultative: { minCedantRetentionPct: NaN },
};

/**
 * Admin Studio: the settings an underwriting manager owns, edited without a deploy.
 *
 * Only settings a run actually reads are editable here. Anything that is code
 * (how a document is classified, which figure wins a conflict, how a risk is
 * scored) is shown read-only with the reason, because a box that looks
 * editable and changes nothing is worse than no box.
 */

interface Version {
  version: number;
  createdAt: string;
  changedBy: string;
  reason: string;
  changedSections: string[];
  config: StqConfig;
}
interface Connector { state: string; detail: string }
interface Payload {
  line: string;
  databaseConfigured: boolean;
  config: StqConfig;
  shipped: StqConfig;
  version: number | null;
  source: "file" | "database";
  history: Version[];
  connectors: Record<string, Connector>;
}

const SECTIONS = [
  { key: "docs", label: "Required documents", editable: true },
  { key: "fields", label: "Required fields", editable: true },
  { key: "validation", label: "Validation tolerances", editable: true },
  { key: "triage", label: "Triage and attention", editable: true },
  { key: "compliance", label: "Compliance and authority", editable: true },
  { key: "baselines", label: "Cycle-time baselines", editable: true },
  { key: "london", label: "London market and slips", editable: true },
  { key: "renewal", label: "Renewal change", editable: true },
  { key: "service", label: "Service standard", editable: true },
  { key: "cargo", label: "Marine cargo limits", editable: true },
  { key: "rules", label: "Classification and precedence", editable: false },
  { key: "connectors", label: "Connectors and email", editable: false },
  { key: "access", label: "Access control", editable: false },
  { key: "history", label: "Change history", editable: false },
] as const;
type SectionKey = (typeof SECTIONS)[number]["key"];

const KIND_LABEL: Record<string, string> = {
  loss_run: "Loss run",
  sov_schedule: "Schedule of values",
  acord_form: "Application / proposal form",
  survey_report: "Survey report",
  financial_statement: "Financial statement",
  narrative: "Covering narrative",
  mrc_slip: "Slip (Market Reform Contract)",
  cargo_declaration: "Cargo declaration (transits and sendings)",
};

const input = "w-full rounded-lg border border-wb-line bg-wb-surface px-3 py-2 text-[13px] outline-none focus:ring-1 focus:ring-wb-accent";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block text-[13px]">
      <span className="font-medium">{label}</span>
      {hint && <span className="mt-0.5 block text-[11px] text-wb-ink-muted">{hint}</span>}
      <div className="mt-1">{children}</div>
    </label>
  );
}

function NumberInput({ value, onChange, step = 1 }: { value: number; onChange: (n: number) => void; step?: number }) {
  return <input type="number" step={step} className={input} value={Number.isFinite(value) ? value : ""} onChange={(e) => onChange(e.target.value === "" ? NaN : Number(e.target.value))} />;
}

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-wb-line bg-wb-surface p-5">
      <h2 className="text-[15px] font-semibold">{title}</h2>
      {subtitle && <p className="mt-0.5 text-[12px] leading-relaxed text-wb-ink-muted">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function ReadOnly({ title, why, rows }: { title: string; why: string; rows: [string, string][] }) {
  return (
    <Card title={title} subtitle={why}>
      <dl className="divide-y divide-wb-line text-[13px]">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 py-2.5 sm:grid-cols-[220px_1fr]">
            <dt className="font-medium">{k}</dt>
            <dd className="text-wb-ink-muted">{v}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export default function AdminStudioPage() {
  const [line, setLine] = useState("property");
  const [data, setData] = useState<Payload | null>(null);
  const [draft, setDraft] = useState<StqConfig | null>(null);
  const [section, setSection] = useState<SectionKey>("docs");
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [changedBy, setChangedBy] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [newCountry, setNewCountry] = useState("");
  const [newClause, setNewClause] = useState({ code: "", name: "" });
  const [newWord, setNewWord] = useState({ theftAttractive: "", poorPacking: "" });

  async function load(l = line) {
    setError(null);
    try {
      const res = await fetch(`/api/underwriting-workbench/admin/config?line=${l}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
      setData(json);
      setDraft(structuredClone(json.config));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }
  useEffect(() => {
    void load(line);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line]);

  const dirty = useMemo(() => !!data && !!draft && JSON.stringify(data.config) !== JSON.stringify(draft), [data, draft]);
  const weightSum = draft ? Object.values(draft.triage.weights).reduce((n, w) => n + (Number.isFinite(w) ? w : 0), 0) : 0;

  function patch(fn: (d: StqConfig) => void) {
    setDraft((d) => {
      if (!d) return d;
      const next = structuredClone(d);
      fn(next);
      return next;
    });
    setNotice(null);
  }

  async function save() {
    if (!draft) return;
    setSaving(true);
    setErrors([]);
    setNotice(null);
    try {
      const res = await fetch("/api/underwriting-workbench/admin/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ line, config: draft, changed_by: changedBy, reason }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrors(json.errors ?? [json.error ?? `HTTP ${res.status}`]);
        return;
      }
      setNotice(`Saved as version ${json.version}. The next run uses it.`);
      setReason("");
      await load();
    } catch (e) {
      setErrors([e instanceof Error ? e.message : String(e)]);
    } finally {
      setSaving(false);
    }
  }

  const cfg = draft;
  const readOnlyDb = data ? !data.databaseConfigured : false;

  return (
    <WorkbenchShell
      active="underwriting"
      breadcrumb={["Admin Studio", "Configuration"]}
      subnav={UNDERWRITING_SUBNAV}
      subnavActive="admin"
      workspace={{ name: "Underwriting", scope: "Admin Studio" }}
      user={{ name: "Gazal Gupta", role: "Underwriter · signed in locally" }}
    >
      <div className="mx-auto max-w-6xl pb-32">
        <div className="mb-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-wb-ink-muted">Admin Studio</p>
          <h1 className="flex items-center gap-2 text-[26px] font-semibold tracking-tight">
            <Settings2 className="size-5 text-wb-accent" aria-hidden />
            Configuration
          </h1>
          <p className="text-sm text-wb-ink-muted">
            The rules each line runs on. A change is saved as a new version with who made it and why; the next run uses it, and earlier
            versions stay readable.
          </p>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          {([["property", "Property"], ["cyber", "Cyber"], ["marine_cargo", "Marine cargo"]] as const).map(([l, name]) => (
            <button
              key={l}
              onClick={() => (dirty && !confirm("Discard unsaved changes?") ? null : setLine(l))}
              className={cn("rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors", line === l ? "border-wb-accent bg-wb-accent text-wb-accent-ink" : "border-wb-line hover:bg-wb-canvas")}
            >
              {name}
            </button>
          ))}
          {data && (
            <span className="ml-2 text-xs text-wb-ink-muted">
              {data.version == null ? "Running on the shipped defaults" : `Running on version ${data.version}`}
            </span>
          )}
        </div>

        {error && <p className="mb-4 rounded-lg border border-wb-alert bg-wb-alert-surface px-4 py-3 text-sm text-wb-alert">{error}</p>}
        {readOnlyDb && (
          <p className="mb-4 rounded-lg border border-wb-warn bg-wb-warn-surface px-4 py-3 text-sm text-wb-warn">
            No database is configured, so changes cannot be saved. You can look, but settings stay as shipped.
          </p>
        )}

        <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
          <nav className="h-fit rounded-xl border border-wb-line bg-wb-surface p-2" aria-label="Settings sections">
            {SECTIONS.map((s) => (
              <button
                key={s.key}
                onClick={() => setSection(s.key)}
                className={cn("flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] font-medium transition-colors", section === s.key ? "bg-wb-accent-surface text-wb-accent" : "text-wb-ink-muted hover:bg-wb-canvas hover:text-wb-ink")}
              >
                {s.label}
                {!s.editable && <span className="text-[9px] font-semibold uppercase tracking-wider opacity-70">View</span>}
              </button>
            ))}
          </nav>

          <div className="space-y-5">
            {!cfg || !data ? (
              <div className="h-40 animate-pulse rounded-xl border border-wb-line bg-wb-surface" />
            ) : (
              <>
                {section === "docs" && (
                  <Card title="Required documents" subtitle="The insurer's checklist for this line. It decides what intake asks the broker for, and what blocks a quote. Each reason is shown to the broker.">
                    <div className="space-y-3">
                      {cfg.requiredDocuments.map((d, i) => (
                        <div key={i} className="rounded-lg border border-wb-line p-3">
                          <div className="grid gap-3 sm:grid-cols-[200px_1fr_auto]">
                            <Field label="Document type">
                              <select className={input} value={d.kind} onChange={(e) => patch((c) => { c.requiredDocuments[i].kind = e.target.value as typeof d.kind; })}>
                                {DOCUMENT_KINDS.map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
                              </select>
                            </Field>
                            <Field label="Name the broker sees">
                              <input className={input} value={d.label} onChange={(e) => patch((c) => { c.requiredDocuments[i].label = e.target.value; })} />
                            </Field>
                            <div className="flex items-end gap-3">
                              <label className="flex items-center gap-2 pb-2 text-[13px]">
                                <input type="checkbox" className="size-4 accent-wb-accent" checked={d.critical} onChange={(e) => patch((c) => { c.requiredDocuments[i].critical = e.target.checked; })} />
                                Required before a quote
                              </label>
                              <button aria-label="Remove document" className="mb-1.5 rounded p-1.5 text-wb-ink-muted hover:bg-wb-canvas hover:text-wb-alert" onClick={() => patch((c) => { c.requiredDocuments.splice(i, 1); })}>
                                <X className="size-4" />
                              </button>
                            </div>
                          </div>
                          <div className="mt-3">
                            <Field label="Why it is needed">
                              <textarea rows={2} className={input} value={d.why} onChange={(e) => patch((c) => { c.requiredDocuments[i].why = e.target.value; })} />
                            </Field>
                          </div>
                        </div>
                      ))}
                      <button className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-wb-accent" onClick={() => patch((c) => { c.requiredDocuments.push({ kind: "survey_report", label: "", critical: false, why: "" }); })}>
                        <Plus className="size-4" /> Add a document
                      </button>
                    </div>
                  </Card>
                )}

                {section === "fields" && (
                  <Card title="Required fields" subtitle="Facts a submission must state. A missing one is listed for the broker. The field key is what the parser reads, so only keys the extraction produces will ever be found.">
                    <div className="space-y-2">
                      {cfg.requiredFields.map((f, i) => (
                        <div key={i} className="grid items-end gap-3 sm:grid-cols-[220px_1fr_auto]">
                          <Field label="Field key"><input className={cn(input, "font-mono")} value={f.field} onChange={(e) => patch((c) => { c.requiredFields[i].field = e.target.value; })} /></Field>
                          <Field label="Name the broker sees"><input className={input} value={f.label} onChange={(e) => patch((c) => { c.requiredFields[i].label = e.target.value; })} /></Field>
                          <button aria-label="Remove field" className="mb-1.5 rounded p-1.5 text-wb-ink-muted hover:bg-wb-canvas hover:text-wb-alert" onClick={() => patch((c) => { c.requiredFields.splice(i, 1); })}><X className="size-4" /></button>
                        </div>
                      ))}
                      <button className="inline-flex items-center gap-1.5 pt-1 text-[13px] font-semibold text-wb-accent" onClick={() => patch((c) => { c.requiredFields.push({ field: "", label: "" }); })}><Plus className="size-4" /> Add a field</button>
                    </div>
                  </Card>
                )}

                {section === "validation" && (
                  <Card title="Validation tolerances" subtitle="How far two figures may differ before the pack is called inconsistent, and how old evidence may be.">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Total sum insured tolerance (%)" hint="Declared total against the sum of the rows."><NumberInput step={0.1} value={cfg.validation.totalTolerancePct} onChange={(n) => patch((c) => { c.validation.totalTolerancePct = n; })} /></Field>
                      <Field label="Revenue tolerance (%)" hint="Two revenue figures further apart than this conflict."><NumberInput step={0.1} value={cfg.validation.revenueTolerancePct} onChange={(n) => patch((c) => { c.validation.revenueTolerancePct = n; })} /></Field>
                      <Field label="Loss run age limit (years)" hint="Older loss runs are flagged."><NumberInput value={cfg.validation.maxLossRunAgeYears} onChange={(n) => patch((c) => { c.validation.maxLossRunAgeYears = n; })} /></Field>
                      <Field label="Survey age limit (months)" hint="An older survey no longer describes the risk."><NumberInput value={cfg.validation.maxSurveyAgeMonths} onChange={(n) => patch((c) => { c.validation.maxSurveyAgeMonths = n; })} /></Field>
                    </div>
                  </Card>
                )}

                {section === "triage" && (
                  <>
                    <Card title="Triage weights" subtitle="How much each factor counts towards how much attention a submission needs. They must add up to 1.">
                      <div className="grid gap-4 sm:grid-cols-3">
                        {Object.entries(cfg.triage.weights).map(([k, w]) => (
                          <Field key={k} label={k.replace(/_/g, " ")}><NumberInput step={0.05} value={w} onChange={(n) => patch((c) => { c.triage.weights[k] = n; })} /></Field>
                        ))}
                      </div>
                      <p className={cn("mt-3 text-[12px] font-semibold", Math.abs(weightSum - 1) < 0.001 ? "text-wb-good" : "text-wb-alert")}>Total {Math.round(weightSum * 1000) / 1000} {Math.abs(weightSum - 1) < 0.001 ? "" : "(must be 1)"}</p>
                    </Card>
                    <Card title="Attention bands" subtitle="A complexity score up to the first threshold is low attention, up to the second is medium, above is high. These are suggestions to the underwriter, never decisions.">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Low attention up to"><NumberInput value={cfg.triage.bands.green} onChange={(n) => patch((c) => { c.triage.bands.green = n; })} /></Field>
                        <Field label="Medium attention up to"><NumberInput value={cfg.triage.bands.amber} onChange={(n) => patch((c) => { c.triage.bands.amber = n; })} /></Field>
                        <Field label="Sum insured treated as maximal complexity (£)"><NumberInput value={cfg.triage.tivComplexityCeiling} onChange={(n) => patch((c) => { c.triage.tivComplexityCeiling = n; })} /></Field>
                        <Field label="Locations treated as maximal complexity"><NumberInput value={cfg.triage.locationComplexityCeiling} onChange={(n) => patch((c) => { c.triage.locationComplexityCeiling = n; })} /></Field>
                      </div>
                    </Card>
                  </>
                )}

                {section === "compliance" && (
                  <Card title="Compliance and authority" subtitle="Territories this line will not write, and the limits above which a senior underwriter must approve. Example values until set to the insurer's own delegation.">
                    <Field label="Restricted territories">
                      <div className="flex flex-wrap gap-1.5">
                        {cfg.compliance.restrictedCountries.map((c, i) => (
                          <span key={i} className="inline-flex items-center gap-1 rounded-full bg-wb-accent-surface px-2.5 py-1 text-[12px] font-medium text-wb-accent">
                            {c}
                            <button aria-label={`Remove ${c}`} onClick={() => patch((d) => { d.compliance.restrictedCountries.splice(i, 1); })}><X className="size-3" /></button>
                          </span>
                        ))}
                      </div>
                      <div className="mt-2 flex gap-2">
                        <input className={input} placeholder="e.g. Belarus" value={newCountry} onChange={(e) => setNewCountry(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && newCountry.trim()) { patch((d) => { d.compliance.restrictedCountries.push(newCountry.trim()); }); setNewCountry(""); } }} />
                        <button className="inline-flex items-center gap-1 rounded-lg border border-wb-line px-3 text-[13px] font-semibold" onClick={() => { if (newCountry.trim()) { patch((d) => { d.compliance.restrictedCountries.push(newCountry.trim()); }); setNewCountry(""); } }}><Plus className="size-4" /> Add</button>
                      </div>
                    </Field>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <Field label="Premium authority limit (£)"><NumberInput value={cfg.compliance.premiumAuthorityLimit} onChange={(n) => patch((d) => { d.compliance.premiumAuthorityLimit = n; })} /></Field>
                      <Field label="Sum insured authority limit (£)"><NumberInput value={cfg.compliance.tivAuthorityLimit} onChange={(n) => patch((d) => { d.compliance.tivAuthorityLimit = n; })} /></Field>
                    </div>
                  </Card>
                )}

                {section === "baselines" && (
                  <Card title="Cycle-time baselines" subtitle="Minutes the same work takes by hand. They are the other side of every time-saved figure, so say whether each was measured or assumed.">
                    <div className="space-y-2">
                      {cfg.baselineMinutes.map((s, i) => (
                        <div key={s.step} className="grid items-end gap-3 sm:grid-cols-[1fr_110px_150px]">
                          <div className="text-[13px]"><p className="font-medium">{s.label}</p><p className="font-mono text-[11px] text-wb-ink-muted">{s.step}</p></div>
                          <Field label="Minutes"><NumberInput value={s.manualMinutes} onChange={(n) => patch((c) => { c.baselineMinutes[i].manualMinutes = n; })} /></Field>
                          <Field label="Source">
                            <select className={input} value={s.source} onChange={(e) => patch((c) => { c.baselineMinutes[i].source = e.target.value as "assumption" | "observed"; })}>
                              <option value="assumption">Assumption</option>
                              <option value="observed">Observed</option>
                            </select>
                          </Field>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}

                {section === "london" && (
                  !cfg.londonMarket ? (
                    <Card title="London market and slips" subtitle="How we follow a lead on a Market Reform Contract: our line limits, the terms we need, the price we need and our outward reinsurance.">
                      <p className="text-[13px] text-wb-ink-muted">
                        This line has no London-market settings. A slip received on it is reported as not analysed, rather than judged against another line&apos;s limits.
                      </p>
                      <button className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-wb-accent" onClick={() => patch((c) => { c.londonMarket = structuredClone(BLANK_LONDON_MARKET); })}>
                        <Plus className="size-4" /> Set up London-market settings
                      </button>
                    </Card>
                  ) : (
                    <>
                      <Card title="Our line" subtitle="The suggested line starts at the maximum and is reduced step by step; the run shows each step. It is a suggestion: the underwriter writes and stamps the line.">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label="Our market, as on a slip" hint="Used to spot our own stamp among the written lines. Fictional in this build.">
                            <input className={input} value={cfg.londonMarket.ourMarket} onChange={(e) => patch((c) => { c.londonMarket!.ourMarket = e.target.value; })} />
                          </Field>
                          <Field label="Maximum line (% of the order)" hint="Where every suggested line starts."><NumberInput step={0.5} value={cfg.londonMarket.maxLinePct} onChange={(n) => patch((c) => { c.londonMarket!.maxLinePct = n; })} /></Field>
                          <Field label="Maximum gross line (£ of sum insured)" hint="Our share of the sum insured is capped at this."><NumberInput value={cfg.londonMarket.maxGrossLineAmount} onChange={(n) => patch((c) => { c.londonMarket!.maxGrossLineAmount = n; })} /></Field>
                          <Field label="Flood-exposed share that halves the line (%)" hint="Share of sum insured in flood zones 2 and 3, from the COPE profile."><NumberInput value={cfg.londonMarket.floodExposedSharePct} onChange={(n) => patch((c) => { c.londonMarket!.floodExposedSharePct = n; })} /></Field>
                        </div>
                      </Card>
                      <Card title="Price we need" subtitle="The leader's 100% premium divided by our own technical price for the same risk. 1.00 means the slip pays exactly our price. Without a technical price (no model on the run) the test is reported as not run, and the line is referred.">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label="Full line at or above (ratio)" hint="e.g. 1.00"><NumberInput step={0.01} value={cfg.londonMarket.fullLineRateAdequacy} onChange={(n) => patch((c) => { c.londonMarket!.fullLineRateAdequacy = n; })} /></Field>
                          <Field label="No line below (ratio)" hint="Between the two, the line is halved."><NumberInput step={0.01} value={cfg.londonMarket.minRateAdequacy} onChange={(n) => patch((c) => { c.londonMarket!.minRateAdequacy = n; })} /></Field>
                        </div>
                      </Card>
                      <Card title="The leader's terms" subtitle="Checked against the slip. A term that fails does not reduce the line; it makes the line subject to the term being amended, and the run is referred.">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label="Maximum brokerage (%)"><NumberInput step={0.5} value={cfg.londonMarket.maxBrokeragePct} onChange={(n) => patch((c) => { c.londonMarket!.maxBrokeragePct = n; })} /></Field>
                          <Field label="Minimum deductible (£ each and every loss)"><NumberInput value={cfg.londonMarket.minDeductible} onChange={(n) => patch((c) => { c.londonMarket!.minDeductible = n; })} /></Field>
                        </div>
                        <div className="mt-5">
                          <Field label="Clauses that must be on the slip" hint="Matched by reference in the slip's conditions, e.g. LMA3100.">
                            <ul className="divide-y divide-wb-line rounded-lg border border-wb-line">
                              {cfg.londonMarket.requiredClauses.length === 0 && <li className="px-3 py-2 text-[12px] text-wb-ink-muted">None. Any slip passes this check.</li>}
                              {cfg.londonMarket.requiredClauses.map((cl, i) => (
                                <li key={i} className="flex items-center justify-between gap-3 px-3 py-2 text-[13px]">
                                  <span><span className="font-mono font-semibold">{cl.code}</span> <span className="text-wb-ink-muted">{cl.name}</span></span>
                                  <button aria-label={`Remove ${cl.code}`} className="rounded p-1 text-wb-ink-muted hover:bg-wb-canvas hover:text-wb-alert" onClick={() => patch((c) => { c.londonMarket!.requiredClauses.splice(i, 1); })}><X className="size-4" /></button>
                                </li>
                              ))}
                            </ul>
                          </Field>
                          <div className="mt-2 grid gap-2 sm:grid-cols-[140px_1fr_auto]">
                            <input className={cn(input, "font-mono")} placeholder="LMA5400" value={newClause.code} onChange={(e) => setNewClause({ ...newClause, code: e.target.value })} />
                            <input className={input} placeholder="Clause name" value={newClause.name} onChange={(e) => setNewClause({ ...newClause, name: e.target.value })} />
                            <button
                              className="inline-flex items-center gap-1 rounded-lg border border-wb-line px-3 text-[13px] font-semibold"
                              onClick={() => {
                                if (!newClause.code.trim() || !newClause.name.trim()) return;
                                patch((c) => { c.londonMarket!.requiredClauses.push({ code: newClause.code.trim().toUpperCase(), name: newClause.name.trim() }); });
                                setNewClause({ code: "", name: "" });
                              }}
                            >
                              <Plus className="size-4" /> Add
                            </button>
                          </div>
                        </div>
                      </Card>
                      <Card title="Inward facultative reinsurance" subtitle="When the slip reinsures another insurer, how much of the risk that insurer must keep for its own account. A cedant keeping little has little reason to underwrite well.">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label="Cedant keeps at least (%)"><NumberInput value={cfg.londonMarket.facultative.minCedantRetentionPct} onChange={(n) => patch((c) => { c.londonMarket!.facultative.minCedantRetentionPct = n; })} /></Field>
                        </div>
                      </Card>
                      <Card title="Pricing our line" subtitle="The line sizes priced side by side on a slip, and the damage assumed at each flood-zone 2 or 3 site in the flood-event scenario. The suggested line is always added to the table.">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label="Line sizes to price (% of the order)" hint="Comma-separated, e.g. 5, 10, 15, 20, 25.">
                            <input
                              className={input}
                              value={(cfg.londonMarket.lineOptionsPct ?? []).join(", ")}
                              onChange={(e) =>
                                patch((c) => {
                                  c.londonMarket!.lineOptionsPct = e.target.value.split(",").map((x) => x.trim()).filter(Boolean).map(Number);
                                })
                              }
                            />
                          </Field>
                          <Field label="Flood-event damage at each exposed site (%)"><NumberInput value={cfg.londonMarket.floodEventDamagePct ?? NaN} onChange={(n) => patch((c) => { c.londonMarket!.floodEventDamagePct = n; })} /></Field>
                        </div>
                      </Card>
                      <Card title="Our treaty" subtitle="A quota share, then per-risk excess-of-loss layers. Each layer pays up to its limit for one risk and no more than its event limit for everything one event touches. Applied only to the placements ticked; any other slip is shown against the illustrative programme below, and says so.">
                        {!cfg.londonMarket.treaty ? (
                          <>
                            <p className="text-[13px] text-wb-ink-muted">No treaty is set. Every slip is shown against the illustrative programme.</p>
                            <button
                              className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-wb-accent"
                              onClick={() => patch((c) => { c.londonMarket!.treaty = { name: "", appliesTo: ["open_market"], quotaSharePct: NaN, layers: [{ name: "Layer 1", attachment: NaN, limit: NaN, eventLimit: NaN, reinstatements: NaN }] }; })}
                            >
                              <Plus className="size-4" /> Set up a treaty
                            </button>
                          </>
                        ) : (
                          <>
                            <div className="grid gap-4 sm:grid-cols-2">
                              <Field label="Treaty name" hint="Shown on the slip tab. Fictional in this build.">
                                <input className={input} value={cfg.londonMarket.treaty.name} onChange={(e) => patch((c) => { c.londonMarket!.treaty!.name = e.target.value; })} />
                              </Field>
                              <Field label="Quota share ceded (%)"><NumberInput value={cfg.londonMarket.treaty.quotaSharePct} onChange={(n) => patch((c) => { c.londonMarket!.treaty!.quotaSharePct = n; })} /></Field>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-4 text-[13px]">
                              <span className="font-medium">Covers</span>
                              {(["open_market", "facultative"] as const).map((p) => (
                                <label key={p} className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    className="size-4 accent-wb-accent"
                                    checked={cfg.londonMarket!.treaty!.appliesTo.includes(p)}
                                    onChange={(e) =>
                                      patch((c) => {
                                        const t = c.londonMarket!.treaty!;
                                        t.appliesTo = e.target.checked ? Array.from(new Set([...t.appliesTo, p])) : t.appliesTo.filter((x) => x !== p);
                                      })
                                    }
                                  />
                                  {p === "open_market" ? "Open-market business" : "Inward facultative reinsurance"}
                                </label>
                              ))}
                            </div>
                            <div className="mt-4 space-y-2">
                              {cfg.londonMarket.treaty.layers.map((L, i) => (
                                <div key={i} className="grid items-end gap-3 rounded-lg border border-wb-line p-3 sm:grid-cols-[1fr_1fr_1fr_1fr_110px_auto]">
                                  <Field label="Layer"><input className={input} value={L.name} onChange={(e) => patch((c) => { c.londonMarket!.treaty!.layers[i].name = e.target.value; })} /></Field>
                                  <Field label="Attaches above (£)"><NumberInput value={L.attachment} onChange={(n) => patch((c) => { c.londonMarket!.treaty!.layers[i].attachment = n; })} /></Field>
                                  <Field label="Limit each risk (£)"><NumberInput value={L.limit} onChange={(n) => patch((c) => { c.londonMarket!.treaty!.layers[i].limit = n; })} /></Field>
                                  <Field label="Event limit (£)"><NumberInput value={L.eventLimit} onChange={(n) => patch((c) => { c.londonMarket!.treaty!.layers[i].eventLimit = n; })} /></Field>
                                  <Field label="Reinstatements"><NumberInput value={L.reinstatements} onChange={(n) => patch((c) => { c.londonMarket!.treaty!.layers[i].reinstatements = n; })} /></Field>
                                  <button aria-label={`Remove ${L.name}`} className="mb-1.5 rounded p-1.5 text-wb-ink-muted hover:bg-wb-canvas hover:text-wb-alert" onClick={() => patch((c) => { c.londonMarket!.treaty!.layers.splice(i, 1); })}><X className="size-4" /></button>
                                </div>
                              ))}
                              <div className="flex flex-wrap gap-4">
                                <button
                                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-wb-accent"
                                  onClick={() =>
                                    patch((c) => {
                                      const t = c.londonMarket!.treaty!;
                                      const top = t.layers[t.layers.length - 1];
                                      t.layers.push({ name: `Layer ${t.layers.length + 1}`, attachment: top ? top.attachment + top.limit : NaN, limit: NaN, eventLimit: NaN, reinstatements: NaN });
                                    })
                                  }
                                >
                                  <Plus className="size-4" /> Add a layer
                                </button>
                                <button className="text-[13px] font-semibold text-wb-ink-muted hover:text-wb-alert" onClick={() => patch((c) => { delete c.londonMarket!.treaty; })}>Remove the treaty</button>
                              </div>
                              <p className="text-[11px] text-wb-ink-muted">Each layer must attach exactly where the one below runs out, so there is no gap or overlap; the event limit must be at least the limit.</p>
                            </div>
                          </>
                        )}
                      </Card>
                      <Card title="Illustrative programme" subtitle="Used for any slip the treaty does not cover: a quota share, then one excess-of-loss layer, with no event limit or reinstatements modelled. The slip tab says when this is the view being shown.">
                        <div className="grid gap-4 sm:grid-cols-3">
                          <Field label="Quota share ceded (%)"><NumberInput value={cfg.londonMarket.reinsurance.quotaSharePct} onChange={(n) => patch((c) => { c.londonMarket!.reinsurance.quotaSharePct = n; })} /></Field>
                          <Field label="Excess of loss retention (£)"><NumberInput value={cfg.londonMarket.reinsurance.xolRetention} onChange={(n) => patch((c) => { c.londonMarket!.reinsurance.xolRetention = n; })} /></Field>
                          <Field label="Excess of loss limit (£)"><NumberInput value={cfg.londonMarket.reinsurance.xolLimit} onChange={(n) => patch((c) => { c.londonMarket!.reinsurance.xolLimit = n; })} /></Field>
                        </div>
                      </Card>
                    </>
                  )
                )}

                {section === "renewal" && (
                  <Card title="Renewal change" subtitle="When a pack carries last year's schedule, each site is compared with its prior value. A site that is new, removed, or moved by more than this is flagged for a question to the broker.">
                    {cfg.renewal ? (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Flag a site that moved by more than (%)"><NumberInput value={cfg.renewal.flagPct} onChange={(n) => patch((c) => { c.renewal!.flagPct = n; })} /></Field>
                      </div>
                    ) : (
                      <>
                        <p className="text-[13px] text-wb-ink-muted">Not set for this line. Runs use the shipped threshold of 15% and record it on the result.</p>
                        <button className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-wb-accent" onClick={() => patch((c) => { c.renewal = { flagPct: NaN }; })}><Plus className="size-4" /> Set a threshold for this line</button>
                      </>
                    )}
                  </Card>
                )}

                {section === "service" && (
                  <Card title="Service standard" subtitle="The turnaround the desk promises. The Decision Centre counts an open submission older than this as over turnaround. Read from the property line's settings, because the Decision Centre lists every line on one book.">
                    {cfg.service ? (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Turnaround target (days)" hint="From the first receipt of the submission, not from a re-run."><NumberInput value={cfg.service.tatTargetDays} onChange={(n) => patch((c) => { c.service!.tatTargetDays = n; })} /></Field>
                      </div>
                    ) : (
                      <>
                        <p className="text-[13px] text-wb-ink-muted">Not set for this line. {line === "property" ? "The Decision Centre uses the shipped target of 7 days." : "The Decision Centre reads the property line's target, so this one would not be used."}</p>
                        {line === "property" && <button className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-wb-accent" onClick={() => patch((c) => { c.service = { tatTargetDays: NaN }; })}><Plus className="size-4" /> Set a target</button>}
                      </>
                    )}
                  </Card>
                )}

                {section === "cargo" && (
                  !cfg.cargo ? (
                    <Card title="Marine cargo limits" subtitle="Per-conveyance and per-location limits, and what counts as theft-attractive goods or exposed packing, for a cargo line.">
                      <p className="text-[13px] text-wb-ink-muted">This line carries no cargo settings, so no cargo declaration is assessed on it. They belong to the marine cargo line.</p>
                    </Card>
                  ) : (
                    <>
                      <Card title="Most in any one conveyance" subtitle="Each transit lane's 'maximum any one conveyance' is tested against the limit for how it travels. A lane over its limit is a single loss larger than we agreed to carry, and refers the risk.">
                        <div className="grid gap-4 sm:grid-cols-3">
                          {(["sea", "air", "road", "rail", "post"] as const).map((m) => (
                            <Field key={m} label={`${m === "post" ? "Post / courier" : m[0].toUpperCase() + m.slice(1)} (£)`}>
                              <NumberInput value={cfg.cargo!.conveyanceLimits[m]} onChange={(n) => patch((c) => { c.cargo!.conveyanceLimits[m] = n; })} />
                            </Field>
                          ))}
                        </div>
                      </Card>
                      <Card title="Most stock at any one location" subtitle="Read from the stock locations schedule. A warehouse holding more than this is an accumulation the line has not agreed to carry.">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label="Location limit (£)"><NumberInput value={cfg.cargo.locationLimit} onChange={(n) => patch((c) => { c.cargo!.locationLimit = n; })} /></Field>
                        </div>
                      </Card>
                      {(["theftAttractive", "poorPacking"] as const).map((k) => (
                        <Card
                          key={k}
                          title={k === "theftAttractive" ? "Theft-attractive goods" : "Exposed packing"}
                          subtitle={k === "theftAttractive" ? "Words matched in a lane's goods column. Their share of sendings sets the commodity score, and MC-1 asks for tracked, alarmed road vehicles." : "Words matched in a lane's packing column. Exposed packing lowers the commodity score."}
                        >
                          <div className="flex flex-wrap gap-1.5">
                            {cfg.cargo![k].map((w, i) => (
                              <span key={i} className="inline-flex items-center gap-1 rounded-full bg-wb-accent-surface px-2.5 py-1 text-[12px] font-medium text-wb-accent">
                                {w}
                                <button aria-label={`Remove ${w}`} onClick={() => patch((c) => { c.cargo![k].splice(i, 1); })}><X className="size-3" /></button>
                              </span>
                            ))}
                          </div>
                          <div className="mt-2 flex gap-2">
                            <input className={input} placeholder={k === "theftAttractive" ? "e.g. mobile phone" : "e.g. loose"} value={newWord[k]} onChange={(e) => setNewWord({ ...newWord, [k]: e.target.value })} />
                            <button
                              className="inline-flex items-center gap-1 rounded-lg border border-wb-line px-3 text-[13px] font-semibold"
                              onClick={() => {
                                if (!newWord[k].trim()) return;
                                patch((c) => { c.cargo![k].push(newWord[k].trim()); });
                                setNewWord({ ...newWord, [k]: "" });
                              }}
                            >
                              <Plus className="size-4" /> Add
                            </button>
                          </div>
                        </Card>
                      ))}
                    </>
                  )
                )}

                {section === "rules" && (
                  <>
                    <ReadOnly title="Document classification" why="Fixed in code. Documents are classified by reading their own content with the same rules every time, so the same bundle always gives the same result. Nothing here can be tuned by a prompt." rows={DOCUMENT_KINDS.map((k) => [KIND_LABEL[k], "Recognised by its headings, columns and wording; the screen shows the signals behind each call."])} />
                    <ReadOnly title="Value precedence" why="Fixed in code, on purpose. These are audit rules; changing one changes what every figure means." rows={[
                      ["Conflicting figures", "The total computed from the pack's own rows wins over a total the broker declared. Both are always shown, and the loser is never dropped."],
                      ["Sums insured on a quote", "Summed from the schedule rows, never from a summary sheet."],
                      ["A term nobody stated", "Reads \"not stated\". It is never filled with a market default."],
                      ["A check that did not run", "Is not a pass. It blocks the quote."],
                    ]} />
                    <ReadOnly title="Risk scoring" why="Fixed in code until scoring configuration is moved out of it. The risk dimensions, their weights and the rate table are set per line in the assessment pipeline, not in these files. Scores that a document can answer are computed, and a model's score is kept beside them." rows={[["Where to change it", "lib/underwriting-workbench/lines/ (one file per line)"], ["What the underwriter sees", "A suggested risk level and reasons, never a decision."]]} />
                  </>
                )}

                {section === "connectors" && (
                  <Card title="Connectors and email" subtitle="Read only. These come from the server's environment, so they are set where the app runs, not here.">
                    <ul className="divide-y divide-wb-line text-[13px]">
                      {([["Database", "database", "Stores runs, decisions and these settings."], ["Email (broker requests)", "email", "Resend. RESEND_API_KEY and RESEND_FROM_EMAIL."], ["Automatic reply to inbound email", "autoReply", "UW_INTAKE_AUTO_REPLY. Off unless set to true."], ["Language models", "models", "UC4_LLM_PROVIDER, with a fallback chain."], ["Sanctions list (OFSI)", "sanctions", "npm run fetch:ofsi. Without it, sanctions screening reports not run and blocks the quote."]] as const).map(([name, key, how]) => {
                        const c = data.connectors[key];
                        const tone: StatusTone = c.state === "ready" ? "good" : c.state === "missing" ? "warn" : "info";
                        return (
                          <li key={key} className="flex flex-wrap items-start justify-between gap-3 py-3">
                            <div><p className="font-medium">{name}</p><p className="text-[12px] text-wb-ink-muted">{how}</p><p className="mt-0.5 text-[12px]">{c.detail}</p></div>
                            <StatusPill tone={tone}>{c.state === "ready" ? "Connected" : c.state === "missing" ? "Not set" : c.state === "off" ? "Off" : "Info"}</StatusPill>
                          </li>
                        );
                      })}
                    </ul>
                  </Card>
                )}

                {section === "access" && (
                  <ReadOnly title="Access control" why="There is no sign-in in this build, so there is nobody to restrict. Anyone who can open this page can change the rules." rows={[
                    ["Who made a change", "Recorded as the name typed at save. It is not verified."],
                    ["Before this goes near real work", "Put sign-in in front of the app and restrict this screen to admin users."],
                  ]} />
                )}

                {section === "history" && (
                  <Card title="Change history" subtitle="Every saved version, newest first. Restoring loads an old version into the form; saving it makes a new version.">
                    {data.history.length === 0 ? (
                      <p className="text-[13px] text-wb-ink-muted">No changes yet. This line runs on the shipped defaults.</p>
                    ) : (
                      <ul className="divide-y divide-wb-line">
                        {data.history.map((h) => (
                          <li key={h.version} className="flex flex-wrap items-start justify-between gap-3 py-3 text-[13px]">
                            <div>
                              <p className="font-semibold"><History className="mr-1.5 inline size-3.5" aria-hidden />Version {h.version} <span className="font-normal text-wb-ink-muted">by {h.changedBy}, {new Date(h.createdAt).toLocaleString("en-GB")}</span></p>
                              <p className="mt-0.5 text-wb-ink-muted">{h.reason}</p>
                              <p className="mt-0.5 text-[11px] text-wb-ink-muted">Changed: {h.changedSections.join(", ") || "n/a"}</p>
                            </div>
                            <button className="inline-flex items-center gap-1.5 rounded-lg border border-wb-line px-3 py-1.5 text-[12px] font-semibold hover:bg-wb-canvas" onClick={() => { setDraft(structuredClone(h.config)); setSection("docs"); setNotice(`Version ${h.version} loaded. Review it, give a reason and save to restore it.`); }}>
                              <RotateCcw className="size-3.5" aria-hidden /> Restore
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <button className="mt-4 text-[12px] font-semibold text-wb-accent" onClick={() => { setDraft(structuredClone(data.shipped)); setSection("docs"); setNotice("Shipped defaults loaded. Give a reason and save to go back to them."); }}>Load the shipped defaults</button>
                  </Card>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {dirty && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-wb-line bg-wb-surface px-6 py-3 shadow-lg backdrop-blur lg:left-[248px]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-end gap-3 pr-20">
            <label className="w-48 text-[12px] font-medium">Your name<input className={cn(input, "mt-1")} value={changedBy} onChange={(e) => setChangedBy(e.target.value)} /></label>
            <label className="min-w-[260px] flex-1 text-[12px] font-medium">Why are you changing this?<input className={cn(input, "mt-1")} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Kept with the change, at least ten characters" /></label>
            <button className="rounded-lg border border-wb-line px-4 py-2 text-sm font-semibold hover:bg-wb-canvas" onClick={() => { setDraft(structuredClone(data!.config)); setErrors([]); }}>Discard</button>
            <button disabled={saving || readOnlyDb} onClick={() => void save()} className={cn("rounded-lg px-5 py-2 text-sm font-semibold", saving || readOnlyDb ? "cursor-not-allowed bg-wb-unknown-surface text-wb-unknown" : "bg-wb-accent text-wb-accent-ink hover:bg-wb-accent-hover")}>{saving ? "Saving…" : "Save as a new version"}</button>
          </div>
          {errors.length > 0 && <ul className="mx-auto mt-2 max-w-6xl space-y-0.5 text-[12px] text-wb-alert">{errors.map((e) => <li key={e}>· {e}</li>)}</ul>}
        </div>
      )}
      {notice && !dirty && <p className="fixed bottom-4 left-1/2 z-30 -translate-x-1/2 rounded-lg bg-wb-good px-4 py-2 text-sm font-semibold text-wb-accent-ink shadow-lg">{notice}</p>}
      {notice && dirty && <p className="mx-auto mt-4 max-w-6xl rounded-lg bg-wb-info-surface px-4 py-2 text-[13px] text-wb-info">{notice}</p>}
    </WorkbenchShell>
  );
}
