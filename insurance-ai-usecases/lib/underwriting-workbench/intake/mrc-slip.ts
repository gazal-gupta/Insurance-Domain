// A London-market slip in the LMA Market Reform Contract layout.
//
// Read field by field from its own headings — UNIQUE MARKET REFERENCE, TYPE,
// INSURED or REINSURED, PERIOD, SUM INSURED, DEDUCTIBLE, PREMIUM, BROKERAGE,
// CONDITIONS, SUBJECTIVITIES, SLIP LEADER, ORDER HEREON and the written
// lines — so every term carries the line of the slip it came from. No model
// is called: a slip is a structured contract, and a figure misread from it is
// a figure our line would be priced on.

export interface WrittenLine {
  /** "Syndicate 9902 (Ashgrove)" or a company market name, as on the slip. */
  market: string;
  /** Percentage of the order this market has written. */
  pct: number;
  isLead: boolean;
  sourceLine: string;
}

export interface MrcSlip {
  fileName: string;
  umr: string | null;
  /** "open_market" for a direct risk; "facultative" for an inward reinsurance slip. */
  placement: "open_market" | "facultative" | "unknown";
  type: string | null;
  insured: string | null;
  /** The ceding insurer, on a facultative slip. */
  reinsured: string | null;
  /** What the cedant keeps for its own account, on a facultative slip. */
  reinsuredRetentionPct: number | null;
  period: string | null;
  interest: string | null;
  currency: string | null;
  sumInsured: number | null;
  deductible: number | null;
  /** The 100% premium, before brokerage. */
  premium100: number | null;
  brokeragePct: number | null;
  /** Order hereon: the share of the whole risk this slip places. */
  orderPct: number | null;
  conditions: string[];
  subjectivities: string[];
  choiceOfLaw: string | null;
  leader: string | null;
  lines: WrittenLine[];
  /** Field label → the slip line it was read from, for evidence. */
  sources: Record<string, string>;
  warnings: string[];
}

const pct = (s: string | null | undefined): number | null => {
  const m = (s ?? "").match(/([\d.]+)\s*%/);
  return m ? Number(m[1]) : null;
};

function amount(s: string | null | undefined): number | null {
  const m = (s ?? "").match(/(?:GBP|USD|EUR|£|\$|€)\s?([\d,]+(?:\.\d+)?)\s*(m|bn|million)?/i);
  if (!m) return null;
  const n = Number(m[1].replace(/,/g, ""));
  const unit = m[2]?.toLowerCase();
  return unit === "m" || unit === "million" ? n * 1e6 : unit === "bn" ? n * 1e9 : n;
}

/** Whether a document is an MRC slip: its own title, or a Unique Market Reference near the top. */
export function looksLikeMrc(text: string): boolean {
  const head = text.slice(0, 600);
  return /market reform contract/i.test(head) || /unique market reference/i.test(head);
}

export function parseMrcSlip(text: string, fileName: string): MrcSlip {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const sources: Record<string, string> = {};
  const warnings: string[] = [];

  /** The value after "LABEL:" on its own line, or the line below a bare heading. */
  const field = (key: string, label: RegExp): string | null => {
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(new RegExp(`^${label.source}\\s*:\\s*(.*)$`, "i"));
      if (!m) continue;
      const v = m[m.length - 1].trim() || (lines[i + 1] ?? "").trim();
      if (v) {
        sources[key] = lines[i];
        return v;
      }
    }
    return null;
  };
  /** Items listed under a heading until the next "HEADING:" line. */
  const list = (label: RegExp): string[] => {
    const i = lines.findIndex((l) => new RegExp(`^${label.source}\\s*:?`, "i").test(l));
    if (i === -1) return [];
    const out: string[] = [];
    const inline = lines[i].replace(new RegExp(`^${label.source}\\s*:?\\s*`, "i"), "").trim();
    if (inline) out.push(...inline.split(/;\s*/));
    for (let j = i + 1; j < lines.length && !/^[A-Z][A-Z' &/()-]{3,}:/.test(lines[j]); j++) {
      if (/^--\s*\d+\s+of\s+\d+\s*--$/.test(lines[j])) continue;
      out.push(lines[j].replace(/^[•\-*]\s*/, ""));
    }
    return out.map((s) => s.trim()).filter(Boolean);
  };

  const type = field("type", /TYPE/);
  const reinsured = field("reinsured", /REINSURED/);
  const placement: MrcSlip["placement"] = /facultative|reinsurance/i.test(`${type ?? ""}`) || reinsured ? "facultative" : type ? "open_market" : "unknown";
  const premiumText = field("premium", /PREMIUM/);
  const siText = field("sumInsured", /(SUM INSURED|LIMIT)/);
  const leader = field("leader", /SLIP LEADER/);

  // Written lines: "Syndicate 9902 (Ashgrove) | 25.0% | Lead".
  const written: WrittenLine[] = [];
  for (const l of lines) {
    const m = l.match(/^(.+?)\s*\|\s*([\d.]+)\s*%(.*)$/);
    if (!m || /^(location|site|claim)/i.test(m[1])) continue;
    written.push({ market: m[1].trim(), pct: Number(m[2]), isLead: /\blead\b/i.test(m[3]) || (leader != null && m[1].includes(leader.split(" (")[0])), sourceLine: l });
  }
  if (written.length === 0) warnings.push("No written lines could be read from the security details.");

  const slip: MrcSlip = {
    fileName,
    umr: field("umr", /UNIQUE MARKET REFERENCE/),
    placement,
    type,
    insured: field("insured", /(ORIGINAL INSURED|INSURED)/),
    reinsured,
    reinsuredRetentionPct: pct(field("retention", /REINSURED'?S? RETENTION/)),
    period: field("period", /PERIOD/),
    interest: field("interest", /INTEREST/),
    currency: (premiumText ?? siText ?? "").match(/\b(GBP|USD|EUR)\b/)?.[1] ?? null,
    sumInsured: amount(siText),
    deductible: amount(field("deductible", /(DEDUCTIBLE|EXCESS)/)),
    premium100: amount(premiumText),
    brokeragePct: pct(field("brokerage", /BROKERAGE/)),
    orderPct: pct(field("order", /ORDER HEREON/)),
    conditions: list(/CONDITIONS/),
    subjectivities: list(/SUBJECTIVITIES/),
    choiceOfLaw: field("choiceOfLaw", /CHOICE OF LAW(?: AND JURISDICTION)?/),
    leader,
    lines: written,
    sources,
    warnings,
  };
  if (slip.premium100 == null) warnings.push("No 100% premium could be read.");
  if (slip.orderPct == null) warnings.push("No order hereon could be read; the slip is assumed to place 100%.");
  return slip;
}
