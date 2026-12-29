"use client";

import { useState } from "react";
import { FileSearch, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EvidenceRef, FieldSource } from "@/lib/underwriting-workbench/stq/types";

/**
 * Where a finding came from, on request.
 *
 * `EvidenceRef` and `FieldSource` are already the evidence primitives every
 * finding in this workbench carries — this is not a new source of truth, it
 * is the one place that renders either of them. Before this, the same
 * `document · locator` pair sat as static text beside every finding; this
 * makes it a click, and doing that once here means every panel that adopts
 * it behaves the same way rather than each inventing its own popover.
 *
 * **Deliberate scope boundary**, stated on the drawer itself: the original
 * file is not stored past the run that parsed it, so this shows exactly what
 * was captured — the document name, the locator, the value read — never a
 * rendered highlight of the source cell or page. Claiming more than that
 * would be inventing precision this workbench does not have.
 */

interface EvidenceItem {
  document: string;
  locator: string;
  value: string;
  evidenceType?: string;
}

function normalize(items: (EvidenceRef | FieldSource)[]): EvidenceItem[] {
  return items.map((i) => ({
    document: i.document,
    locator: i.locator,
    value: i.value,
    evidenceType: "evidenceType" in i ? i.evidenceType : undefined,
  }));
}

export function EvidenceTrigger({
  label,
  evidence,
  className,
}: {
  /** Custom trigger text. Defaults to a compact "document · locator" list. */
  label?: string;
  evidence: (EvidenceRef | FieldSource)[];
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const items = normalize(evidence);
  if (items.length === 0) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        // The dotted underline alone reads as styling rather than an
        // interaction, especially inside a page already full of small text —
        // the icon is what says "this opens something" before the reader
        // has to notice the underline is dotted rather than solid.
        className={cn(
          "inline-flex items-center gap-1",
          className ??
            "font-mono text-[11px] text-wb-ink-muted underline decoration-dotted underline-offset-2 hover:text-wb-ink"
        )}
      >
        <FileSearch className="size-3 shrink-0" aria-hidden />
        {label ?? items.map((e) => `${e.document} · ${e.locator}`).join("; ")}
      </button>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Evidence"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-xl border border-wb-line bg-wb-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-wb-line px-4 py-3">
              <h3 className="text-sm font-semibold">
                Evidence {items.length > 1 && <span className="font-normal text-wb-ink-muted">({items.length} source{items.length === 1 ? "" : "s"})</span>}
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="rounded p-1 text-wb-ink-muted hover:bg-wb-canvas hover:text-wb-ink"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <ul className="divide-y divide-wb-line">
              {items.map((e, i) => (
                <li key={i} className="px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-wb-ink">{e.document}</p>
                    {e.evidenceType && (
                      <span className="rounded bg-wb-unknown-surface px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-wb-unknown">
                        {e.evidenceType}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-wb-ink-muted">{e.locator}</p>
                  <p className="mt-1.5 whitespace-pre-wrap break-words rounded bg-wb-canvas px-2 py-1.5 text-xs">{e.value}</p>
                </li>
              ))}
            </ul>
            <p className="border-t border-wb-line px-4 py-2.5 text-[10px] leading-relaxed text-wb-ink-muted">
              Shown exactly as captured at parse time — the document, where in it, and the value read. The original
              file is not stored, so this is not a rendering of the source cell or page.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
