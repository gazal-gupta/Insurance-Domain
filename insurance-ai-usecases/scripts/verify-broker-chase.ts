import "./_load-env";

/**
 * The missing-document API: a missing mandatory document emails the broker
 * once; nothing else does; every outcome is recorded; the caller is told by
 * a signed webhook.
 *
 *   npm run verify:broker-chase
 *
 * No database, mail provider or network. The shipped packs go through the real
 * intake parser and checklist; the store, the mailer and the webhook receiver
 * are in-memory stand-ins with the same contract.
 */

import fs from "node:fs";
import { ingestSubmission } from "@/lib/underwriting-workbench/intake";
import { loadSamplePackFiles } from "@/lib/underwriting-workbench/stq/sample-pack";
import {
  authenticateCaller,
  chaseMissingDocuments,
  ChaseDeps,
  ChaseRequest,
  ChaseSettings,
  memoryChaseStore,
  parseCallerTokens,
  rateLimitReason,
  signWebhook,
  verifyWebhookSignature,
  WEBHOOK_ATTEMPTS,
} from "@/lib/underwriting-workbench/stq/broker-chase";
import type { EmailSendResult } from "@/lib/underwriting-workbench/stq/email";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

const SECRET = "whsec_test_0123456789abcdef";
const SETTINGS: ChaseSettings = { ratePerMinute: 30, recipientDailyCap: 10, webhookUrl: "https://caller.example/hook", webhookSecret: SECRET };

function harness(settings: Partial<ChaseSettings> = {}, sendResult?: (n: number) => EmailSendResult, hookOk = true) {
  const store = memoryChaseStore();
  const sent: { to: string; subject: string; text: string }[] = [];
  let calls = 0;
  const hooks: { body: string; headers: Record<string, string> }[] = [];
  const deps: ChaseDeps = {
    store,
    settings: { ...SETTINGS, ...settings },
    sleep: async () => {},
    send: async (p) => {
      const r = sendResult ? sendResult(calls++) : { sent: true, provider: "resend" as const, reason: null, providerMessageId: `m${sent.length + 1}` };
      if (r.sent) sent.push(p);
      return r;
    },
    postWebhook: async (_url, body, headers) => {
      hooks.push({ body, headers });
      return hookOk ? { ok: true, status: 200, error: null } : { ok: false, status: 500, error: "HTTP 500" };
    },
  };
  return { store, sent, hooks, deps };
}

async function docsOf(ref: string, drop?: RegExp) {
  const files = (await loadSamplePackFiles(ref)).filter((f) => !drop || !drop.test(f.fileName));
  return (await ingestSubmission(files)).documents.map((d) => ({ fileName: d.fileName, kind: d.kind }));
}

async function main() {
  const complete = await docsOf("SUB-2026-0002");
  const noLossRun = await docsOf("SUB-2026-0002", /loss/i);
  const noSurvey = await docsOf("SUB-2026-0002", /survey/i);
  const req = (documents: ChaseRequest["documents"], extra: Partial<ChaseRequest> = {}): ChaseRequest => ({
    caller: "portal", submissionKey: "PORTAL-1001", lineId: "property", documents, brokerEmail: "Jo.Broker@Example.com", reference: "UK-PROP-2026-01", ...extra,
  });

  console.log("=== Who may call ===");
  const tokens = parseCallerTokens("portal:abcdefghijklmnopqrstuvwxyz012345, pas:short, :nameless-token-0123456789abcdef");
  check("a caller with a long token is registered", tokens.size === 1 && authenticateCaller("Bearer abcdefghijklmnopqrstuvwxyz012345", tokens) === "portal");
  check("a short token is ignored, not accepted", authenticateCaller("Bearer short", tokens) === null);
  check("a wrong token is refused", authenticateCaller("Bearer abcdefghijklmnopqrstuvwxyz012346", tokens) === null);
  check("no header is refused", authenticateCaller(null, tokens) === null);
  check("no tokens configured means nobody is let in", parseCallerTokens(undefined).size === 0);

  console.log("\n=== A missing mandatory document emails the broker, once ===");
  {
    const h = harness();
    const r = await chaseMissingDocuments(req(noLossRun), h.deps);
    check("the loss run is found missing and the email is sent", r.row.outcome === "sent" && h.sent.length === 1, r.row.reason ?? "");
    check("…to the address supplied, and nowhere else", h.sent[0]?.to === "jo.broker@example.com");
    check("…asking for the loss run, in words, with why", /loss run/i.test(h.sent[0]?.text ?? "") && /Why we need it:/.test(h.sent[0]?.text ?? ""));
    check("…and never a document kind or code", !/loss_run|sov_schedule|acord_form/.test(h.sent[0]?.text ?? ""));
    check("the record names the mandatory gap", r.row.mandatory_missing.map((m) => m.kind).join() === "loss_run");
    const again = await chaseMissingDocuments(req(noLossRun), h.deps);
    check("a retried call is a duplicate and sends nothing", again.status === "duplicate" && h.sent.length === 1);
    check("…and does not fire the webhook again", h.hooks.length === 1);
    check("…and returns the first request's record", again.row.id === r.row.id && again.row.outcome === "sent");
  }
  {
    const h = harness();
    const results = await Promise.all([1, 2, 3, 4, 5].map(() => chaseMissingDocuments(req(noLossRun), h.deps)));
    check("five concurrent calls send exactly one email", h.sent.length === 1, String(h.sent.length));
    check("…and record exactly one request", h.store.rows.length === 1 && results.filter((x) => !x.duplicate).length === 1);
  }
  {
    const h = harness();
    await chaseMissingDocuments(req(noLossRun), h.deps);
    const otherGap = await chaseMissingDocuments(req(await docsOf("SUB-2026-0002", /loss|schedule|sov/i)), h.deps);
    check("a different gap on the same submission is a new request", !otherGap.duplicate && h.sent.length === 2, otherGap.row.mandatory_missing.map((m) => m.kind).join());
    await chaseMissingDocuments(req(noLossRun, { caller: "pas" }), h.deps);
    check("the same key from a different caller is that caller's own request", h.sent.length === 3);
  }

  console.log("\n=== Nothing mandatory missing: no email, still recorded ===");
  {
    const h = harness();
    const r = await chaseMissingDocuments(req(complete), h.deps);
    check("a complete pack sends nothing", h.sent.length === 0 && r.row.outcome === "no_mandatory_missing");
    check("…is recorded, with the reason", h.store.rows.length === 1 && /Every required document has arrived/.test(r.row.reason ?? ""));
    check("…and the caller is told", h.hooks.length === 1 && JSON.parse(h.hooks[0].body).outcome === "no_mandatory_missing");
    const opt = await chaseMissingDocuments(req(noSurvey, { submissionKey: "PORTAL-1002" }), h.deps);
    check("a missing optional document alone sends nothing", h.sent.length === 0 && opt.row.outcome === "no_mandatory_missing", opt.row.reason ?? "");
    check("…but is recorded as outstanding", opt.row.optional_missing.map((m) => m.kind).join() === "survey_report" && /optional/.test(opt.row.reason ?? ""));
  }
  {
    const h = harness();
    await chaseMissingDocuments(req(await docsOf("SUB-2026-0002", /loss|survey/i)), h.deps);
    check("when mandatory and optional are both missing, the one email asks for both", /loss run/i.test(h.sent[0]?.text ?? "") && /survey/i.test(h.sent[0]?.text ?? ""));
    check("…with the mandatory one marked as holding the quote", /Required before we can quote/.test(h.sent[0]?.text ?? ""));
  }

  console.log("\n=== A check that did not run is not 'nothing missing' ===");
  {
    const h = harness();
    const r = await chaseMissingDocuments(req(complete, { lineId: "no_such_line" }), h.deps);
    check("an unknown line is recorded as not checked", r.row.outcome === "not_checked" && h.sent.length === 0, r.row.reason ?? "");
    const r2 = await chaseMissingDocuments(req(null, { checkNotRunReason: "None of the files could be read as a document." }), h.deps);
    check("unreadable documents are not checked, with the reason", r2.row.outcome === "not_checked" && /could be read/.test(r2.row.reason ?? ""));
    const r3 = await chaseMissingDocuments(req(noLossRun), h.deps);
    check("a not-checked record never blocks a later check that can run", r3.row.outcome === "sent" && h.sent.length === 1);
  }

  console.log("\n=== Not sent is recorded, and may be retried ===");
  {
    const h = harness();
    const r = await chaseMissingDocuments(req(noLossRun, { brokerEmail: null }), h.deps);
    check("no address: not sent, and says so", r.row.outcome === "not_sent" && /No broker email address/.test(r.row.reason ?? "") && h.sent.length === 0);
    const bad = await chaseMissingDocuments(req(noLossRun, { submissionKey: "K2", brokerEmail: "not-an-address" }), h.deps);
    check("an invalid address: not sent, and says so", bad.row.outcome === "not_sent" && /not a valid email/.test(bad.row.reason ?? ""));
    const retry = await chaseMissingDocuments(req(noLossRun), h.deps);
    check("a retry with an address sends, on the same request", retry.row.outcome === "sent" && retry.row.id === r.row.id && retry.row.attempts === 2 && h.sent.length === 1);
  }
  {
    const h = harness({}, (n) => (n === 0 ? { sent: false, provider: "resend", reason: "Resend 503: unavailable", providerMessageId: null } : { sent: true, provider: "resend", reason: null, providerMessageId: "ok" }));
    const r = await chaseMissingDocuments(req(noLossRun), h.deps);
    check("a provider failure is recorded with the provider's reason", r.row.outcome === "not_sent" && /503/.test(r.row.reason ?? ""));
    const r2 = await chaseMissingDocuments(req(noLossRun), h.deps);
    check("…and a retry sends", r2.row.outcome === "sent" && h.sent.length === 1);
  }
  {
    const h = harness();
    const first = await chaseMissingDocuments(req(noLossRun, { brokerEmail: null }), h.deps);
    h.store.rows[0].outcome = "pending"; // a run that stopped between sending and recording
    const r = await chaseMissingDocuments(req(noLossRun), h.deps);
    check("an earlier attempt with an unknown outcome is never retried", r.status === "in_progress" && h.sent.length === 0 && r.row.id === first.row.id);
  }

  console.log("\n=== Limits protect the broker and us ===");
  {
    const h = harness({ ratePerMinute: 3 });
    for (let i = 0; i < 3; i++) await chaseMissingDocuments(req(complete, { submissionKey: `R${i}` }), h.deps);
    check("a caller over its per-minute limit is refused", /Rate limit reached/.test((await rateLimitReason("portal", h.deps)) ?? ""));
    check("…another caller is not", (await rateLimitReason("pas", h.deps)) === null);
  }
  {
    const h = harness({ recipientDailyCap: 2 });
    for (let i = 0; i < 3; i++) await chaseMissingDocuments(req(noLossRun, { submissionKey: `C${i}` }), h.deps);
    const third = h.store.rows[2];
    check("one broker address gets at most the daily cap", h.sent.length === 2 && third.outcome === "not_sent" && /already received 2 emails/.test(third.reason ?? ""));
    await chaseMissingDocuments(req(noLossRun, { submissionKey: "C9", brokerEmail: "JO.BROKER@example.com" }), h.deps);
    check("…however the address is capitalised", h.sent.length === 2);
  }

  console.log("\n=== The webhook is signed, and says what was recorded ===");
  {
    const h = harness();
    const r = await chaseMissingDocuments(req(noLossRun), h.deps);
    const hook = h.hooks[0];
    const body = JSON.parse(hook.body);
    const nowS = Math.floor(Date.now() / 1000);
    check("delivered and recorded as delivered", r.row.webhook_status === "delivered" && r.row.webhook_attempts === 1);
    check("the event names the outcome", hook.headers["X-Workbench-Event"] === "missing_documents.sent" && body.outcome === "sent");
    check("the body lists the missing document in words, with why", /loss run/i.test(body.mandatory_missing[0]?.document ?? "") && !!body.mandatory_missing[0]?.why);
    check("the signature verifies", verifyWebhookSignature(hook.body, hook.headers["X-Workbench-Signature"], SECRET, nowS));
    check("…a changed body does not", !verifyWebhookSignature(hook.body.replace("sent", "nope"), hook.headers["X-Workbench-Signature"], SECRET, nowS));
    check("…the wrong secret does not", !verifyWebhookSignature(hook.body, hook.headers["X-Workbench-Signature"], "other-secret", nowS));
    check("…an old signature does not (replay)", !verifyWebhookSignature(hook.body, signWebhook(hook.body, SECRET, nowS - 3600), SECRET, nowS));
  }
  {
    const h = harness({}, undefined, false);
    const r = await chaseMissingDocuments(req(noLossRun), h.deps);
    check(`a failing receiver is tried ${WEBHOOK_ATTEMPTS} times and recorded as failed`, h.hooks.length === WEBHOOK_ATTEMPTS && r.row.webhook_status === "failed" && r.row.webhook_error === "HTTP 500");
    check("…and the email still stands", r.row.outcome === "sent" && h.sent.length === 1);
  }
  {
    const h = harness({ webhookSecret: null });
    const r = await chaseMissingDocuments(req(noLossRun), h.deps);
    check("no secret: no unsigned webhook is ever sent", h.hooks.length === 0 && r.row.webhook_status === "not_configured" && /unsigned/.test(r.row.webhook_error ?? ""));
  }

  console.log("\n=== No model, and the email is built from the config ===");
  const src = fs.readFileSync("lib/underwriting-workbench/stq/broker-chase.ts", "utf8");
  check("broker-chase.ts calls no model", !/from ["'][^"']*(llm|agents\/run|provider)/.test(src));
  check("the request type carries no list of what to ask for", !/missing\??:/.test(src.slice(src.indexOf("export interface ChaseRequest"), src.indexOf("export type ChaseResult"))));
  const route = fs.readFileSync("app/api/underwriting-workbench/stq/missing-documents/route.ts", "utf8");
  check("the route refuses with no token configured", /UW_BROKER_API_TOKENS/.test(route) && /status: 503/.test(route));
  check("the route refuses with no database rather than risk a second email", /isSupabaseConfigured\(\)/.test(route));
  check("the route is exempt from the browser login only because it checks its own token", /stq\/missing-documents/.test(fs.readFileSync("middleware.ts", "utf8")));

  console.log(failures === 0 ? "\nAll missing-document API checks passed." : `\n${failures} check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
