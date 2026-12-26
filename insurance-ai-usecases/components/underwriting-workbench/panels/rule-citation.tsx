"use client";

import { BookOpen } from "lucide-react";

/** Rule IDs as they appear in the appetite guidelines, e.g. MC-1, AD-3, CAT-2. */
const RULE_ID_PATTERN = /\b([A-Z]{2,4}-\d+)\b/g;

export function extractRuleIds(text: string): string[] {
  return Array.from(new Set(Array.from(text.matchAll(RULE_ID_PATTERN), (m) => m[1])));
}

/**
 * A rule is never shown as a bare code. "MC-4" tells an underwriter nothing on
 * its own and tells an auditor less; the requirement it stands for is the
 * actual explanation, so the full guideline wording is always rendered next to
 * the identifier rather than hidden behind an interaction.
 */
export function RuleExplained({ ruleId, guidelineText }: { ruleId: string; guidelineText?: string }) {
  return (
    <li className="rounded-md border-l-2 border-[#0891B2] bg-muted p-2.5">
      <p className="font-mono text-[11px] font-bold text-[#0e7490] dark:text-cyan-300">{ruleId}</p>
      {guidelineText ? (
        <p className="mt-0.5 text-xs leading-relaxed">{guidelineText}</p>
      ) : (
        <p className="mt-0.5 text-xs italic text-muted-foreground">
          This rule ID does not appear in the current appetite guidelines — treat the citation as unverified.
        </p>
      )}
    </li>
  );
}

export function RuleExplainedList({
  ruleIds,
  guidelines,
  heading = "Rules applied",
}: {
  ruleIds: string[];
  guidelines: Record<string, string>;
  heading?: string;
}) {
  if (ruleIds.length === 0) return null;
  return (
    <div>
      <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        <BookOpen className="size-3" aria-hidden />
        {heading}
      </p>
      <ul className="space-y-1.5">
        {ruleIds.map((id) => (
          <RuleExplained key={id} ruleId={id} guidelineText={guidelines[id]} />
        ))}
      </ul>
    </div>
  );
}

/**
 * Prose that cites rules — a scoring rationale, a decision rationale — followed
 * by the full text of every rule it mentions, so the reader never has to hold
 * "what was MC-4 again?" in their head or go looking for it.
 */
export function RationaleWithRules({
  text,
  guidelines,
  extraRuleIds = [],
  heading,
}: {
  text: string;
  guidelines: Record<string, string>;
  extraRuleIds?: string[];
  heading?: string;
}) {
  const ids = Array.from(new Set([...extractRuleIds(text), ...extraRuleIds]));
  return (
    <div className="space-y-2">
      <p className="text-sm leading-relaxed">{text}</p>
      <RuleExplainedList ruleIds={ids} guidelines={guidelines} heading={heading} />
    </div>
  );
}
