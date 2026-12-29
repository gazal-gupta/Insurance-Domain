/**
 * The missing-document email, callable by another system.
 *
 * A broker portal, a policy admin system or an email gateway sends us a
 * submission (its documents, or the id of a run we already hold). The intake
 * checklist checks it against the line's required documents, and when a
 * MANDATORY document is missing, the broker is emailed once, saying what
 * arrived, what is still needed and why. The caller is told what happened by
 * a signed webhook, and can ask again by GET.
 *
 * Why each rule is code, not judgement:
 *
 * - The trigger is the checklist, never a model. "Missing" is decided by
 *   evaluateIntakeChecklist(), the same function the intake screen and the
 *   deep validation step use, over the line's own config. Only a missing
 *   mandatory (critical) document sends an email; an optional gap is recorded
 *   and reported, because chasing a broker for something that does not hold
 *   the quote spends their goodwill on nothing.
 * - The email is built from the config, never from the caller. The caller
 *   supplies documents and an address, not a list of what to ask for, so no
 *   caller can make us ask a broker for something the line does not require.
 * - The recipient is supplied, not extracted. Nothing this workbench parses
 *   declares a broker's address reliably enough to email unattended.
 * - One email per submission and gap. A retried call (the normal behaviour of
 *   any system whose request timed out) must never email a broker twice, so
 *   the request is claimed in the database before anything is sent, keyed by
 *   caller, the caller's submission key and what is missing. A different gap
 *   on the same submission is a different request and is sent.
 * - Every outcome is recorded, including "not sent" and "not checked". A
 *   check that did not run is reported as not run, never as nothing missing.
 * - An email whose outcome is unknown is never retried. If a run stopped
 *   between sending and recording, the row stays "pending"; retrying it could
 *   be the second email, so it is reported for a person to look at.
 */

import crypto from "node:crypto";
import { DOCUMENT_KIND_LABEL } from "./doc-kinds";
import { evaluateIntakeChecklist, renderChecklistRequest } from "./intake-checklist";
import type { EmailSendResult } from "./email";
import type { DocumentKind } from "@/lib/underwriting-workbench/intake/types";

// --- Settings --------------------------------------------------------------

/** Requests one caller may make in a minute. A runaway loop on their side stops here. */
export const DEFAULT_RATE_PER_MINUTE = 30;
/** Emails one broker address may receive from this endpoint in a day, across all callers. */
export const DEFAULT_RECIPIENT_DAILY_CAP = 10;
/** A webhook signature older than this is refused by verifyWebhookSignature(). */
export const WEBHOOK_TOLERANCE_SECONDS = 300;
export const WEBHOOK_ATTEMPTS = 3;
const WEBHOOK_TIMEOUT_MS = 5000;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ChaseSettings {
  ratePerMinute: number;
  recipientDailyCap: number;
  webhookUrl: string | null;
  webhookSecret: string | null;
}

/** Read per call, so a changed setting needs no restart of this module. */
export function chaseSettings(env: NodeJS.ProcessEnv = process.env): ChaseSettings {
  const num = (v: string | undefined, d: number) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : d;
  };
  return {
    ratePerMinute: num(env.UW_BROKER_API_RATE_PER_MINUTE, DEFAULT_RATE_PER_MINUTE),
    recipientDailyCap: num(env.UW_BROKER_API_RECIPIENT_DAILY_CAP, DEFAULT_RECIPIENT_DAILY_CAP),
    webhookUrl: env.UW_BROKER_WEBHOOK_URL?.trim() || null,
    webhookSecret: env.UW_BROKER_WEBHOOK_SECRET?.trim() || null,
  };
}

// --- Who is calling --------------------------------------------------------

/**
 * `UW_BROKER_API_TOKENS="portal:<secret>,pas:<secret>"`. One token per calling
 * system, so the record says which system asked, and one can be revoked
 * without the others. A token shorter than 24 characters is ignored: it is
 * guessable, and an endpoint that sends email must not be.
 */
export function parseCallerTokens(raw: string | undefined): Map<string, string> {
  const out = new Map<string, string>();
  for (const part of (raw ?? "").split(",")) {
    const i = part.indexOf(":");
    if (i <= 0) continue;
    const name = part.slice(0, i).trim();
    const token = part.slice(i + 1).trim();
    if (name && token.length >= 24) out.set(token, name);
  }
  return out;
}

/** The caller's name for a bearer token, or null. Compared in constant time. */
export function authenticateCaller(authorization: string | null, tokens: Map<string, string>): string | null {
  const presented = (authorization ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!presented) return null;
  const a = Buffer.from(presented);
  let found: string | null = null;
  tokens.forEach((name, token) => {
    const b = Buffer.from(token);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) found = name;
  });
  return found;
}

// --- The record --------------------------------------------------------------

export type ChaseOutcome = "pending" | "sent" | "not_sent" | "no_mandatory_missing" | "not_checked";

export interface MissingItem {
  kind: string;
  document: string;
  why: string;
}

export interface ChaseRow {
  id: number;
  created_at: string;
  caller: string;
  submission_key: string;
  line_id: string | null;
  run_id: number | null;
  /** Line plus the sorted missing kinds; null when the checklist did not run. */
  fingerprint: string | null;
  outcome: ChaseOutcome;
  reason: string | null;
  broker_email: string | null;
  mandatory_missing: MissingItem[];
  optional_missing: MissingItem[];
  received: { fileName: string; kind: string }[];
  email_subject: string | null;
  email_text: string | null;
  email_provider: string | null;
  provider_message_id: string | null;
  email_sent_at: string | null;
  attempts: number;
  webhook_status: "delivered" | "failed" | "not_configured" | null;
  webhook_attempts: number;
  webhook_error: string | null;
  webhook_delivered_at: string | null;
}

export type ChaseRowInsert = Omit<ChaseRow, "id" | "created_at">;

/**
 * Where requests are kept. The Supabase implementation is in
 * broker-chase-store.ts; the checks use an in-memory one with the same
 * semantics, including the unique key that makes a claim atomic.
 */
export interface ChaseStore {
  /** Rows this caller created since the instant given. */
  countRecent(caller: string, sinceIso: string): Promise<number>;
  /** Emails actually sent to this address since the instant given, across all callers. */
  countSentTo(email: string, sinceIso: string): Promise<number>;
  /** Insert, unless a row with the same caller, key and non-null fingerprint exists; then return that one. */
  claim(row: ChaseRowInsert): Promise<{ claimed: true; row: ChaseRow } | { claimed: false; existing: ChaseRow }>;
  /** Move a not_sent row back to pending, only if it is still not_sent. True when this call won. */
  reclaim(id: number): Promise<boolean>;
  update(id: number, patch: Partial<ChaseRowInsert>): Promise<ChaseRow>;
  list(caller: string, submissionKey: string): Promise<ChaseRow[]>;
}

// --- The request ---------------------------------------------------------------

export interface ChaseRequest {
  caller: string;
  submissionKey: string;
  lineId: string;
  runId?: number | null;
  /** What intake classified. Null with checkNotRunReason when nothing could be read at all. */
  documents: { fileName: string; kind: string }[] | null;
  checkNotRunReason?: string | null;
  brokerEmail?: string | null;
  brokerName?: string | null;
  reference?: string | null;
  insured?: string | null;
}

export type ChaseResult =
  | { status: "recorded"; row: ChaseRow; duplicate: false }
  | { status: "duplicate"; row: ChaseRow; duplicate: true }
  /** An earlier attempt's outcome is unknown; nothing was sent this time. */
  | { status: "in_progress"; row: ChaseRow; duplicate: true };

export interface WebhookPost {
  (url: string, body: string, headers: Record<string, string>): Promise<{ ok: boolean; status: number | null; error: string | null }>;
}

export interface ChaseDeps {
  store: ChaseStore;
  send: (p: { to: string; subject: string; text: string; html?: string }) => Promise<EmailSendResult>;
  postWebhook?: WebhookPost;
  settings: ChaseSettings;
  now?: () => Date;
  sleep?: (ms: number) => Promise<void>;
}

/** Null when the caller may proceed; otherwise the reason to refuse with 429. */
export async function rateLimitReason(caller: string, deps: Pick<ChaseDeps, "store" | "settings" | "now">): Promise<string | null> {
  const now = (deps.now ?? (() => new Date()))();
  const used = await deps.store.countRecent(caller, new Date(now.getTime() - 60_000).toISOString());
  return used >= deps.settings.ratePerMinute
    ? `Rate limit reached: ${deps.settings.ratePerMinute} requests a minute for caller "${caller}". Try again in a minute.`
    : null;
}

const label = (kind: string) => DOCUMENT_KIND_LABEL[kind] ?? "other document";

/**
 * Check the submission and, when a mandatory document is missing, email the
 * broker once. Never throws for a business outcome: each one is a row.
 */
export async function chaseMissingDocuments(req: ChaseRequest, deps: ChaseDeps): Promise<ChaseResult> {
  const now = deps.now ?? (() => new Date());
  const base: ChaseRowInsert = {
    caller: req.caller,
    submission_key: req.submissionKey,
    line_id: req.lineId,
    run_id: req.runId ?? null,
    fingerprint: null,
    outcome: "pending",
    reason: null,
    // Lower-cased so the daily cap counts one broker once, however the address was typed.
    broker_email: req.brokerEmail?.trim().toLowerCase() || null,
    mandatory_missing: [],
    optional_missing: [],
    received: req.documents ?? [],
    email_subject: null,
    email_text: null,
    email_provider: null,
    provider_message_id: null,
    email_sent_at: null,
    attempts: 0,
    webhook_status: null,
    webhook_attempts: 0,
    webhook_error: null,
    webhook_delivered_at: null,
  };

  // 1. The check. A checklist that did not run is recorded as not checked,
  //    with no fingerprint, so it never blocks a later call that can run it.
  const checklist = req.documents
    ? await evaluateIntakeChecklist(req.lineId, req.documents.map((d) => ({ kind: d.kind as DocumentKind })))
    : { available: false as const, lineId: req.lineId, reason: req.checkNotRunReason ?? "No documents could be read, so the checklist did not run." };
  if (!checklist.available) {
    const claimed = await deps.store.claim({ ...base, outcome: "not_checked", reason: `Not checked: ${checklist.reason}` });
    const row = claimed.claimed ? claimed.row : claimed.existing;
    return { status: "recorded", row: await notify(row, deps), duplicate: false };
  }

  const toItem = (m: { kind: string; why: string }): MissingItem => ({ kind: m.kind, document: label(m.kind), why: m.why });
  const mandatory = checklist.missing.filter((m) => m.critical).map(toItem);
  const optional = checklist.missing.filter((m) => !m.critical).map(toItem);
  const fingerprint = `${req.lineId}|${checklist.missing.map((m) => m.kind).sort().join(",") || "none"}`;
  const row0: ChaseRowInsert = { ...base, fingerprint, mandatory_missing: mandatory, optional_missing: optional };

  // 2. Nothing mandatory missing: recorded, no email.
  if (mandatory.length === 0) {
    const reason = optional.length
      ? `Every mandatory document has arrived. ${optional.length} optional item(s) are outstanding; they do not hold the quote, so the broker was not emailed.`
      : "Every required document has arrived, so the broker was not emailed.";
    const claimed = await deps.store.claim({ ...row0, outcome: "no_mandatory_missing", reason });
    if (!claimed.claimed) return { status: "duplicate", row: claimed.existing, duplicate: true };
    return { status: "recorded", row: await notify(claimed.row, deps), duplicate: false };
  }

  // 3. Claim before sending. The unique key makes this atomic across
  //    concurrent calls; only the winner sends.
  const claimed = await deps.store.claim({ ...row0, outcome: "pending", attempts: 1 });
  let row: ChaseRow;
  if (claimed.claimed) {
    row = claimed.row;
  } else {
    const ex = claimed.existing;
    if (ex.outcome === "pending") return { status: "in_progress", row: ex, duplicate: true };
    if (ex.outcome !== "not_sent") return { status: "duplicate", row: ex, duplicate: true };
    // A request that was refused or failed may be tried again; only one retry wins.
    if (!(await deps.store.reclaim(ex.id))) {
      const latest = (await deps.store.list(req.caller, req.submissionKey)).find((r) => r.id === ex.id) ?? ex;
      return { status: "in_progress", row: latest, duplicate: true };
    }
    row = await deps.store.update(ex.id, { attempts: ex.attempts + 1, broker_email: row0.broker_email, received: row0.received, run_id: row0.run_id });
  }

  // 4. Send, or record precisely why not.
  const composed = renderChecklistRequest(checklist.missing, {
    reference: req.reference ?? null,
    insured: req.insured ?? null,
    brokerName: req.brokerName ?? null,
    received: req.documents ?? [],
  });
  let patch: Partial<ChaseRowInsert>;
  const to = row0.broker_email;
  if (!to || !EMAIL_RE.test(to)) {
    patch = { outcome: "not_sent", reason: to ? `"${to}" is not a valid email address.` : "No broker email address was supplied (broker_email)." };
  } else if ((await deps.store.countSentTo(to, new Date(now().getTime() - 86_400_000).toISOString())) >= deps.settings.recipientDailyCap) {
    patch = { outcome: "not_sent", reason: `${to} has already received ${deps.settings.recipientDailyCap} emails from this service today; not sent, to protect the broker from a runaway caller.` };
  } else {
    const result = await deps.send({ to, subject: composed.subject, text: composed.text, html: composed.html });
    patch = result.sent
      ? { outcome: "sent", reason: null, email_provider: result.provider, provider_message_id: result.providerMessageId, email_sent_at: now().toISOString() }
      : { outcome: "not_sent", reason: result.reason ?? "The email provider did not accept the message.", email_provider: result.provider };
  }
  row = await deps.store.update(row.id, { ...patch, email_subject: composed.subject, email_text: composed.text });
  return { status: "recorded", row: await notify(row, deps), duplicate: false };
}

// --- The outbound webhook --------------------------------------------------------

/** The body the caller receives. Built from the row, so it says exactly what was recorded. */
export function webhookPayload(row: ChaseRow, occurredAt: string) {
  return {
    event: `missing_documents.${row.outcome}`,
    delivery_id: String(row.id),
    caller: row.caller,
    submission_key: row.submission_key,
    line: row.line_id,
    run_id: row.run_id,
    outcome: row.outcome,
    reason: row.reason,
    mandatory_missing: row.mandatory_missing.map(({ document, why }) => ({ document, why })),
    optional_missing: row.optional_missing.map(({ document, why }) => ({ document, why })),
    email: row.outcome === "sent" ? { to: row.broker_email, sent_at: row.email_sent_at, subject: row.email_subject } : null,
    occurred_at: occurredAt,
  };
}

/** `t=<unix seconds>,v1=<hex HMAC-SHA256 of "t.body">` — the timestamp is signed, so a replay with a new one fails. */
export function signWebhook(body: string, secret: string, unixSeconds: number): string {
  const mac = crypto.createHmac("sha256", secret).update(`${unixSeconds}.${body}`).digest("hex");
  return `t=${unixSeconds},v1=${mac}`;
}

/** For the receiver (and the checks): true only for an unaltered body, the right secret, and a recent timestamp. */
export function verifyWebhookSignature(body: string, header: string | null, secret: string, nowSeconds: number, toleranceSeconds = WEBHOOK_TOLERANCE_SECONDS): boolean {
  const m = /^t=(\d+),v1=([0-9a-f]{64})$/.exec(header ?? "");
  if (!m) return false;
  const t = Number(m[1]);
  if (Math.abs(nowSeconds - t) > toleranceSeconds) return false;
  const expected = Buffer.from(signWebhook(body, secret, t).split("v1=")[1], "hex");
  const given = Buffer.from(m[2], "hex");
  return expected.length === given.length && crypto.timingSafeEqual(expected, given);
}

export const defaultPostWebhook: WebhookPost = async (url, body, headers) => {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), WEBHOOK_TIMEOUT_MS);
  try {
    const res = await fetch(url, { method: "POST", headers, body, signal: ctl.signal });
    return { ok: res.ok, status: res.status, error: res.ok ? null : `HTTP ${res.status}` };
  } catch (err) {
    return { ok: false, status: null, error: err instanceof Error ? err.message : String(err) };
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Tell the caller. Unsigned delivery is never attempted: a receiver that
 * cannot verify a message cannot trust it, so with no secret the outcome is
 * "not configured" and the caller reads the result by GET instead.
 */
async function notify(row: ChaseRow, deps: ChaseDeps): Promise<ChaseRow> {
  const { webhookUrl, webhookSecret } = deps.settings;
  if (!webhookUrl || !webhookSecret) {
    return deps.store.update(row.id, { webhook_status: "not_configured", webhook_error: !webhookUrl ? "UW_BROKER_WEBHOOK_URL is not set." : "UW_BROKER_WEBHOOK_SECRET is not set; unsigned webhooks are never sent." });
  }
  const now = deps.now ?? (() => new Date());
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const post = deps.postWebhook ?? defaultPostWebhook;
  const occurredAt = now().toISOString();
  const body = JSON.stringify(webhookPayload(row, occurredAt));
  let last: string | null = null;
  for (let attempt = 1; attempt <= WEBHOOK_ATTEMPTS; attempt++) {
    const sig = signWebhook(body, webhookSecret, Math.floor(now().getTime() / 1000));
    const r = await post(webhookUrl, body, {
      "Content-Type": "application/json",
      "X-Workbench-Event": `missing_documents.${row.outcome}`,
      "X-Workbench-Delivery": String(row.id),
      "X-Workbench-Signature": sig,
    });
    if (r.ok) return deps.store.update(row.id, { webhook_status: "delivered", webhook_attempts: attempt, webhook_error: null, webhook_delivered_at: now().toISOString() });
    last = r.error ?? `HTTP ${r.status}`;
    if (attempt < WEBHOOK_ATTEMPTS) await sleep(500 * attempt);
  }
  return deps.store.update(row.id, { webhook_status: "failed", webhook_attempts: WEBHOOK_ATTEMPTS, webhook_error: last });
}

// --- In-memory store, for the checks -------------------------------------------------

export function memoryChaseStore(clock: () => Date = () => new Date()): ChaseStore & { rows: ChaseRow[] } {
  const rows: ChaseRow[] = [];
  let next = 1;
  const store = {
    rows,
    async countRecent(caller: string, since: string) {
      return rows.filter((r) => r.caller === caller && r.created_at >= since).length;
    },
    async countSentTo(email: string, since: string) {
      return rows.filter((r) => r.outcome === "sent" && r.broker_email?.toLowerCase() === email.toLowerCase() && (r.email_sent_at ?? "") >= since).length;
    },
    async claim(row: ChaseRowInsert) {
      const existing = row.fingerprint === null ? undefined : rows.find((r) => r.caller === row.caller && r.submission_key === row.submission_key && r.fingerprint === row.fingerprint);
      if (existing) return { claimed: false as const, existing: { ...existing } };
      const created: ChaseRow = { ...row, id: next++, created_at: clock().toISOString() };
      rows.push(created);
      return { claimed: true as const, row: { ...created } };
    },
    async reclaim(id: number) {
      const r = rows.find((x) => x.id === id);
      if (!r || r.outcome !== "not_sent") return false;
      r.outcome = "pending";
      return true;
    },
    async update(id: number, patch: Partial<ChaseRowInsert>) {
      const r = rows.find((x) => x.id === id);
      if (!r) throw new Error(`No request ${id}.`);
      Object.assign(r, patch);
      return { ...r };
    },
    async list(caller: string, key: string) {
      return rows.filter((r) => r.caller === caller && r.submission_key === key).map((r) => ({ ...r })).sort((a, b) => b.id - a.id);
    },
  };
  return store;
}
