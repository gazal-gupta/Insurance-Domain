"use client";

import { ShieldAlert } from "lucide-react";

// UC3_SPEC.md section 10 guardrail: fraud score alone never triggers an
// automated adverse action (Article 22 — "fraud scoring must remain
// supporting evidence only"). Persistent on every result panel.
export function GuardrailBanner() {
  return (
    <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
      <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>
        <span className="font-semibold">This score is supporting evidence only</span> — a human SIU analyst
        must confirm any action. No automated adverse decision is taken from this output.
      </p>
    </div>
  );
}
