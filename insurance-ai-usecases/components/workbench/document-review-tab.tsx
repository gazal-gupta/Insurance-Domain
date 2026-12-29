"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusPill, type StatusTone } from "@/components/workbench/primitives";
import { DocumentViewer, DOC_KIND_LABEL, type StoredDoc } from "@/components/workbench/run-journey";
import type { RiskDossier } from "@/lib/underwriting-workbench/stq/types";
import type { FieldRead, FieldUse } from "@/lib/underwriting-workbench/stq/fields-read";
import { OVERRIDE_FIELDS, MIN_REASON_LENGTH, type OverrideField, type FieldOverride } from "@/lib/underwriting-workbench/stq/field-overrides";

/**
 * Document review: every file the submission arrived with, beside the details
 * picked from it and whether the run used them.
 *
 * Arranged from the saved dossier. Nothing is re-read and no model is called;
 * the values and locators are the parsers' own.
 */

const USE_LABEL: Record<FieldUse, { text: string; tone: StatusTone }> = {
  used: { text: "Used in run", tone: "good" },
  compared: { text: "Compared, not used", tone: "warn" },
  read: { text: "Read only", tone: "unknown" },
};

export function DocumentReviewTab({ runId, d }: { runId: string; d: RiskDossier }) {
  const [docs, setDocs] = useState<StoredDoc[] | null>(null);
  const [note, setNote] = useState("");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<string | null>(null);
  const [view, setView] = useState<"document" | "compare">("document");
  const [criticalOnly, setCriticalOnly] = useState(true);
  const [level, setLevel] = useState<"account" | "location">("account");
  const [staged, setStaged] = useState<Staged[]>([]);
  const [editing, setEditing] = useState<{ field: OverrideField; locationIndex: number | null; current: string | null } | null>(null);
  // Overriding needs a saved run to supersede; the live sample has none.
  const canOverride = /^\d+$/.test(runId);
  const applied = d.overrides?.applied ?? [];
  const overrideFor = (field: OverrideField, locationIndex: number | null) => applied.find((o) => o.field === field && (o.locationIndex ?? null) === locationIndex) ?? null;
  const stage = (s: Staged) => setStaged((p) => [...p.filter((x) => !(x.field === s.field && x.locationIndex === s.locationIndex)), s]);

  useEffect(() => {
    fetch(`/api/underwriting-workbench/stq/runs/${runId}/documents`, { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        const list: StoredDoc[] = j.documents ?? [];
        setDocs(list);
        setNote(j.note ?? "");
        setPicked(new Set(list.map((x) => x.fileName)));
        setOpen(list[0]?.fileName ?? null);
      })
      .catch(() => {
        setDocs([]);
        setNote("The document list could not be loaded.");
      });
  }, [runId]);

  // A dossier saved before fields were recorded still has the reconciliation
  // ledger, so the figures two documents both stated can be shown — and the
  // screen says the fuller list was not recorded rather than implying it is empty.
  const recorded = d.fieldsRead != null;
  const fields: FieldRead[] = useMemo(() => {
    if (d.fieldsRead) return d.fieldsRead;
    return d.reconciliation.fields.flatMap((rf) =>
      rf.sources.map((s) => {
        const won = s.document === rf.reconciledSource.document && s.locator === rf.reconciledSource.locator;
        return { document: s.document, field: rf.field, value: s.value, locator: s.locator, critical: true, use: won ? "used" : "compared", useNote: rf.reason } as FieldRead;
      })
    );
  }, [d]);

  const kindOf = (name: string) => d.documents?.find((c) => c.fileName === name)?.kind ?? null;
  const unreadable = new Map((d.unreadableDocuments ?? []).map((u) => [u.fileName, u.reason]));
  const selectedDocs = (docs ?? []).filter((x) => picked.has(x.fileName));
  const current = selectedDocs.find((x) => x.fileName === open) ?? selectedDocs[0] ?? null;
  const shown = (f: FieldRead) => !criticalOnly || f.critical;

  const fileNames = new Set((docs ?? []).map((x) => x.fileName));
  const acrossPack = docs && docs.length > 0 ? fields.filter((f) => !fileNames.has(f.document) && !f.overridden && shown(f)) : [];
  const forCurrent = fields.filter((f) => f.document === current?.fileName && shown(f)).sort((a, b) => Number(b.critical) - Number(a.critical));

  const compareRows = useMemo(() => {
    const names = selectedDocs.map((x) => x.fileName);
    const rows = new Map<string, FieldRead[]>();
    for (const f of fields) {
      if (!names.includes(f.document) || !shown(f)) continue;
      rows.set(f.field, [...(rows.get(f.field) ?? []), f]);
    }
    // Fields more than one document stated first: they are the ones a reviewer compares.
    return Array.from(rows.entries()).sort((a, b) => b[1].length - a[1].length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields, picked, criticalOnly, docs]);

  const toggle = (name: string) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(name)) n.delete(name);
      else n.add(name);
      return n;
    });

  return (
    <div className="mt-5 space-y-4">
      <section className="rounded-xl border border-wb-line bg-wb-surface p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-[14px] font-semibold">Documents to review</h3>
            <p className="text-[11px] text-wb-ink-muted">Pick the files to view and compare. Every file this submission arrived with is listed.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusPill tone="info">{docs?.length ?? 0} received</StatusPill>
            <StatusPill tone={unreadable.size > 0 ? "alert" : "good"}>{unreadable.size} unreadable</StatusPill>
            <StatusPill tone={d.reconciliation.conflictCount > 0 ? "alert" : "good"}>
              {d.reconciliation.conflictCount} figure{d.reconciliation.conflictCount === 1 ? "" : "s"} in conflict
            </StatusPill>
          </div>
        </div>
        {docs === null ? (
          <p className="mt-3 text-sm text-wb-ink-muted">Loading documents…</p>
        ) : docs.length === 0 ? (
          <p className="mt-3 text-sm text-wb-ink-muted">{note}</p>
        ) : (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {docs.map((x) => (
              <li key={x.id}>
                <label className={cn("flex cursor-pointer items-start gap-2 rounded-lg border px-3 py-2 text-[12px]", picked.has(x.fileName) ? "border-wb-accent bg-wb-accent-surface" : "border-wb-line")}>
                  <input type="checkbox" className="mt-0.5" checked={picked.has(x.fileName)} onChange={() => toggle(x.fileName)} />
                  <span className="min-w-0">
                    <span className="block truncate font-medium" title={x.fileName}>{x.fileName}</span>
                    <span className="block text-[11px] text-wb-ink-muted">
                      {DOC_KIND_LABEL[kindOf(x.fileName) ?? x.kind ?? ""] ?? "Not identified"} · {fields.filter((f) => f.document === x.fileName).length} details read
                      {unreadable.has(x.fileName) && <span className="text-wb-alert"> · could not be read</span>}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </section>

      {selectedDocs.length > 0 && (
        <div className={cn("grid gap-5", view === "compare" ? "grid-cols-1" : "xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]")}>
          <section className="overflow-hidden rounded-xl border border-wb-line bg-wb-surface">
            <div className="flex gap-1 overflow-x-auto border-b border-wb-line bg-wb-canvas px-2 pt-2">
              {selectedDocs.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  onClick={() => setOpen(x.fileName)}
                  className={cn("whitespace-nowrap rounded-t-lg px-3 py-2 text-[12px] font-medium", x.fileName === current?.fileName ? "bg-wb-surface text-wb-ink shadow-sm" : "text-wb-ink-muted hover:text-wb-ink")}
                >
                  {x.fileName}
                </button>
              ))}
            </div>
            <DocumentViewer doc={current} />
            <p className="border-t border-wb-line px-4 py-2 text-[11px] text-wb-ink-muted">{note}</p>
          </section>

          <section className={cn("rounded-xl border border-wb-line bg-wb-surface", view === "compare" && "order-first")}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-wb-line px-4 py-3">
              <div className="flex gap-1 rounded-lg bg-wb-canvas p-1 text-[12px] font-medium">
                {(["document", "compare"] as const).map((v) => (
                  <button key={v} type="button" onClick={() => setView(v)} className={cn("rounded-md px-3 py-1", view === v ? "bg-wb-surface text-wb-ink shadow-sm" : "text-wb-ink-muted")}>
                    {v === "document" ? "This document" : `Compare (${selectedDocs.length})`}
                  </button>
                ))}
              </div>
              {view === "compare" && (
                <label className="flex items-center gap-1.5 text-[12px] text-wb-ink-muted">
                  View
                  <select value={level} onChange={(e) => setLevel(e.target.value as "account" | "location")} className="rounded-md border border-wb-line bg-wb-surface px-2 py-1 text-[12px] text-wb-ink">
                    <option value="account">Account level</option>
                    <option value="location">Location level</option>
                  </select>
                </label>
              )}
              <label className="flex items-center gap-1.5 text-[12px] text-wb-ink-muted">
                <input type="checkbox" checked={criticalOnly} onChange={(e) => setCriticalOnly(e.target.checked)} /> Critical details only
              </label>
            </div>

            {!recorded && (
              <p className="border-b border-wb-line bg-wb-warn-surface px-4 py-2 text-[11px] text-wb-warn">
                This run was saved before every detail read was recorded. Only figures two documents both stated are shown; re-run the submission to see the full list.
              </p>
            )}

            {view === "document" ? (
              forCurrent.length === 0 ? (
                <p className="px-4 py-4 text-[12px] text-wb-ink-muted">
                  {current && unreadable.has(current.fileName)
                    ? `Nothing was read from this document: ${unreadable.get(current.fileName)}`
                    : "No detail the run relies on was read from this document."}
                </p>
              ) : (
                <ul className="max-h-[640px] divide-y divide-wb-line overflow-y-auto">
                  {forCurrent.map((f, i) => (
                    <li key={i} className="px-4 py-2.5 text-[12px]">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-medium">{f.field}{f.critical && <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-wide text-wb-accent">Critical</span>}</span>
                        <StatusPill tone={USE_LABEL[f.use].tone}>{USE_LABEL[f.use].text}</StatusPill>
                      </div>
                      <p className="mt-0.5 break-words tabular-nums">{f.value}</p>
                      <p className="text-[11px] text-wb-ink-muted">Where: {f.locator} · {f.useNote}</p>
                    </li>
                  ))}
                </ul>
              )
            ) : level === "location" ? (
              <LocationCompare d={d} canOverride={canOverride} overrideFor={overrideFor} onEdit={(field, locationIndex, current) => setEditing({ field, locationIndex, current })} />
            ) : compareRows.length === 0 ? (
              <p className="px-4 py-4 text-[12px] text-wb-ink-muted">No detail was read from the documents picked.</p>
            ) : (
              <div className="max-h-[640px] overflow-auto">
                <table className="w-full text-left text-[12px]">
                  <thead className="sticky top-0 bg-wb-canvas text-[11px] uppercase tracking-wide text-wb-ink-muted">
                    <tr>
                      <th className="px-3 py-2">Field</th>
                      <th className="px-3 py-2">Used in run</th>
                      {selectedDocs.map((x) => (
                        <th key={x.id} className="max-w-[160px] truncate px-3 py-2" title={x.fileName}>{x.fileName}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-wb-line">
                    {compareRows.map(([field, vals]) => {
                      // The value used may be an override, which is no file the reviewer picked.
                      const used = fields.find((v) => v.field === field && v.use === "used") ?? null;
                      const revenueRow = field === OVERRIDE_FIELDS.annual_revenue.label;
                      const distinct = new Set(vals.map((v) => v.value)).size;
                      return (
                        <tr key={field} className="align-top">
                          <td className="px-3 py-2 font-medium">
                            {field}
                            {distinct > 1 && <span className="block text-[10px] font-semibold text-wb-alert">Documents disagree</span>}
                          </td>
                          <td className="px-3 py-2">
                            {used ? (
                              <>
                                <span className="font-semibold tabular-nums">{used.value}</span>
                                {used.overridden && <span className="ml-1.5"><StatusPill tone="warn">Overridden</StatusPill></span>}
                                <span className="block text-[11px] text-wb-ink-muted">from {used.document}</span>
                              </>
                            ) : (
                              <span className="text-wb-ink-muted">Not used by this run</span>
                            )}
                            {revenueRow && canOverride && (
                              <EditButton onClick={() => setEditing({ field: "annual_revenue", locationIndex: null, current: used?.value ?? null })} />
                            )}
                          </td>
                          {selectedDocs.map((x) => {
                            const v = vals.find((y) => y.document === x.fileName);
                            return (
                              <td key={x.id} className="px-3 py-2">
                                {v ? (
                                  <>
                                    <span className={cn("tabular-nums", v.use === "used" && "font-semibold")}>{v.value}</span>
                                    <span className="block text-[11px] text-wb-ink-muted">{v.locator}</span>
                                  </>
                                ) : (
                                  <span className="text-wb-ink-muted">Not stated</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            {acrossPack.length > 0 && (
              <div className="border-t border-wb-line px-4 py-3">
                <h4 className="text-[12px] font-semibold">Read across the pack, not from one file</h4>
                <p className="text-[11px] text-wb-ink-muted">Facts the extraction step found in the documents&rsquo; prose. Shown so nothing used is hidden; a figure from a file outranks them.</p>
                <ul className="mt-2 space-y-1.5">
                  {acrossPack.map((f, i) => (
                    <li key={i} className="flex items-baseline justify-between gap-3 text-[12px]">
                      <span><span className="font-medium">{f.field}</span> <span className="tabular-nums">{f.value}</span></span>
                      <StatusPill tone={USE_LABEL[f.use].tone}>{USE_LABEL[f.use].text}</StatusPill>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {editing && (
              <ValueEditor
                key={`${editing.field}:${editing.locationIndex}`}
                editing={editing}
                d={d}
                onCancel={() => setEditing(null)}
                onStage={(value) => {
                  stage({ ...editing, value });
                  setEditing(null);
                }}
              />
            )}
            {staged.length > 0 && <OverrideSubmit runId={runId} staged={staged} onRemove={(i) => setStaged((p) => p.filter((_, j) => j !== i))} />}
            {applied.length > 0 && <AppliedOverrides applied={applied} notApplied={d.overrides?.notApplied ?? []} />}
            {!canOverride && (
              <p className="border-t border-wb-line px-4 py-2 text-[11px] text-wb-ink-muted">
                Values can be overridden on a saved run. This live sample has no record to supersede.
              </p>
            )}
            <p className="border-t border-wb-line px-4 py-2 text-[11px] text-wb-ink-muted">
              Values and locations are what the parsers captured, not a highlight on the original file. &ldquo;Used in run&rdquo; means a step of this run read it; a figure that lost a comparison is kept and shown, never dropped.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}

interface Staged {
  field: OverrideField;
  locationIndex: number | null;
  current: string | null;
  value: string;
}

function EditButton({ onClick, label = "Override" }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" onClick={onClick} className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-wb-accent hover:underline">
      <Pencil className="size-3" aria-hidden /> {label}
    </button>
  );
}

function OverriddenNote({ o }: { o: FieldOverride }) {
  return (
    <span className="mt-0.5 block text-[11px] text-wb-ink-muted">
      <StatusPill tone="warn">Overridden</StatusPill> was <s>{o.previousValue ?? "not stated"}</s> · {o.by}: {o.reason}
    </span>
  );
}

/** Every location on the schedule, one row each, with the value the run used. */
function LocationCompare({
  d,
  canOverride,
  overrideFor,
  onEdit,
}: {
  d: RiskDossier;
  canOverride: boolean;
  overrideFor: (field: OverrideField, i: number | null) => FieldOverride | null;
  onEdit: (field: OverrideField, i: number, current: string | null) => void;
}) {
  const locs = d.cope.locations;
  if (!d.cope.available || locs.length === 0) {
    return <p className="px-4 py-4 text-[12px] text-wb-ink-muted">{d.cope.unavailableReason ?? "No schedule of locations was read, so there is nothing to show by location."}</p>;
  }
  const money = (n: number) => `£${Math.round(n).toLocaleString("en-GB")}`;
  const cell = (field: OverrideField, i: number, value: string | null) => {
    const o = overrideFor(field, i);
    return (
      <td className="px-3 py-2 align-top">
        <span className={cn("tabular-nums", value == null && "text-wb-ink-muted")}>{value ?? "Not stated"}</span>
        {o && <OverriddenNote o={o} />}
        {canOverride && <EditButton onClick={() => onEdit(field, i, value)} />}
      </td>
    );
  };
  return (
    <div className="max-h-[640px] overflow-auto">
      <table className="w-full text-left text-[12px]">
        <thead className="sticky top-0 bg-wb-canvas text-[11px] uppercase tracking-wide text-wb-ink-muted">
          <tr>
            <th className="px-3 py-2">#</th>
            <th className="px-3 py-2">Location</th>
            <th className="px-3 py-2">Sum insured</th>
            <th className="px-3 py-2">Construction</th>
            <th className="px-3 py-2">Occupancy</th>
            <th className="px-3 py-2">Sprinklered</th>
            <th className="px-3 py-2">Flood zone</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-wb-line">
          {locs.map((l, i) => (
            <tr key={i}>
              <td className="px-3 py-2 align-top text-wb-ink-muted">{i + 1}</td>
              <td className="px-3 py-2 align-top">
                <span className="font-medium">{l.ref ?? `Row ${i + 1}`}</span>
                <span className="block text-[11px] text-wb-ink-muted">{l.address ?? "No address stated"}</span>
              </td>
              {cell("tiv", i, money(l.exposure.tiv))}
              {cell("construction", i, l.construction)}
              {cell("occupancy", i, l.occupancy)}
              {cell("sprinklered", i, l.protection.sprinklered == null ? null : l.protection.sprinklered ? "Yes" : "No")}
              <td className="px-3 py-2 align-top">{l.exposure.floodZone ?? <span className="text-wb-ink-muted">Not supplied</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-wb-line px-4 py-2 text-[11px] text-wb-ink-muted">
        Values as read from the schedule of values, row by row. The account&rsquo;s total sum insured is the sum of these rows, so it changes by overriding a location.
      </p>
    </div>
  );
}

function ValueEditor({
  editing,
  d,
  onCancel,
  onStage,
}: {
  editing: { field: OverrideField; locationIndex: number | null; current: string | null };
  d: RiskDossier;
  onCancel: () => void;
  onStage: (value: string) => void;
}) {
  const spec = OVERRIDE_FIELDS[editing.field];
  const [value, setValue] = useState("");
  const loc = editing.locationIndex != null ? d.cope.locations[editing.locationIndex] : null;
  return (
    <div className="border-t border-wb-line bg-wb-accent-surface px-4 py-3 text-[12px]">
      <div className="flex items-center justify-between">
        <p className="font-semibold">
          Override {spec.label.toLowerCase()}
          {loc ? ` — ${loc.ref ?? `row ${(editing.locationIndex ?? 0) + 1}`}` : " — account level"}
        </p>
        <button type="button" onClick={onCancel} aria-label="Cancel"><X className="size-4" aria-hidden /></button>
      </div>
      <p className="mt-0.5 text-wb-ink-muted">The run used: {editing.current ?? "not stated"}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {editing.field === "sprinklered" ? (
          <select value={value} onChange={(e) => setValue(e.target.value)} className="rounded-md border border-wb-line bg-wb-surface px-2 py-1.5">
            <option value="">Choose…</option>
            <option>Yes</option>
            <option>No</option>
          </select>
        ) : (
          <input value={value} onChange={(e) => setValue(e.target.value)} placeholder={spec.hint} className="min-w-[220px] flex-1 rounded-md border border-wb-line bg-wb-surface px-2 py-1.5" />
        )}
        <button type="button" disabled={!value.trim()} onClick={() => onStage(value.trim())} className="rounded-md bg-wb-accent px-3 py-1.5 font-semibold text-wb-accent-ink disabled:opacity-50">
          Add to overrides
        </button>
      </div>
    </div>
  );
}

function OverrideSubmit({ runId, staged, onRemove }: { runId: string; staged: Staged[]; onRemove: (i: number) => void }) {
  const router = useRouter();
  const [by, setBy] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ready = by.trim().length > 0 && reason.trim().length >= MIN_REASON_LENGTH && !busy;

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/underwriting-workbench/stq/runs/${runId}/override`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ by, reason, overrides: staged.map((s) => ({ field: s.field, locationIndex: s.locationIndex, value: s.value })) }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? `The override failed (${res.status}).`);
      router.push(`/underwriting/runs/${j.stq_run_id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  }

  return (
    <div className="border-t border-wb-line px-4 py-3 text-[12px]">
      <h4 className="font-semibold">Overrides to apply ({staged.length})</h4>
      <ul className="mt-2 space-y-1">
        {staged.map((s, i) => (
          <li key={i} className="flex items-baseline justify-between gap-3">
            <span>
              {OVERRIDE_FIELDS[s.field].label}
              {s.locationIndex != null ? ` · location ${s.locationIndex + 1}` : " · account"}: <s className="text-wb-ink-muted">{s.current ?? "not stated"}</s> → <span className="font-semibold">{s.value}</span>
            </span>
            <button type="button" onClick={() => onRemove(i)} className="text-[11px] text-wb-ink-muted hover:underline">Remove</button>
          </li>
        ))}
      </ul>
      <div className="mt-3 grid gap-2 sm:grid-cols-[180px_minmax(0,1fr)]">
        <input value={by} onChange={(e) => setBy(e.target.value)} placeholder="Your name" className="rounded-md border border-wb-line bg-wb-surface px-2 py-1.5" />
        <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder={`Why (at least ${MIN_REASON_LENGTH} characters)`} className="rounded-md border border-wb-line bg-wb-surface px-2 py-1.5" />
      </div>
      <p className="mt-2 text-[11px] text-wb-ink-muted">
        The submission is run again with these values. This run stays on the record unchanged; the new run supersedes it, is flagged as overridden, and records who and why. It takes as long as a run.
      </p>
      {error && <p className="mt-2 text-[12px] text-wb-alert">{error}</p>}
      <button type="button" disabled={!ready} onClick={submit} className="mt-2 rounded-md bg-wb-accent px-3 py-1.5 font-semibold text-wb-accent-ink disabled:opacity-50">
        {busy ? "Re-running the submission…" : "Override and re-run"}
      </button>
    </div>
  );
}

function AppliedOverrides({ applied, notApplied }: { applied: FieldOverride[]; notApplied: { field: string; reason: string }[] }) {
  return (
    <div className="border-t border-wb-line bg-wb-warn-surface px-4 py-3 text-[12px]">
      <h4 className="font-semibold">This run uses {applied.length} underwriter override{applied.length === 1 ? "" : "s"}</h4>
      <ul className="mt-1.5 space-y-1">
        {applied.map((o, i) => (
          <li key={i}>
            {o.label}
            {o.scope === "location" ? ` · location ${(o.locationIndex ?? 0) + 1}${o.locationRef ? ` (${o.locationRef})` : ""}` : " · account"}: <s className="text-wb-ink-muted">{o.previousValue ?? "not stated"}</s> → <span className="font-semibold">{o.value}</span>
            <span className="block text-[11px] text-wb-ink-muted">{o.by}, {new Date(o.at).toLocaleString("en-GB")}: {o.reason}</span>
          </li>
        ))}
      </ul>
      {notApplied.map((n, i) => (
        <p key={i} className="mt-1 text-wb-alert">Not applied — {n.field}: {n.reason}</p>
      ))}
    </div>
  );
}
