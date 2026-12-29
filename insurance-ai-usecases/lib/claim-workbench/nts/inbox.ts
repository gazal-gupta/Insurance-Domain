// Email intake — a broker's email becomes a claim waiting to be opened.
//
// An inbound email is parsed, its attachments are kept, the policy is found by
// reference and checked against the binding records, and the deterministic
// pipeline is run straight away. That pre-run costs nothing — no model is
// called — so the adjuster opens a queue of claims that already carry a
// coverage position, a reserve and a triage band, not a queue of emails.
//
// What is NOT automatic: nothing is sent, and no case exists until a person
// opens the item. The acknowledgement is drafted against the handling clock for
// a person to send. An email that quotes no policy on file is still queued —
// it is a person's job to find the policy, not the system's to guess one.

import { randomUUID } from "crypto";
import { PackFile } from "@/lib/claim-workbench/nts/intake";
import { runNtsPipeline } from "@/lib/claim-workbench/nts/pipeline";
import { loadBoundPolicy } from "@/lib/claim-workbench/nts/underwriting-file";
import { loadNtsConfig } from "@/lib/claim-workbench/nts/sample-pack";
import { addWorkingDays } from "@/lib/claim-workbench/nts/controls";
import { caseStore, ClaimCase, recordStore } from "@/lib/claim-workbench/nts/store";
import { createCase } from "@/lib/claim-workbench/nts/case-service";
import { formatDate, parseDate } from "@/lib/claim-workbench/nts/text";
import { extractTextFromFile } from "@/lib/underwriting-workbench/utils/extract-text";
import { SanctionsList } from "@/lib/bordereaux-workbench/screening/uksl";

export interface InboundEmail {
  provider: string;
  fromEmail: string | null;
  fromName: string | null;
  toEmail: string | null;
  subject: string | null;
  messageId: string | null;
  /** The date on the email, when the provider passes one; otherwise the time of receipt. */
  date: string | null;
  bodyText: string;
  attachments: { name: string; type: string; buffer: Buffer }[];
}

export interface InboxItem {
  id: string;
  receivedAt: string;
  provider: string;
  fromEmail: string | null;
  fromName: string | null;
  toEmail: string | null;
  subject: string | null;
  messageId: string | null;
  emailDate: string;
  bodyText: string;
  attachments: { fileName: string; mimeType: string; base64: string; bytes: number }[];
  attachmentErrors: string[];
  detected: {
    policyNumber: string | null;
    /** Where the reference was found: subject, body or an attachment. */
    policyFoundIn: string | null;
    policyOnFile: boolean;
  };
  /** The deterministic pre-run. Null when it could not run; `prerunError` says why. */
  prerun: {
    insured: string | null;
    dateOfLoss: string | null;
    cause: string | null;
    location: string | null;
    recommendation: string;
    headline: string;
    coveragePosition: string;
    triageBand: string;
    track: string;
    totalClaimed: number | null;
    recommendedReserve: number | null;
    currency: string;
    triggeredCount: number;
    fraudScore: number;
    documents: { fileName: string; kind: string }[];
  } | null;
  prerunError: string | null;
  acknowledgement: { dueBy: string; draft: string };
  status: "pending" | "opened" | "rejected";
  claimRef: string | null;
  rejectedReason: string | null;
  isSynthetic: boolean;
}

const store = recordStore<InboxItem>("inbox");
const POLICY_REF = /\bPOL-\d{4}-\d{4}\b/i;

/** The email itself, as the notification document the pipeline reads. */
function bodyAsDocument(email: { fromEmail: string | null; toEmail: string | null; subject: string | null; emailDate: string; bodyText: string }): PackFile {
  const text = [`From: ${email.fromEmail ?? "unknown"}`, `To: ${email.toEmail ?? "unknown"}`, `Date: ${formatDate(email.emailDate)}`, `Subject: ${email.subject ?? "(no subject)"}`, "", email.bodyText].join("\n");
  return { fileName: "00_Notification_Email.txt", buffer: Buffer.from(text, "utf8"), mimeType: "text/plain" };
}

function filesOf(item: InboxItem): PackFile[] {
  return [
    bodyAsDocument(item),
    ...item.attachments.map((a) => ({ fileName: a.fileName, mimeType: a.mimeType || undefined, buffer: Buffer.from(a.base64, "base64") })),
  ];
}

async function nextClaimRef(year: string): Promise<string> {
  const taken = new Set((await caseStore.list()).map((c) => c.claimRef));
  for (let n = 1001; n < 9999; n++) {
    const ref = `CLM-${year}-${n}`;
    if (!taken.has(ref)) return ref;
  }
  return `CLM-${year}-${Date.now()}`;
}

export async function receiveEmail(email: InboundEmail, opts: { isSynthetic?: boolean; loadRegister?: () => SanctionsList } = {}): Promise<{ item: InboxItem; duplicate: boolean }> {
  // A provider that gets no 200 redelivers; the same Message-ID is the same email.
  if (email.messageId) {
    const existing = (await store.list()).find((i) => i.messageId === email.messageId);
    if (existing) return { item: existing, duplicate: true };
  }

  const receivedAt = new Date().toISOString();
  const emailDate = parseDate(email.date) ?? receivedAt.slice(0, 10);
  const attachmentErrors: string[] = [];
  let policyNumber: string | null = null;
  let policyFoundIn: string | null = null;
  const look = (text: string | null | undefined, where: string) => {
    if (policyNumber || !text) return;
    const m = text.match(POLICY_REF);
    if (m) {
      policyNumber = m[0].toUpperCase();
      policyFoundIn = where;
    }
  };
  look(email.subject, "the subject line");
  look(email.bodyText, "the email body");
  for (const a of email.attachments) {
    if (policyNumber) break;
    try {
      look(await extractTextFromFile(a.name, a.type, a.buffer), `attachment ${a.name}`);
    } catch (err) {
      attachmentErrors.push(`${a.name}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  let policyOnFile = false;
  if (policyNumber) {
    try {
      await loadBoundPolicy(policyNumber);
      policyOnFile = true;
    } catch {
      policyOnFile = false;
    }
  }

  const config = await loadNtsConfig();
  const dueBy = addWorkingDays(emailDate, config.handling.acknowledgeWorkingDays);

  const item: InboxItem = {
    id: randomUUID(),
    receivedAt,
    provider: email.provider,
    fromEmail: email.fromEmail,
    fromName: email.fromName,
    toEmail: email.toEmail,
    subject: email.subject,
    messageId: email.messageId,
    emailDate,
    bodyText: email.bodyText,
    attachments: email.attachments.map((a) => ({ fileName: a.name, mimeType: a.type, base64: a.buffer.toString("base64"), bytes: a.buffer.byteLength })),
    attachmentErrors,
    detected: { policyNumber, policyFoundIn, policyOnFile },
    prerun: null,
    prerunError: null,
    acknowledgement: { dueBy, draft: "" },
    status: "pending",
    claimRef: null,
    rejectedReason: null,
    isSynthetic: opts.isSynthetic === true,
  };

  if (!policyNumber) item.prerunError = "No policy reference was found in the subject, the body or any attachment. A person needs to identify the policy before the claim can be measured.";
  else if (!policyOnFile) item.prerunError = `The email quotes ${policyNumber}, which has no binding record on file. A person needs to confirm the reference.`;
  else {
    try {
      const { dossier } = await runNtsPipeline({ files: filesOf(item), claimRef: "(not yet opened)", useModel: false, isSamplePack: item.isSynthetic, loadRegister: opts.loadRegister });
      const s = dossier.executiveSummary;
      item.prerun = {
        insured: s.insured,
        dateOfLoss: s.dateOfLoss,
        cause: s.causeOfLoss,
        location: s.lossLocation,
        recommendation: s.recommendation.status,
        headline: s.recommendation.headline,
        coveragePosition: s.coveragePosition,
        triageBand: s.triageBand,
        track: s.track,
        totalClaimed: s.totalClaimed,
        recommendedReserve: s.recommendedReserve,
        currency: s.currency,
        triggeredCount: s.triggeredCount,
        fraudScore: dossier.fraud.score,
        documents: dossier.documents.map((d) => ({ fileName: d.fileName, kind: d.kind })),
      };
    } catch (err) {
      item.prerunError = `The pre-run could not complete: ${err instanceof Error ? err.message : String(err)}`;
    }
  }

  item.acknowledgement.draft = [
    `To: ${email.fromName ? `${email.fromName} <${email.fromEmail}>` : email.fromEmail ?? "(sender)"}`,
    `Re: ${email.subject ?? "Your notification"}`,
    "",
    `Thank you for your email of ${formatDate(emailDate)}, which we acknowledge as notification of a loss${policyNumber ? ` under policy ${policyNumber}` : ""}.`,
    "",
    `We have received ${email.attachments.length} attachment(s)${email.attachments.length ? `: ${email.attachments.map((a) => a.name).join(", ")}` : ""}.`,
    ...(attachmentErrors.length ? ["", `We were unable to open: ${attachmentErrors.join("; ")}. Please resend these.`] : []),
    ...(!policyNumber ? ["", "We could not identify the policy from your email. Please confirm the policy number."] : []),
    "",
    "A claims adjuster will contact you with our claim reference and any request for further information. This acknowledgement is not an admission of liability and all rights under the policy are reserved.",
    "",
    `DRAFT — to be sent by ${formatDate(dueBy)}. Nothing has been sent.`,
  ].join("\n");

  await store.save(item.id, item);
  return { item, duplicate: false };
}

export const inboxStore = {
  load: (id: string) => store.load(id),
  list: async () => (await store.list()).sort((a, b) => b.receivedAt.localeCompare(a.receivedAt)),
};

/** A person opens the item: only now does a case exist. */
export async function openInboxItem(id: string, opts: { useModel?: boolean; loadRegister?: () => SanctionsList } = {}): Promise<{ item: InboxItem; record: ClaimCase }> {
  const item = await store.load(id);
  if (!item) throw new Error(`No inbox item ${id}.`);
  if (item.status === "opened" && item.claimRef) {
    const existing = await caseStore.load(item.claimRef);
    if (existing) return { item, record: existing };
  }
  if (item.status === "rejected") throw new Error("This email was rejected and cannot be opened as a claim.");
  if (!item.detected.policyOnFile) throw new Error(item.prerunError ?? "The policy could not be identified.");

  const year = (item.prerun?.dateOfLoss ?? item.emailDate).slice(0, 4);
  const record = await createCase({
    files: filesOf(item),
    claimRef: await nextClaimRef(year),
    source: "email",
    isSynthetic: item.isSynthetic,
    useModel: opts.useModel,
    inboxId: item.id,
    loadRegister: opts.loadRegister,
  });
  item.status = "opened";
  item.claimRef = record.claimRef;
  await store.save(item.id, item);
  return { item, record };
}

export async function rejectInboxItem(id: string, reason: string): Promise<InboxItem> {
  const item = await store.load(id);
  if (!item) throw new Error(`No inbox item ${id}.`);
  if (item.status !== "pending") throw new Error(`This email is already ${item.status}.`);
  if (reason.trim().length < 10) throw new Error("Rejecting an email needs a reason — it is the record of why a notification was not treated as a claim.");
  item.status = "rejected";
  item.rejectedReason = reason.trim();
  await store.save(item.id, item);
  return item;
}
