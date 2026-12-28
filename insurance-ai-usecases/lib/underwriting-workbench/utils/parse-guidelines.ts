// Parses an appetite_guidelines.txt document into a rule-ID -> exact-text
// lookup, so the UI can show the real guideline wording next to a citation
// like "MC-1" instead of just the bare ID. Rule lines look like:
//
//   MC-1  Multi-factor authentication (MFA) must be enforced for all remote
//         access and privileged/admin accounts. Absence on privileged
//         accounts is a severe control gap.
//
// i.e. an ID (2-4 letters, dash, digits) at the start of a line, followed by
// its text, with continuation lines indented and no ID of their own.
const RULE_START = /^([A-Z]{2,4}-\d+)\s+(.*)$/;

export function parseGuidelineRules(text: string): Record<string, string> {
  const rules: Record<string, string> = {};
  let currentId: string | null = null;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    const match = line.match(RULE_START);

    if (match) {
      currentId = match[1];
      rules[currentId] = match[2].trim();
      continue;
    }

    const trimmed = line.trim();
    if (!currentId) continue;

    if (trimmed === "" || trimmed.startsWith("===")) {
      currentId = null;
      continue;
    }

    // Continuation line for the current rule (only if the line was actually
    // indented — an unindented, non-matching line means we've moved past
    // the rule text into unrelated prose).
    if (/^\s+\S/.test(rawLine)) {
      rules[currentId] = `${rules[currentId]} ${trimmed}`;
    } else {
      currentId = null;
    }
  }

  return rules;
}
