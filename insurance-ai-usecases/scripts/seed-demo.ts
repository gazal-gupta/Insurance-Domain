import "./_load-env";

/**
 * Fills an empty workbench with a book of transactions, so the ledger, the
 * Decision Centre and the KPI dashboard can be shown with history behind them
 * rather than one run made thirty seconds ago.
 *
 * Three rules shape how it does that, and they are the reason this script is
 * longer than "insert fourteen rows".
 *
 * 1. **It writes nothing itself.** Every run goes through the app's own
 *    `/stq/process` route and every decision through `/stq/runs/[id]/decision`.
 *    Those routes compute the override flag on the server, mark the run
 *    synthetic, and back-link the audit rows to the run they explain. A seeder
 *    inserting rows directly would be a second writer, and the first column
 *    either one forgot would be missing from seeded history only — which is
 *    the history a demo is read from.
 *
 * 2. **Nothing is backdated.** Every seeded run carries the timestamp of the
 *    moment it actually ran. A ledger spread convincingly across three weeks
 *    would be a fabricated record, which is the one thing this workbench is
 *    built to make impossible. The rows are real runs of real documents; only
 *    the documents are authored, and `is_synthetic` says so on every one.
 *
 * 3. **It deletes nothing.** Re-running adds to the book. Clearing seeded
 *    history is a decision with a blast radius, so it is left to whoever is
 *    looking at the database.
 *
 * Usage:
 *   npm run dev                     # in one terminal
 *   npm run seed:demo               # in another
 *   npm run seed:demo -- --dry-run  # the plan and what each entry would do
 *   npm run seed:demo -- --quick    # the short book: four runs, low and
 *                                   # medium complexity only, roughly 35,000
 *                                   # prompt tokens. What to run on the
 *                                   # morning of a demo; the full book is
 *                                   # thirteen runs and most of a free tier's
 *                                   # daily allowance.
 *   npm run seed:demo -- --limit 4  # the first four entries only
 *   npm run seed:demo -- --pace 30  # thirty seconds between runs, so a hosted
 *                                   # free tier metered by the minute is not
 *                                   # exhausted three runs in
 *   npm run seed:demo -- --repeat 3 # the whole book three times over, for a
 *                                   # ledger with more in it. Every run is a
 *                                   # real run of a real pack: the only thing
 *                                   # repetition adds is volume, and the rows
 *                                   # stay marked synthetic.
 *   npm run seed:demo -- --without-database
 *                                   # run the book and keep nothing: a smoke
 *                                   # test of the pipeline, not seeding
 *   npm run seed:demo -- --base-url https://… --auth demo:secret
 */

import { DEMO_BOOK, QUICK_BOOK, PlanEntry, PlannedDecision } from "@/lib/underwriting-workbench/stq/demo-book";

interface Args {
  baseUrl: string;
  auth: string | null;
  dryRun: boolean;
  /** Run the book without a database: a smoke test, explicitly not seeding. */
  withoutDatabase: boolean;
  limit: number;
  /** How many times to put the whole book through. */
  repeat: number;
  /**
   * Seconds to wait between runs.
   *
   * A hosted free tier meters by the minute, and this script fires a book of
   * submissions at it back to back — which is the fastest possible way to
   * exhaust one. Pacing costs wall-clock time and buys a book that actually
   * finishes.
   */
  pace: number;
  /**
   * Run the short book instead of the full one.
   *
   * Three entries holding the same shape as the long book — something quoted,
   * something with the broker, something undecided — over the low- and
   * medium-complexity packs only. The full book is worth seeding once; it is
   * the wrong thing to fire at a free tier an hour before a demo.
   */
  quick: boolean;
}

function parseArgs(): Args {
  const argv = process.argv.slice(2);
  const get = (flag: string): string | null => {
    const i = argv.indexOf(flag);
    return i >= 0 && argv[i + 1] ? argv[i + 1] : null;
  };
  return {
    baseUrl: (get("--base-url") ?? process.env.SEED_BASE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
    auth: get("--auth") ?? process.env.SEED_AUTH ?? null,
    dryRun: argv.includes("--dry-run"),
    withoutDatabase: argv.includes("--without-database"),
    quick: argv.includes("--quick"),
    limit: Number(get("--limit") ?? DEMO_BOOK.length),
    repeat: Math.max(1, Number(get("--repeat") ?? 1)),
    pace: Math.max(0, Number(get("--pace") ?? 0)),
  };
}

function headers(args: Args, json = true): Record<string, string> {
  const h: Record<string, string> = {};
  if (json) h["Content-Type"] = "application/json";
  // The demo gate is HTTP Basic and covers API routes as well as pages.
  if (args.auth) h.Authorization = `Basic ${Buffer.from(args.auth).toString("base64")}`;
  return h;
}

function money(n: number | null | undefined): string {
  return n == null ? "—" : `£${Math.round(n).toLocaleString("en-GB")}`;
}

interface RunOutcome {
  savedRunId: number | null;
  submissionRef: string;
  state: string;
  band: string;
  verdict: string;
  appetite: string | null;
  premium: number | null;
  quoteStatus: string;
  totalMs: number;
  completeness: string;
}

/**
 * What actually went wrong, rather than the one word fetch reports.
 *
 * A torn NDJSON stream surfaces as `TypeError: terminated`, and the real reason
 * — the server process died, the body timed out, the socket was reset — is on
 * `err.cause`, which nobody thinks to unwrap. That single unhelpful word has
 * already cost more debugging time than every other error in this script put
 * together, so it is unwrapped here and the next place to look is named.
 */
function describeFailure(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  const cause = err instanceof Error ? (err as { cause?: unknown }).cause : undefined;
  const causeText =
    cause instanceof Error
      ? `${cause.message}${(cause as { code?: string }).code ? ` (${(cause as { code?: string }).code})` : ""}`
      : cause
        ? String(cause)
        : null;

  const all = `${message} ${causeText ?? ""}`;
  if (/\b429\b|RESOURCE_EXHAUSTED|too many requests|rate limit|quota/i.test(all)) {
    return [
      "The model provider refused the call: rate limited (429).",
      message,
      "This is the provider's quota, not a fault in the pipeline. Nothing is wrong with the run.",
      "Either wait for the quota window to reset and re-run with --pace 30, or switch to a local model (UC4_LLM_PROVIDER=ollama).",
    ]
      .filter(Boolean)
      .join("\n         ");
  }

  if (/terminated|fetch failed|socket hang up|ECONNRESET/i.test(message)) {
    return [
      message,
      causeText ? `caused by: ${causeText}` : null,
      "The stream was cut before the run finished. The reason is in the `npm run dev` window, not here — look at the last lines it printed.",
      "Common causes: the dev server crashed or ran out of memory, or a model call took longer than the HTTP client would wait.",
    ]
      .filter(Boolean)
      .join("\n         ");
  }
  return causeText ? `${message} (caused by: ${causeText})` : message;
}

/**
 * POSTs and returns the response as a Node stream, with no inactivity timeout.
 *
 * `fetch` is the obvious tool and the wrong one here. Node's built-in client
 * gives up after five minutes of silence on a response body
 * (UND_ERR_BODY_TIMEOUT), and a local model on a laptop CPU routinely takes
 * longer than that on a single extraction call — one measured run spent
 * 300,846ms on it, six-tenths of a second past the cliff. The run itself had
 * not failed; only the client watching it had. That surfaced as a torn stream
 * with no reason attached, which is the least useful way this could possibly
 * have been reported.
 *
 * The timeout is not configurable on `fetch` without the undici package, which
 * is not a dependency here, so this drops to `node:http` — where the default is
 * no timeout at all. Seeding is a deliberate, watched operation: the right
 * behaviour is to wait as long as the work takes, and for the person watching
 * to stop it if they have had enough.
 */
async function postStream(
  url: string,
  hdrs: Record<string, string>,
  payload: string
): Promise<{ status: number; statusText: string; stream: import("node:stream").Readable }> {
  const { request } = await import(url.startsWith("https:") ? "node:https" : "node:http");
  return new Promise((resolve, reject) => {
    const req = request(
      url,
      { method: "POST", headers: { ...hdrs, "Content-Length": Buffer.byteLength(payload) } },
      (res: import("node:http").IncomingMessage) =>
        resolve({ status: res.statusCode ?? 0, statusText: res.statusMessage ?? "", stream: res })
    );
    req.on("error", reject);
    // Explicit: no socket timeout, for the reason above.
    req.setTimeout(0);
    req.end(payload);
  });
}

/**
 * Runs one submission through the app and reads the NDJSON stream to the end.
 *
 * The stream is the same one the UI watches, so anything this script reports is
 * something a person watching the screen would have seen.
 */
async function runOne(args: Args, entry: PlanEntry): Promise<RunOutcome> {
  const res = await postStream(
    `${args.baseUrl}/api/underwriting-workbench/stq/process`,
    headers(args),
    JSON.stringify({ sample_pack: entry.packRef, include_late_arrival: entry.includeLateArrival })
  );
  if (res.status < 200 || res.status >= 300) {
    const body: string = await new Promise((resolve) => {
      let t = "";
      res.stream.setEncoding("utf8");
      res.stream.on("data", (c: string) => (t += c));
      res.stream.on("end", () => resolve(t));
    });
    throw new Error(`${res.status} ${res.statusText}: ${body.slice(0, 300)}`);
  }

  let buffer = "";
  let complete: Record<string, unknown> | null = null;
  let runComplete: Record<string, unknown> | null = null;
  const warnings: string[] = [];
  const decoder = new TextDecoder();

  for await (const chunk of res.stream) {
    buffer += decoder.decode(chunk as Buffer, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.trim()) continue;
      const event = JSON.parse(line) as Record<string, unknown>;
      if (event.type === "step_recorded") {
        process.stdout.write(
          `      ${String(event.seq ?? "")}. ${String(event.label ?? event.stage ?? "")} — ${String(event.status ?? "")}, ${Math.round(Number(event.durationMs ?? 0))}ms\n`
        );
      }
      if (event.type === "warning") warnings.push(String(event.message));
      // Why a step degraded. The pipeline emits this and the seeder used to
      // drop it, so "extraction — degraded, 1337ms" was the whole story: the
      // run survived, and the reason it had to survive was invisible. That is
      // the difference between "the model is misconfigured" and "the model is
      // fine" — and the run looks identical either way.
      if (event.type === "stage_error") {
        warnings.push(`${String(event.stage ?? "step")} degraded: ${String(event.message).split("\n")[0]}`);
      }
      if (event.type === "error") throw new Error(String(event.message));
      if (event.type === "run_complete") runComplete = event;
      if (event.type === "complete") complete = event.data as Record<string, unknown>;
    }
  }

  if (!complete) throw new Error("The run ended without a completion event.");
  for (const w of warnings) console.log(`      note: ${w}`);

  const dossier = complete.dossier as Record<string, any>;
  const quote = complete.quote as Record<string, any> | null;
  return {
    savedRunId: (complete.stq_run_id as number | null) ?? null,
    submissionRef: String(complete.submission_ref),
    state: String(dossier.state),
    band: String(dossier.triage?.band ?? "—"),
    verdict: String(dossier.validation?.verdict ?? "—"),
    appetite: dossier.appetite?.decision ?? null,
    premium: quote?.premium?.expected ?? null,
    quoteStatus: String(quote?.status ?? "—"),
    totalMs: Number(runComplete?.totalMs ?? 0),
    completeness: String(dossier.completeness ?? "—"),
  };
}

/** Records the planned decision against a saved run, through the app's route. */
async function decideOne(args: Args, runId: number, plan: PlannedDecision, premium: number | null): Promise<string> {
  // An Amend states the revised price. With no price to revise — a run that
  // reached no model, so no figure was produced — there is nothing to amend to,
  // and inventing one would put a number in the file that nobody set.
  if (plan.decision === "Amend" && premium == null) {
    return "skipped: an amended decision must state a revised premium, and this run produced no price";
  }

  const res = await fetch(`${args.baseUrl}/api/underwriting-workbench/stq/runs/${runId}/decision`, {
    method: "POST",
    headers: headers(args),
    body: JSON.stringify({
      decision: plan.decision,
      decided_by: plan.decidedBy,
      rationale: plan.rationale,
      override_reason: plan.overrideReason,
      amended_premium: plan.decision === "Amend" && premium != null ? Math.round(premium * (plan.amendFactor ?? 1)) : null,
    }),
  });
  const body = (await res.json()) as Record<string, unknown>;
  if (!res.ok) return `failed: ${String(body.error ?? res.status)}`;
  return `${plan.decision} by ${plan.decidedBy} — ${body.override ? `override of ${String(body.recommendation)}` : `agreed with ${String(body.recommendation)}`}`;
}

/** Raises the broker request the dossier asks for, moving the run to AWAITING_BROKER. */
async function requestFromBroker(args: Args, runId: number): Promise<string> {
  const res = await fetch(`${args.baseUrl}/api/underwriting-workbench/stq/runs/${runId}/broker-request`, {
    method: "POST",
    headers: headers(args),
  });
  const body = (await res.json()) as Record<string, unknown>;
  if (!res.ok) return `broker request failed: ${String(body.error ?? res.status)}`;
  if (body.recorded !== true) return `nothing outstanding to ask the broker for`;
  const items = (body.request as { items?: unknown[] } | undefined)?.items?.length ?? 0;
  return `${items} item(s) requested from the broker — now ${String(body.state ?? "unchanged")}`;
}

/** Issues the quote, moving the run to QUOTED. */
async function issueQuote(args: Args, runId: number): Promise<string> {
  const res = await fetch(`${args.baseUrl}/api/underwriting-workbench/stq/runs/${runId}/issue`, {
    method: "POST",
    headers: headers(args),
    body: JSON.stringify({ issued_by: "Demo desk" }),
  });
  const body = (await res.json()) as Record<string, unknown>;
  if (!res.ok) return `not issued: ${String(body.error ?? res.status)}`;
  return `quote issued at ${money(Number(body.premium))} — now QUOTED`;
}

async function main() {
  const args = parseArgs();
  const book = args.quick ? QUICK_BOOK : DEMO_BOOK;
  const single = book.slice(0, Math.max(0, args.limit));
  // Repetition is real repetition: each pass runs every pack again through the
  // app's own routes. Nothing is copied, so a bigger ledger costs the time it
  // would have cost to do the work.
  const entries = Array.from({ length: args.repeat }, () => single).flat();

  console.log("\nSeeding the Submission-to-Quote workbench with a book of transactions.");
  if (args.quick) {
    console.log("Book:   the short one — low and medium complexity only, every agent still runs on each.");
  }
  console.log(`Target: ${args.baseUrl}`);
  console.log(
    `Plan:   ${entries.length} run(s)${args.repeat > 1 ? ` (the book ${args.repeat} times over)` : ""}, ` +
      `${entries.filter((e) => e.decision).length} decided, ${entries.filter((e) => !e.decision).length} left in the queue.\n`
  );

  if (args.dryRun) {
    for (const [i, e] of Array.from(entries.entries())) {
      console.log(`${String(i + 1).padStart(2)}. ${e.packRef}${e.includeLateArrival ? " + late-arriving report" : ""}`);
      console.log(`    ${e.purpose}`);
      console.log(`    decision: ${e.decision ? `${e.decision.decision} by ${e.decision.decidedBy}` : "none — left undecided"}`);
      const after = [e.requestFromBroker ? "raises a broker request (AWAITING_BROKER)" : null, e.issueQuote ? "issues the quote (QUOTED)" : null].filter(Boolean);
      console.log(`    then:     ${after.length > 0 ? after.join(", ") : "nothing further"}\n`);
    }
    console.log("Dry run: nothing was run and nothing was written.");
    return;
  }

  // Fail before spending model quota, not after. The ledger endpoint answers
  // both questions in one call: is the app up, and is there anywhere to save.
  let existingSynthetic = 0;
  try {
    const res = await fetch(`${args.baseUrl}/api/underwriting-workbench/stq/ledger?limit=300`, { headers: headers(args, false) });
    if (res.status === 401) {
      console.error("The app answered 401. It is behind the demo gate — pass --auth user:password (DEMO_USERNAME / DEMO_PASSWORD).");
      process.exit(1);
    }
    const text = await res.text();
    // The gate answers in plain text, so a parse error here would otherwise be
    // reported as "the app is not running" when it plainly is.
    let body: Record<string, any>;
    try {
      body = JSON.parse(text) as Record<string, any>;
    } catch {
      console.error(`The app answered ${res.status} with something that is not JSON:\n  ${text.trim().slice(0, 200)}`);
      if (/DEMO_PASSWORD/.test(text)) {
        console.error("\nA production build refuses every request until DEMO_PASSWORD is set, so it cannot go public by accident.");
        console.error("Set DEMO_PASSWORD, then pass --auth demo:<that password>. Or use npm run dev, where the gate is off.");
      }
      process.exit(1);
    }
    if (body.databaseConfigured !== true && !args.withoutDatabase) {
      console.error("No database is configured, so seeded runs would not be saved and the dashboard would still be empty.\n");
      console.error("  1. Create a Supabase project and put NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local");
      console.error("  2. npm run db:bundle, then paste supabase/bundle.sql into the Supabase SQL editor");
      console.error("  3. npm run check  — it names anything still missing and what each gap costs");
      console.error("\nTo run the book anyway as a pipeline smoke test, knowing nothing will be kept: --without-database");
      process.exit(1);
    }
    if (body.databaseConfigured !== true) {
      console.log("No database is configured. The book will run and nothing will be saved.");
      console.log("This is a smoke test of the pipeline, not seeding: the dashboard will be exactly as empty afterwards.\n");
    }
    existingSynthetic = Number(body.synthetic?.runs ?? 0);
  } catch (err) {
    console.error(`Could not reach ${args.baseUrl} — start the app first (npm run dev).`);
    console.error(`  ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }

  if (existingSynthetic > 0) {
    console.log(`The ledger already holds ${existingSynthetic} synthetic run(s). This adds to them; nothing is deleted.\n`);
  }

  let saved = 0;
  let decided = 0;
  const failures: string[] = [];

  for (const [i, entry] of Array.from(entries.entries())) {
    const label = `${String(i + 1).padStart(2)}/${entries.length}  ${entry.packRef}${entry.includeLateArrival ? " +report" : ""}`;
    console.log(`${label}  ${entry.purpose}`);
    try {
      const outcome = await runOne(args, entry);
      saved += outcome.savedRunId != null ? 1 : 0;
      console.log(
        `      → run ${outcome.savedRunId ?? "not saved"} · ${outcome.verdict} · ${outcome.band} · ${outcome.appetite ?? "no appetite position"} · ${money(outcome.premium)} · ${outcome.quoteStatus} · ${(outcome.totalMs / 1000).toFixed(1)}s`
      );
      if (outcome.completeness !== "full") {
        console.log(`      → ${outcome.completeness}: no model answered, so appetite, pricing and the memo were skipped and labelled.`);
      }
      if (entry.decision && outcome.savedRunId != null) {
        const result = await decideOne(args, outcome.savedRunId, entry.decision, outcome.premium);
        console.log(`      → ${result}`);
        if (/^(failed|skipped)/.test(result)) failures.push(`${label}: ${result}`);
        else decided++;
      }
      // The states a book actually sits in: out to the broker, and issued.
      // Both go through the app's routes, so both are refused if the run is
      // not in a state they can legally follow.
      if (entry.requestFromBroker && outcome.savedRunId != null) {
        console.log(`      → ${await requestFromBroker(args, outcome.savedRunId)}`);
      }
      if (entry.issueQuote && outcome.savedRunId != null) {
        console.log(`      → ${await issueQuote(args, outcome.savedRunId)}`);
      }
    } catch (err) {
      const message = describeFailure(err);
      console.log(`      → FAILED: ${message}`);
      failures.push(`${label}: ${message}`);
      // A rate limit is the one failure where continuing immediately
      // guarantees the same failure again, and does it for every remaining
      // entry. Back off once rather than burning the rest of the book.
      if (/rate limited/i.test(message) && i < entries.length - 1) {
        const wait = Math.max(args.pace, 60);
        console.log(`      → waiting ${wait}s before the next run, so the quota window can move on.`);
        await new Promise((r) => setTimeout(r, wait * 1000));
      }
    }
    console.log("");

    if (args.pace > 0 && i < entries.length - 1) {
      console.log(`   pacing: ${args.pace}s before the next run.\n`);
      await new Promise((r) => setTimeout(r, args.pace * 1000));
    }
  }

  console.log("=".repeat(70));
  console.log(`${saved}/${entries.length} run(s) saved, ${decided} decision(s) recorded.`);
  if (failures.length > 0) {
    console.log(`\n${failures.length} did not complete:`);
    for (const f of failures) console.log(`  - ${f}`);
  }
  console.log("\nEvery run above is marked synthetic, so:");
  console.log("  - the ledger and the KPI dashboard total it separately from real business;");
  console.log("  - the AI agreement rate stays unavailable until real decisions exist, because");
  console.log("    a rate carried over the reporting floor by demo clicks is not a finding.");
  console.log("\nThen: /underwriting/decisions · /underwriting/runs · /underwriting/stq/kpi");
  if (failures.length > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
