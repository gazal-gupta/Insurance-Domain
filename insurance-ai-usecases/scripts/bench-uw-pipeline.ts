/**
 * Measures the UC4 pipeline's orchestration time and checks that reordering
 * its model calls changed nothing but the clock.
 *
 *   npx tsx scripts/bench-uw-pipeline.ts
 *   npx tsx scripts/bench-uw-pipeline.ts --baseline 367584a   # compare against a commit
 *   npx tsx scripts/bench-uw-pipeline.ts --delay 500
 *
 * No model quota and no database are used. The Groq client takes a base URL, so
 * it is pointed at a local server that answers every call after a fixed delay
 * with schema-valid JSON. That isolates the one thing under test — how the
 * pipeline schedules its calls — from model speed, which varies run to run and
 * would bury the result.
 *
 * Deliberately does NOT load .env.local: with no database configured the agent
 * runner skips audit writes, so a benchmark run leaves no rows behind.
 */

import http from "http";
import { execFileSync } from "child_process";
import { writeFileSync, unlinkSync, existsSync } from "fs";
import path from "path";

const args = process.argv.slice(2);
const argOf = (flag: string) => {
  const i = args.indexOf(flag);
  return i === -1 ? null : args[i + 1] ?? null;
};
const DELAY_MS = Number(argOf("--delay") ?? 300);
const BASELINE_REF = argOf("--baseline");

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

// ---------------------------------------------------------------------------
// Fake model server
// ---------------------------------------------------------------------------

type Json = Record<string, unknown>;

/** Builds the smallest instance that satisfies a JSON schema. Deterministic. */
function instanceOf(schema: Json | undefined): unknown {
  if (!schema) return null;
  if ("const" in schema) return schema.const;
  if (Array.isArray(schema.enum)) return schema.enum[0];
  if (Array.isArray(schema.anyOf)) {
    // Prefer the non-null branch so nullable fields carry a real value.
    const branches = schema.anyOf as Json[];
    return instanceOf(branches.find((b) => b.type !== "null") ?? branches[0]);
  }
  const type = Array.isArray(schema.type) ? (schema.type as string[]).find((t) => t !== "null") : schema.type;
  switch (type) {
    case "object": {
      const out: Json = {};
      const props = (schema.properties ?? {}) as Record<string, Json>;
      for (const [key, sub] of Object.entries(props)) out[key] = instanceOf(sub);
      return out;
    }
    case "array":
      return [];
    case "string":
      return "sample";
    case "integer":
    case "number": {
      const min = typeof schema.minimum === "number" ? schema.minimum : 0;
      const max = typeof schema.maximum === "number" ? schema.maximum : 100;
      // 70 lands a composite in the Refer band, so routing and the memo both
      // have something to say — an Accept would exercise less of the pipeline.
      return Math.min(max, Math.max(min, 70));
    }
    case "boolean":
      return false;
    default:
      return null;
  }
}

/** Names the agent from the shape it was asked for, not from prompt wording. */
function agentOf(schema: Json): string {
  const keys = Object.keys((schema.properties ?? {}) as Json);
  if (keys.includes("dimension_scores")) return "agent3";
  if (keys.includes("subjectivities")) return "agent9";
  if (keys.includes("key_points")) return "agent7";
  if (keys.includes("key_facts")) return "agent1";
  if (keys.includes("subject") && keys.includes("body")) return "agent5";
  return `unknown(${keys.slice(0, 3).join(",")})`;
}

interface CallRecord {
  agent: string;
  start: number;
  end: number;
}

function startFakeServer(): Promise<{
  url: string;
  calls: CallRecord[];
  failAgents: Set<string>;
  reset: () => void;
  close: () => Promise<void>;
}> {
  const calls: CallRecord[] = [];
  const failAgents = new Set<string>();

  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const parsed = JSON.parse(body) as Json;
      const schema = ((parsed.response_format as Json)?.json_schema as Json)?.schema as Json;
      const agent = schema ? agentOf(schema) : "chat";
      const start = Date.now();

      if (failAgents.has(agent)) {
        // A 500 is not transient, so the runner gives up after two attempts
        // rather than walking the model chain. No delay: failures are not
        // what is being timed.
        calls.push({ agent, start, end: start });
        res.writeHead(500, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: { message: "injected failure" } }));
        return;
      }

      setTimeout(() => {
        calls.push({ agent, start, end: Date.now() });
        res.writeHead(200, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            choices: [{ message: { content: JSON.stringify(instanceOf(schema)) } }],
            usage: { total_tokens: 100 },
          })
        );
      }, DELAY_MS);
    });
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address() as { port: number };
      resolve({
        url: `http://127.0.0.1:${port}`,
        calls,
        failAgents,
        reset: () => {
          calls.length = 0;
          failAgents.clear();
        },
        close: () => new Promise((r) => server.close(() => r())),
      });
    });
  });
}

function overlapped(calls: CallRecord[], a: string, b: string): boolean {
  const x = calls.find((c) => c.agent === a);
  const y = calls.find((c) => c.agent === b);
  return !!x && !!y && x.start < y.end && y.start < x.end;
}

/** Everything a reorder must not change — timings and ids excluded. */
function comparable(result: Record<string, unknown>): string {
  const { runId, processingTimeMs, agentMetrics, ...rest } = result;
  void runId;
  void processingTimeMs;
  void agentMetrics;
  return JSON.stringify(rest);
}

// ---------------------------------------------------------------------------

const SUBMISSION = "Northgate Retail Park Ltd seeks commercial property cover for a single warehouse.";
const BASELINE_FILE = path.join("lib", "underwriting-workbench", "agents", "_pipeline_baseline.ts");

async function main() {
  const unhandled: unknown[] = [];
  process.on("unhandledRejection", (reason) => unhandled.push(reason));

  const fake = await startFakeServer();

  // Set before any import: llm.ts reads its configuration at module load.
  process.env.UC4_LLM_PROVIDER = "groq";
  process.env.GROQ_BASE_URL = fake.url;
  process.env.GROQ_API_KEY = "benchmark-not-a-real-key";
  process.env.GROQ_MODEL_CHAIN = "fake-model";

  const { runSubmissionPipeline } = await import("../lib/underwriting-workbench/agents/pipeline");
  const { getLine } = await import("../lib/underwriting-workbench/lines/registry");
  const line = getLine("property");

  console.log(`Simulated model latency: ${DELAY_MS}ms per call. No quota, no database.\n`);

  // One untimed run first. The first call pays for module loading, reading the
  // guidelines file and opening the connection — a few hundred milliseconds of
  // one-off cost that would otherwise be charged to whichever version happens
  // to be measured first, and make the comparison depend on run order.
  await runSubmissionPipeline(line, SUBMISSION, null);

  // --- current pipeline ---------------------------------------------------
  console.log("=== Current pipeline ===");
  fake.reset();
  const t0 = Date.now();
  const current = await runSubmissionPipeline(line, SUBMISSION, null);
  const currentMs = Date.now() - t0;
  const order = fake.calls.map((c) => c.agent);
  const serialMs = fake.calls.length * DELAY_MS;

  console.log(`  model calls: ${fake.calls.length} (${[...order].sort().join(", ")})`);
  console.log(`  wall time:   ${currentMs}ms   (the same calls in series: ~${serialMs}ms)`);

  check("all five model agents ran exactly once", [...order].sort().join() === "agent1,agent3,agent5,agent7,agent9", order.join(","));
  check("Agent 5 overlaps Agent 3 instead of queueing behind it", overlapped(fake.calls, "agent5", "agent3"));
  check("Agents 7 and 9 run concurrently", overlapped(fake.calls, "agent7", "agent9"));
  check(
    "critical path is three calls deep, not five",
    currentMs < DELAY_MS * 3.7,
    `${currentMs}ms against a ${DELAY_MS * 3}ms floor`
  );
  check("token total survives concurrent accumulation", current.totalTokens === 500, `${current.totalTokens}`);
  check("memo and briefing both produced", current.memo != null && current.routing.briefing != null);

  // --- baseline comparison ------------------------------------------------
  if (BASELINE_REF) {
    console.log(`\n=== Baseline: ${BASELINE_REF} ===`);
    try {
      const source = execFileSync(
        "git",
        ["show", `${BASELINE_REF}:lib/underwriting-workbench/agents/pipeline.ts`],
        { encoding: "utf8" }
      );
      writeFileSync(BASELINE_FILE, source);
      // The path is held in a variable on purpose. The file exists only while
      // this benchmark runs, so a literal import would fail type-checking —
      // and CI type-checks every script — for a module that is never committed.
      const baselinePath = "../lib/underwriting-workbench/agents/_pipeline_baseline";
      const baselineModule = (await import(baselinePath)) as {
        runSubmissionPipeline: typeof runSubmissionPipeline;
      };

      fake.reset();
      const b0 = Date.now();
      const baseline = await baselineModule.runSubmissionPipeline(line, SUBMISSION, null);
      const baselineMs = Date.now() - b0;

      console.log(`  wall time:   ${baselineMs}ms`);
      console.log(`  speed-up:    ${(baselineMs / currentMs).toFixed(2)}x  (${baselineMs - currentMs}ms saved per submission at this latency)`);

      check(
        "identical result — every field except timings and the run id",
        comparable(baseline as unknown as Record<string, unknown>) ===
          comparable(current as unknown as Record<string, unknown>)
      );
      check("the reorder is faster than the baseline", currentMs < baselineMs, `${currentMs}ms vs ${baselineMs}ms`);
    } finally {
      if (existsSync(BASELINE_FILE)) unlinkSync(BASELINE_FILE);
    }
  }

  // --- failure semantics --------------------------------------------------
  console.log("\n=== Failure behaviour is unchanged ===");

  fake.reset();
  fake.failAgents.add("agent5");
  let threw = false;
  try {
    await runSubmissionPipeline(line, SUBMISSION, null);
  } catch {
    threw = true;
  }
  check("an Agent 5 failure still fails the run", threw);
  check(
    "…and stops it before routing or the memo are attempted",
    !fake.calls.some((c) => c.agent === "agent7" || c.agent === "agent9"),
    fake.calls.map((c) => c.agent).join(",")
  );

  fake.reset();
  fake.failAgents.add("agent7");
  const noBriefing = await runSubmissionPipeline(line, SUBMISSION, null);
  check(
    "an Agent 7 failure is still soft, and does not take the memo with it",
    noBriefing.routing.briefing === null && noBriefing.memo != null && noBriefing.routing.target != null
  );

  fake.reset();
  fake.failAgents.add("agent9");
  const noMemo = await runSubmissionPipeline(line, SUBMISSION, null);
  check(
    "an Agent 9 failure is still soft, and does not take the briefing with it",
    noMemo.memo === null && noMemo.memoText === null && noMemo.routing.briefing != null
  );

  // Agent 5 is in flight while Agent 3 runs. If both fail, the pipeline throws
  // on Agent 3 and nothing ever awaits Agent 5 — which must not surface as an
  // unhandled rejection, since in production that can take the process down.
  fake.reset();
  fake.failAgents.add("agent3");
  fake.failAgents.add("agent5");
  let threwOnScoring = false;
  try {
    await runSubmissionPipeline(line, SUBMISSION, null);
  } catch {
    threwOnScoring = true;
  }
  await new Promise((r) => setTimeout(r, 200));
  check("an Agent 3 failure still fails the run", threwOnScoring);
  check("…with no unhandled rejection from the in-flight Agent 5", unhandled.length === 0, `${unhandled.length} unhandled`);

  await fake.close();
  console.log(`\n${failures === 0 ? "All checks passed." : `${failures} check(s) FAILED.`}`);
  process.exit(failures > 0 ? 1 : 0);
}

main().catch((err) => {
  if (existsSync(BASELINE_FILE)) unlinkSync(BASELINE_FILE);
  console.error(err);
  process.exit(1);
});
