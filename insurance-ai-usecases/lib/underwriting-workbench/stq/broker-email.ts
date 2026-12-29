/**
 * The email a broker receives when a submission is short of something.
 *
 * One composer for both routes that ask (the intake checklist and the run's
 * broker request), so the two cannot drift into different tones. It is
 * written to a broker, not to an underwriter: a greeting, what arrived, what
 * is still needed and why, what happens next, and the questions a broker
 * asks before replying. No rule code, kind or field key ever appears.
 *
 * No model is called. What to ask for was already decided in code; this only
 * puts it into words, and the same inputs always produce the same email.
 */

export type AskUrgency = "blocking" | "important" | "routine";

export interface EmailAsk {
  item: string;
  why: string;
  urgency: AskUrgency;
}

export interface BrokerEmailInput {
  reference?: string | null;
  insured?: string | null;
  /** The broker contact's name, when somebody typed it. Otherwise a neutral greeting. */
  brokerName?: string | null;
  /** What arrived: a file name and what it was recognised as. */
  received: { fileName: string; kindLabel: string }[];
  asks: EmailAsk[];
  quoteBy?: string | null;
}

/** Who signs the email and who a broker contacts. Read per call so a change to .env.local needs no restart of this module. */
export function emailSignature(): { name: string; team: string; contactEmail: string | null; company: string | null } {
  return {
    name: process.env.UW_SIGNATURE_NAME?.trim() || "The Underwriting Team",
    team: process.env.UW_SIGNATURE_TEAM?.trim() || "Commercial Property Underwriting",
    contactEmail: process.env.UW_CONTACT_EMAIL?.trim() || null,
    company: process.env.UW_COMPANY_NAME?.trim() || null,
  };
}

const HEADINGS: Record<AskUrgency, string> = {
  blocking: "Required before we can quote",
  important: "Needed to complete our assessment",
  routine: "Helpful, but not holding the quote",
};

const cap = (s: string) => {
  // "(blank on X)" is how the record says it; a broker reads "not completed".
  const t = s.replace(/\(blank on ([^)]+)\)/g, "(not completed on $1)");
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
};

export function composeBrokerEmail(input: BrokerEmailInput): { subject: string; text: string; html: string } {
  const sig = emailSignature();
  const about = [input.insured, input.reference ? `our reference ${input.reference}` : null].filter(Boolean).join(", ");
  const subject = `${input.reference ? `${input.reference}: ` : ""}Further information required${input.insured ? ` – ${input.insured}` : ""}`;
  const greeting = `Dear ${input.brokerName?.trim() || "Colleague"},`;
  const intro = `Thank you for your submission${about ? ` for ${about}` : ""}. We have reviewed the documents you sent and would be grateful for a few further items so that we can complete our assessment.`;
  const order: AskUrgency[] = ["blocking", "important", "routine"];
  const groups = order.map((u) => ({ urgency: u, items: input.asks.filter((a) => a.urgency === u) })).filter((g) => g.items.length > 0);
  const hasBlocking = input.asks.some((a) => a.urgency === "blocking");
  const contactLine = sig.contactEmail ? `Please contact ${sig.name} at ${sig.contactEmail}.` : "Simply reply to this email and it will reach the underwriter handling the submission.";

  const faqs: [string, string][] = [
    [
      "How should I send the documents?",
      `Reply to this email with the documents attached, keeping ${input.reference ? `the reference ${input.reference}` : "the reference"} in the subject line. PDF, Word, Excel and CSV files are all fine, as is a single .zip of the pack. Each file should be under 10 MB.`,
    ],
    [
      "What happens once you receive them?",
      "We re-run our review with the new documents straight away. If nothing further is needed, the submission moves to the underwriter for a decision, and we will be in touch.",
    ],
    [
      "Will this affect the quote date?",
      input.quoteBy
        ? `We are working to your quote-by date of ${input.quoteBy}. The sooner we receive the items marked as required, the more comfortably we can meet it.`
        : "Items marked as required hold the quote until they arrive, so the sooner we receive them the sooner we can respond.",
    ],
    [
      "Can you quote on the information you already have?",
      hasBlocking
        ? "Not while an item marked as required is outstanding. Where only the other items are missing, the underwriter may be able to quote subject to their receipt, at their discretion."
        : "Possibly. None of the items above holds the quote, so the underwriter may be able to quote subject to their receipt, at their discretion.",
    ],
    ["Who can I speak to?", contactLine],
  ];

  // --- Plain text --------------------------------------------------------
  const t: string[] = [greeting, "", intro, ""];
  t.push("WHAT WE HAVE RECEIVED");
  if (input.received.length === 0) t.push("  We could not identify any documents in the submission.");
  for (const r of input.received) t.push(`  - ${r.fileName} (${r.kindLabel})`);
  t.push("", "WHAT WE STILL NEED");
  for (const g of groups) {
    t.push(`${HEADINGS[g.urgency]}:`);
    for (const a of g.items) {
      t.push(`  - ${cap(a.item)}`);
      t.push(`    Why we need it: ${a.why}`);
    }
    t.push("");
  }
  t.push("Once we have these, we will continue straight away.", "", "Kind regards,", "", sig.name, sig.team);
  if (sig.company) t.push(sig.company);
  if (sig.contactEmail) t.push(sig.contactEmail);
  t.push("", "FREQUENTLY ASKED QUESTIONS", "");
  for (const [q, a] of faqs) t.push(q, a, "");

  // --- HTML --------------------------------------------------------------
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const h: string[] = [];
  h.push(`<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.55;color:#1d2433;max-width:640px">`);
  h.push(`<p>${esc(greeting)}</p><p>${esc(intro)}</p>`);
  h.push(`<h3 style="font-size:14px;margin:20px 0 6px;color:#0a2150">What we have received</h3>`);
  h.push(input.received.length === 0 ? `<p>We could not identify any documents in the submission.</p>` : `<ul style="margin:0;padding-left:20px">${input.received.map((r) => `<li>${esc(r.fileName)} <span style="color:#5b6478">(${esc(r.kindLabel)})</span></li>`).join("")}</ul>`);
  h.push(`<h3 style="font-size:14px;margin:20px 0 6px;color:#0a2150">What we still need</h3>`);
  for (const g of groups) {
    h.push(`<p style="margin:12px 0 4px;font-weight:bold">${esc(HEADINGS[g.urgency])}</p><ul style="margin:0;padding-left:20px">`);
    for (const a of g.items) h.push(`<li style="margin-bottom:6px"><strong>${esc(cap(a.item))}</strong><br><span style="color:#5b6478">Why we need it: ${esc(a.why)}</span></li>`);
    h.push(`</ul>`);
  }
  h.push(`<p style="margin-top:16px">Once we have these, we will continue straight away.</p>`);
  h.push(`<p>Kind regards,<br><br><strong>${esc(sig.name)}</strong><br>${esc(sig.team)}${sig.company ? `<br>${esc(sig.company)}` : ""}${sig.contactEmail ? `<br><a href="mailto:${esc(sig.contactEmail)}">${esc(sig.contactEmail)}</a>` : ""}</p>`);
  h.push(`<hr style="border:none;border-top:1px solid #dfe5ef;margin:24px 0">`);
  h.push(`<h3 style="font-size:14px;margin:0 0 8px;color:#0a2150">Frequently asked questions</h3>`);
  for (const [q, a] of faqs) h.push(`<p style="margin:0 0 10px"><strong>${esc(q)}</strong><br>${esc(a)}</p>`);
  h.push(`</div>`);

  return { subject, text: t.join("\n").trimEnd(), html: h.join("") };
}
