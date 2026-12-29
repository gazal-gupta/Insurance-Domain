import "./_load-env";

/**
 * What each demo scenario actually asks of the language model.
 *
 * A free hosted tier is metered per minute and per day, and a demo that dies
 * at step nine in front of an audience is the failure this exists to prevent.
 * So the runner's cards state a cost — and a stated cost has to be measured,
 * or it is a number somebody once guessed. `scenarios.ts` carries the figures;
 * this is what keeps them true.
 *
 * It spends nothing. An OpenAI-compatible endpoint is stood up in process, the
 * pipeline is pointed at it, and it answers each request with a stub built
 * from the JSON Schema the caller already sends. Every request is therefore
 * the real one the provider would have received, and the run completes end to
 * end — which is the other half of the point:
 *
 * **A quick-demo scenario must touch every agent.** A scenario that fits the
 * budget by skipping half the pipeline demonstrates a shorter pipeline, and
 * the audience is being shown ten agents. So the check insists a quick
 * scenario finishes `full`, with nothing in `stepsNotRun` and every step in
 * the catalogue recorded.
 *
 *   npm run verify:demo-cost
 */

import http from "node:http";
import { AddressInfo } from "node:net";
import { DEMO_SCENARIOS, COST_TOLERANCE, DemoScenario } from "@/lib/underwriting-workbench/stq/scenarios";
import { loadSamplePackFiles, getSamplePack } from "@/lib/underwriting-workbench/stq/sample-pack";
import { runStqPipeline } from "@/lib/underwriting-workbench/stq/pipeline";
import { STEP_CATALOGUE } from "@/lib/underwriting-workbench/stq/process-map";

let failures = 0;

function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

/**
 * A minimal value conforming to a JSON Schema.
 *
 * Deliberately not a plausible underwriting answer: nothing here is judged on
 * content, and a stub that reads like a real memo is one somebody could mistake
 * for one. It exists only so the run continues past the call being measured.
 */
function stub(schema: unknown): unknown {
  const s = schema as Record<string, any>;
  if (!s || typeof s !== "object") return "n/a";
  if (Array.isArray(s.enum)) return s.enum[0];
  if (Array.isArray(s.anyOf)) return stub(s.anyOf[0]);
  switch (s.type) {
    case "object": {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(s.properties ?? {})) out[k] = stub(v);
      return out;
    }
    case "array":
      return [stub(s.items)];
    case "number":
    case "integer":
      return 50;
    case "boolean":
      return false;
    case "null":
      return null;
    default:
      return "measurement stub";
  }
}

interface Measured {
  modelCalls: number;
  promptTokens: number;
  largestCall: number;
  completeness: string;
  stepsNotRun: string[];
  stepsRecorded: number;
}

async function main(): Promise<void> {
  const calls: number[] = [];

  const server = http.createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      let body: any;
      try {
        body = JSON.parse(raw);
      } catch {
        res.writeHead(400).end("{}");
        return;
      }
      // Four characters to the token. Every provider tokenises differently and
      // none of them publish the rule, so the figure on a card is approximate
      // and says so; what matters is that it moves when the prompt does.
      const chars = (body.messages ?? []).reduce((t: number, m: any) => t + String(m.content ?? "").length, 0);
      const tokens = Math.ceil(chars / 4);
      calls.push(tokens);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          choices: [{ message: { content: JSON.stringify(stub(body.response_format?.json_schema?.schema)) } }],
          usage: { prompt_tokens: tokens, completion_tokens: 0, total_tokens: tokens },
        })
      );
    });
  });

  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const port = (server.address() as AddressInfo).port;

  // An explicit single-provider chain, so nothing here can reach a real one
  // even on a machine with every key set.
  process.env.UC4_LLM_PROVIDER = "groq";
  process.env.GROQ_API_KEY = "measurement-only";
  process.env.GROQ_BASE_URL = `http://127.0.0.1:${port}/v1/chat/completions`;

  const measured = new Map<string, Measured>();

  console.log("=== What each scenario asks of the model ===");
  for (const sc of DEMO_SCENARIOS) {
    calls.length = 0;
    const pack = getSamplePack(sc.packRef);
    const files = await loadSamplePackFiles(sc.packRef, { includeLateArrival: sc.includeLateArrival });
    const result = await runStqPipeline({ lineId: pack.lineId, files, submissionRef: sc.packRef });
    const m: Measured = {
      modelCalls: calls.length,
      promptTokens: calls.reduce((a, b) => a + b, 0),
      largestCall: calls.length ? Math.max(...calls) : 0,
      completeness: result.dossier.completeness,
      stepsNotRun: result.dossier.stepsNotRun.map((s) => s.step),
      stepsRecorded: result.dossier.processMap.steps.length,
    };
    measured.set(sc.key, m);
    console.log(
      `      ${sc.key} ${sc.title.padEnd(28)} ${sc.complexity.padEnd(6)} ${String(m.modelCalls).padStart(2)} call(s)  ${String(m.promptTokens).padStart(6)} tok  largest ${String(m.largestCall).padStart(5)}`
    );
  }
  server.close();

  console.log("\n=== The stated cost is the measured cost ===");
  for (const sc of DEMO_SCENARIOS) {
    const m = measured.get(sc.key)!;
    check(`${sc.key}: model calls`, m.modelCalls === sc.cost.modelCalls, `stated ${sc.cost.modelCalls}, measured ${m.modelCalls}`);
    const drift = Math.abs(m.promptTokens - sc.cost.approxPromptTokens) / sc.cost.approxPromptTokens;
    check(
      `${sc.key}: prompt tokens within ${Math.round(COST_TOLERANCE * 100)}%`,
      drift <= COST_TOLERANCE,
      `stated ${sc.cost.approxPromptTokens}, measured ${m.promptTokens}`
    );
  }

  console.log("\n=== A quick-demo scenario goes through every agent ===");
  const quick = DEMO_SCENARIOS.filter((s: DemoScenario) => s.quickDemo);
  check("at least two scenarios are marked for a quick demo", quick.length >= 2, `${quick.length}`);
  check(
    "nothing high-complexity is offered as a quick demo",
    quick.every((s) => s.complexity !== "High"),
    quick.filter((s) => s.complexity === "High").map((s) => s.key).join(", ") || "none"
  );
  for (const sc of quick) {
    const m = measured.get(sc.key)!;
    // The whole reason a short scenario is worth having: it is short because
    // the submission is small, never because half the pipeline was skipped.
    check(`${sc.key}: the dossier is complete`, m.completeness === "full", m.completeness);
    check(`${sc.key}: no step was skipped`, m.stepsNotRun.length === 0, m.stepsNotRun.join(", ") || "none skipped");
    check(
      `${sc.key}: every step in the catalogue was recorded`,
      m.stepsRecorded >= STEP_CATALOGUE.length,
      `${m.stepsRecorded} of ${STEP_CATALOGUE.length}`
    );
  }

  console.log("\n=== The quick set fits a free tier ===");
  const quickTokens = quick.reduce((t, s) => t + measured.get(s.key)!.promptTokens, 0);
  // Groq's free tier is the tightest one this has been run against: 8,000
  // tokens a minute and 200,000 a day. A quick demo has to be a small part of
  // the day, not most of it — an allowance spent rehearsing is not there for
  // the demo.
  const DAILY_FREE_TIER = 200_000;
  check(
    "the whole quick set is under a fifth of a free daily allowance",
    quickTokens <= DAILY_FREE_TIER / 5,
    `${quickTokens} of ${DAILY_FREE_TIER}`
  );
  // Per-minute is the limit that actually bites: one request larger than the
  // whole per-minute allowance is refused however long anybody waits, and that
  // is a 413, not something pacing fixes.
  const PER_MINUTE_FREE_TIER = 8_000;
  for (const sc of quick) {
    const m = measured.get(sc.key)!;
    check(
      `${sc.key}: no single request exceeds a per-minute free allowance`,
      m.largestCall <= PER_MINUTE_FREE_TIER,
      `largest ${m.largestCall} of ${PER_MINUTE_FREE_TIER}`
    );
  }

  console.log(failures === 0 ? "\nAll demo-cost checks passed.\n" : `\n${failures} check(s) failed.\n`);
  process.exit(failures === 0 ? 0 : 1);
}

void main();
