// Shared token-overlap matching helpers used by every line's deterministic
// evidence-retrieval step (Cyber's CISA KEV match, Property's hazard-zone
// match, etc.) — kept generic so no line needs its own copy.
export function tokenize(s: string): Set<string> {
  return new Set(
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .split(" ")
      .filter((t) => t.length > 1)
  );
}

export function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  a.forEach((t) => {
    if (b.has(t)) intersection++;
  });
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function anyTokenOverlap(a: Set<string>, b: Set<string>): boolean {
  let found = false;
  a.forEach((t) => {
    if (b.has(t)) found = true;
  });
  return found;
}
