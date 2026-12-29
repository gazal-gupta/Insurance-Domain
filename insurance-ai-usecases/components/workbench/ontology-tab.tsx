"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/workbench/primitives";
import type { SubmissionOntology, OntologyEntity } from "@/lib/underwriting-workbench/stq/ontology";

/**
 * The submission as an ontology: the insurance entities, how they link, and
 * which of their details this run's documents filled.
 *
 * The layout is fixed rather than force-directed: the same submission draws
 * the same picture every time, and the eye learns where Location sits.
 */

const W = 168;
const H = 58;
const POS: Record<string, { x: number; y: number }> = {
  broker: { x: 40, y: 40 },
  submission: { x: 300, y: 40 },
  quote: { x: 580, y: 40 },
  financials: { x: 40, y: 220 },
  insured: { x: 300, y: 220 },
  claim: { x: 580, y: 220 },
  survey: { x: 40, y: 400 },
  location: { x: 300, y: 400 },
  building: { x: 580, y: 330 },
  peril: { x: 580, y: 470 },
  // Marine cargo: the same slots, so the shared entities never move.
  warehouse: { x: 40, y: 400 },
  cargo: { x: 300, y: 400 },
  transit: { x: 580, y: 330 },
  conveyance: { x: 580, y: 470 },
};

type Status = "complete" | "partial" | "required-gap" | "empty";

function statusOf(e: OntologyEntity, ont: SubmissionOntology): Status {
  const unmet = ont.requirements.some((r) => r.entity === e.key && !r.met);
  if (unmet || e.missingDocument) return "required-gap";
  const filled = e.attributes.filter((a) => a.value != null).length;
  if (filled === 0) return "empty";
  return filled === e.attributes.length ? "complete" : "partial";
}

const BOX: Record<Status, string> = {
  complete: "fill-wb-surface stroke-wb-good",
  partial: "fill-wb-surface stroke-wb-accent",
  "required-gap": "fill-wb-warn-surface stroke-wb-warn",
  empty: "fill-wb-canvas stroke-wb-line",
};

export function OntologyTab({ ontology }: { ontology: SubmissionOntology | undefined }) {
  const [selected, setSelected] = useState<string>("insured");
  if (!ontology) {
    return (
      <p className="mt-5 rounded-xl border border-wb-line bg-wb-surface p-5 text-sm text-wb-ink-muted">
        This run was saved before the ontology was recorded. Run the submission again to see it.
      </p>
    );
  }
  const byKey = new Map(ontology.entities.map((e) => [e.key, e]));
  const entity = byKey.get(selected) ?? ontology.entities[0];
  const unmet = ontology.requirements.filter((r) => !r.met);
  const met = ontology.requirements.length - unmet.length;
  const centre = (k: string) => ({ x: POS[k].x + W / 2, y: POS[k].y + H / 2 });

  return (
    <div className="mt-5 space-y-4">
      <section className="flex flex-wrap items-center gap-3 rounded-xl border border-wb-line bg-wb-surface px-4 py-3 text-[12px]">
        <StatusPill tone={ontology.coveragePct == null ? "unknown" : unmet.length === 0 ? "good" : "warn"}>
          {ontology.coveragePct == null ? "No requirements configured" : `${ontology.coveragePct}% of required items`}
        </StatusPill>
        <span className="text-wb-ink-muted">
          {met} of {ontology.requirements.length} required fields and documents from this line&rsquo;s configuration were found.
          {unmet.length > 0 && <> Missing: {unmet.map((r) => r.label).join(", ")}.</>}
        </span>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section className="rounded-xl border border-wb-line bg-wb-surface p-3">
          <svg viewBox="0 0 800 560" className="h-auto w-full" role="img" aria-label="Ontology of this submission">
            <defs>
              <marker id="ont-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" className="fill-wb-ink-muted" />
              </marker>
            </defs>
            {ontology.relations.map((r, i) => {
              const a = centre(r.from);
              const b = centre(r.to);
              // Stop the line at the box edge so the arrow head is visible.
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const t = Math.min(Math.abs(W / 2 / (dx || 1e-6)), Math.abs(H / 2 / (dy || 1e-6)), 1);
              const end = { x: b.x - dx * t, y: b.y - dy * t };
              const start = { x: a.x + dx * t, y: a.y + dy * t };
              const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
              const touches = r.from === selected || r.to === selected;
              return (
                <g key={i}>
                  <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} markerEnd="url(#ont-arrow)" className={cn(touches ? "stroke-wb-accent" : "stroke-wb-line")} strokeWidth={touches ? 2 : 1.25} />
                  <text x={mid.x} y={mid.y - 4} textAnchor="middle" className={cn("text-[10px]", touches ? "fill-wb-accent" : "fill-wb-ink-muted")}>
                    {r.label} · {r.cardinality}
                  </text>
                </g>
              );
            })}
            {ontology.entities.map((e) => {
              const p = POS[e.key];
              if (!p) return null;
              const st = statusOf(e, ontology);
              const filled = e.attributes.filter((a) => a.value != null).length;
              return (
                <g key={e.key} onClick={() => setSelected(e.key)} className="cursor-pointer" role="button" aria-label={`${e.label}: ${filled} of ${e.attributes.length} details found`}>
                  <rect
                    x={p.x}
                    y={p.y}
                    width={W}
                    height={H}
                    rx={10}
                    className={BOX[st]}
                    strokeWidth={selected === e.key ? 3 : 1.5}
                    strokeDasharray={st === "empty" ? "5 4" : undefined}
                  />
                  <text x={p.x + W / 2} y={p.y + 24} textAnchor="middle" className="fill-wb-ink text-[13px] font-semibold">
                    {e.label}
                    {e.count != null ? ` (${e.count})` : ""}
                  </text>
                  <text x={p.x + W / 2} y={p.y + 42} textAnchor="middle" className="fill-wb-ink-muted text-[11px]">
                    {filled}/{e.attributes.length} details found
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-wb-line px-2 pt-2 text-[11px] text-wb-ink-muted">
            <span><span className="mr-1 inline-block size-2.5 rounded-sm border-2 border-wb-good" />All details found</span>
            <span><span className="mr-1 inline-block size-2.5 rounded-sm border-2 border-wb-accent" />Some found</span>
            <span><span className="mr-1 inline-block size-2.5 rounded-sm border-2 border-wb-warn bg-wb-warn-surface" />A required item is missing</span>
            <span><span className="mr-1 inline-block size-2.5 rounded-sm border-2 border-dashed border-wb-line" />Nothing found</span>
            <span>Arrow: source → target, with 1:1 or 1:N</span>
          </div>
        </section>

        <section className="rounded-xl border border-wb-line bg-wb-surface">
          <div className="border-b border-wb-line px-4 py-3">
            <h3 className="text-[15px] font-semibold">
              {entity.label}
              {entity.count != null && <span className="ml-1.5 text-wb-ink-muted">· {entity.count}</span>}
            </h3>
            <p className="mt-0.5 text-[12px] text-wb-ink-muted">{entity.meaning}</p>
          </div>
          {entity.missingDocument && (
            <p className="border-b border-wb-line bg-wb-warn-surface px-4 py-2 text-[12px] text-wb-warn">
              Required document not received: {entity.missingDocument}.
            </p>
          )}
          <ul className="divide-y divide-wb-line">
            {entity.attributes.map((a) => (
              <li key={a.label} className="px-4 py-2.5 text-[12px]">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-medium">{a.label}</span>
                  {a.requiredBy && <StatusPill tone={a.value == null ? "warn" : "good"}>Required</StatusPill>}
                </div>
                <p className={cn("mt-0.5 tabular-nums", a.value == null && "text-wb-ink-muted")}>{a.value ?? "Not found in this submission"}</p>
                {a.source && <p className="text-[11px] text-wb-ink-muted">From {a.source}</p>}
              </li>
            ))}
          </ul>
          <div className="border-t border-wb-line px-4 py-3">
            <h4 className="text-[12px] font-semibold">Links</h4>
            <ul className="mt-1 space-y-1 text-[12px]">
              {ontology.relations
                .filter((r) => r.from === entity.key || r.to === entity.key)
                .map((r, i) => (
                  <li key={i}>
                    <button type="button" className="text-wb-accent hover:underline" onClick={() => setSelected(r.from)}>{byKey.get(r.from)?.label}</button>{" "}
                    <span className="text-wb-ink-muted">{r.label} ({r.cardinality})</span>{" "}
                    <button type="button" className="text-wb-accent hover:underline" onClick={() => setSelected(r.to)}>{byKey.get(r.to)?.label}</button>
                  </li>
                ))}
            </ul>
          </div>
          <p className="border-t border-wb-line px-4 py-2 text-[11px] text-wb-ink-muted">
            The entities and links are a fixed insurance model, not something the agents learned. Every value is what this run read from the documents; nothing is inferred to fill a gap.
          </p>
        </section>
      </div>
    </div>
  );
}
