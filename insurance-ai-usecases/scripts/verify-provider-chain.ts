/**
 * The model chain: local first, hosted as backup.
 *
 *   npm run verify:provider-chain
 *
 * A fallback chain is a small feature with one large failure mode. The audit
 * trail's job is to record which model saw the submission; if the chain fails
 * over silently while the trail still names the provider that did not answer,
 * the trail is not merely incomplete — it asserts something untrue, which is
 * worse than asserting nothing. So the result carries the provider that served
 * and the runner records that, and these checks hold both ends of it.
 *
 * The other trap is falling back for a reason the backup cannot fix. A schema
 * violation or a bad prompt fails identically on the hosted model, and retrying
 * it there spends real money to reach the same error more slowly.
 */

import "./_load-env";

let failures = 0;

function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

/** Resolves the chain under a specific environment, then restores it. */
async function withEnv<T>(env: Record<string, string | undefined>, fn: () => Promise<T> | T): Promise<T> {
  const saved: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(env)) {
    saved[k] = process.env[k];
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  try {
    return await fn();
  } finally {
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
}

async function main(): Promise<void> {
  const { resolveProviderChain, describeProviderChain, providerChainLabel, isTransientLlmError, ProviderUnreachableError } =
    await import("../lib/underwriting-workbench/llm");

  console.log("=== Local first, hosted as backup ===");
  await withEnv({ UC4_LLM_PROVIDER: undefined, GEMINI_API_KEY: "k", GROQ_API_KEY: undefined }, () => {
    const chain = resolveProviderChain();
    // The local model costs nothing and keeps the submission on the machine.
    check("unset with a key gives ollama then gemini", chain.join(",") === "ollama,gemini", chain.join(","));
  });
  await withEnv({ UC4_LLM_PROVIDER: "auto", GEMINI_API_KEY: "k", GROQ_API_KEY: undefined }, () => {
    check("auto is the same chain", resolveProviderChain().join(",") === "ollama,gemini");
  });
  await withEnv({ UC4_LLM_PROVIDER: undefined, GEMINI_API_KEY: undefined, GROQ_API_KEY: undefined }, () => {
    // A chain entry that cannot possibly run is not a fallback, it is a slower
    // failure and a misleading error message.
    check("no key means gemini is not in the chain", resolveProviderChain().join(",") === "ollama");
  });

  console.log("\n=== Groq, where a key is present ===");
  await withEnv({ UC4_LLM_PROVIDER: undefined, GROQ_API_KEY: "k", GEMINI_API_KEY: undefined }, () => {
    check("a groq key puts groq in the automatic chain",
      resolveProviderChain().join(",") === "ollama,groq", resolveProviderChain().join(","));
  });
  await withEnv({ UC4_LLM_PROVIDER: undefined, GROQ_API_KEY: "k", GEMINI_API_KEY: "k" }, () => {
    // Groq ahead of Gemini on availability, not preference: its free tier is
    // metered generously enough to finish a book of submissions, and Gemini's
    // is not.
    check("with both keys, groq is tried before gemini",
      resolveProviderChain().join(",") === "ollama,groq,gemini", resolveProviderChain().join(","));
  });
  await withEnv({ UC4_LLM_PROVIDER: undefined, GROQ_API_KEY: undefined, GEMINI_API_KEY: undefined }, () => {
    check("no groq key means groq is not in the chain",
      resolveProviderChain().join(",") === "ollama");
  });
  await withEnv({ UC4_LLM_PROVIDER: "groq", GROQ_API_KEY: "k", GEMINI_API_KEY: "k" }, () => {
    // The same rule every explicit choice gets: somebody comparing Groq's
    // output must not have Gemini answer instead.
    check("groq alone stays groq alone", resolveProviderChain().join(",") === "groq");
  });
  await withEnv({ UC4_LLM_PROVIDER: "groq,gemini", GROQ_API_KEY: "k", GEMINI_API_KEY: undefined }, () => {
    check("a keyless gemini is dropped from an explicit chain",
      resolveProviderChain().join(",") === "groq");
  });

  console.log("\n=== An explicit choice is honoured, with no silent substitution ===");
  await withEnv({ UC4_LLM_PROVIDER: "gemini", GEMINI_API_KEY: "k" }, () => {
    check("gemini alone stays gemini alone", resolveProviderChain().join(",") === "gemini");
  });
  await withEnv({ UC4_LLM_PROVIDER: "ollama", GEMINI_API_KEY: "k" }, () => {
    // Somebody testing a local model against a submission must not have a
    // hosted one quietly answer instead and be compared as if it were local.
    check("ollama alone does not gain a backup from a key being present",
      resolveProviderChain().join(",") === "ollama");
  });
  await withEnv({ UC4_LLM_PROVIDER: "gemini", GEMINI_API_KEY: undefined }, () => {
    // Left in deliberately, so the error names the missing key instead of the
    // run quietly doing something else.
    check("explicit gemini with no key still resolves to gemini, so the error is about the key",
      resolveProviderChain().join(",") === "gemini");
  });

  console.log("\n=== An explicit chain is respected in order ===");
  await withEnv({ UC4_LLM_PROVIDER: "gemini,ollama", GEMINI_API_KEY: "k" }, () => {
    check("gemini,ollama is tried in that order", resolveProviderChain().join(",") === "gemini,ollama");
  });
  await withEnv({ UC4_LLM_PROVIDER: "gemini,ollama", GEMINI_API_KEY: undefined }, () => {
    check("an unusable entry is dropped from a multi-entry chain",
      resolveProviderChain().join(",") === "ollama");
  });
  await withEnv({ UC4_LLM_PROVIDER: "nonsense", GEMINI_API_KEY: undefined }, () => {
    check("an unrecognised value falls back to the local model rather than failing",
      resolveProviderChain().join(",") === "ollama");
  });

  console.log("\n=== A name that is not a provider is reported, not absorbed ===");
  {
    const { unrecognisedProviders } = await import("../lib/underwriting-workbench/llm");
    // The misspelling that actually happens. It resolves to the local model
    // and, before this, said nothing — so the run was merely slow and the
    // setting looked honoured.
    await withEnv({ UC4_LLM_PROVIDER: "grok", GROQ_API_KEY: "k", GEMINI_API_KEY: undefined }, () => {
      const chain = resolveProviderChain();
      check("an unrecognised name still resolves to something runnable", chain.join(",") === "ollama", chain.join(","));
      check("and it is named rather than silently absorbed",
        unrecognisedProviders().includes("grok"), unrecognisedProviders().join(","));
    });
    await withEnv({ UC4_LLM_PROVIDER: "ollama,nope", GROQ_API_KEY: undefined, GEMINI_API_KEY: undefined }, () => {
      // One bad entry in an otherwise valid chain is the quieter version of
      // the same mistake: the chain runs, one provider short of what was asked.
      resolveProviderChain();
      check("an unrecognised entry inside a valid chain is named too",
        unrecognisedProviders().includes("nope"), unrecognisedProviders().join(","));
    });
    await withEnv({ UC4_LLM_PROVIDER: "groq", GROQ_API_KEY: "k", GEMINI_API_KEY: undefined }, () => {
      // The report is of the setting as it stands, so a corrected typo stops
      // being reported rather than lingering.
      resolveProviderChain();
      check("a corrected setting reports nothing unrecognised",
        unrecognisedProviders().length === 0, unrecognisedProviders().join(","));
    });
  }

  console.log("\n=== The chain is described, not left to be inferred ===");
  await withEnv({ UC4_LLM_PROVIDER: undefined, GEMINI_API_KEY: "k", GROQ_API_KEY: undefined }, () => {
    const desc = describeProviderChain();
    check("the description names both providers", /Ollama/.test(desc) && /Gemini/.test(desc), desc);
    check("it names the local model and host", /llama|:\d{4,5}/.test(desc), desc);
    check("the short label is the chain, not the raw setting",
      providerChainLabel() === "ollama→gemini", providerChainLabel());
  });

  console.log("\n=== Fall back only for something the backup could fix ===");
  // An unreachable host is the whole point of having a backup.
  check("an unreachable provider is not treated as transient",
    isTransientLlmError(new ProviderUnreachableError("nothing there")) === false);
  check("an overloaded provider is transient", isTransientLlmError(new Error("503 UNAVAILABLE")) === true);
  check("a quota exhaustion is transient", isTransientLlmError(new Error("429 RESOURCE_EXHAUSTED")) === true);
  // These fail identically on the backup; retrying there spends money to reach
  // the same error more slowly.
  check("a schema violation is not transient",
    isTransientLlmError(new Error("Output did not match the schema: expected string")) === false);
  check("an auth failure is not transient", isTransientLlmError(new Error("401 API key not valid")) === false);

  console.log("\n=== A rate limit says when to come back, and we listen ===");
  {
    const { retryAfterMs, MAX_RETRY_WAIT_MS } = await import("../lib/underwriting-workbench/llm");

    // The message Groq actually sent, verbatim. A free tier metered at 8,000
    // tokens per minute against a submission needing 20,000 rejects every
    // attempt inside the same window, so a fixed short pause degrades a run
    // over a model that was never unable to answer.
    const groq =
      'Groq 429 (rate limited): {"error":{"message":"Rate limit reached for model `openai/gpt-oss-120b` ... on tokens per minute (TPM): Limit 8000, Used 6854, Requested 6950. Please try again in 43.53s.","code":"rate_limit_exceeded"}}';
    check("Groq's stated delay is read", retryAfterMs(new Error(groq)) === 43530, String(retryAfterMs(new Error(groq))));
    check("a sub-second delay is read", retryAfterMs(new Error("try again in 450ms")) === 450);
    check("a delay over a minute is read", retryAfterMs(new Error("try again in 1m12s")) === 72000);
    check("Gemini's retryDelay is read", retryAfterMs(new Error('{"retryDelay":"37s"}')) === 37000);
    check("a retry-after header is read", retryAfterMs(new Error("retry-after: 12")) === 12000);

    // Null, not a guess: a caller that invents a delay for a message saying
    // nothing is choosing a number with no basis.
    check("a failure that states no delay returns null",
      retryAfterMs(new Error("500 internal error")) === null);
    check("an unreachable provider states no delay", retryAfterMs(new Error("fetch failed")) === null);

    // The cap matters as much as the wait: one exhausted provider must not
    // stall a run indefinitely. Past it, degrading and saying so is honest.
    check("the wait is capped so a run still finishes", MAX_RETRY_WAIT_MS <= 120_000 && MAX_RETRY_WAIT_MS >= 30_000,
      `${MAX_RETRY_WAIT_MS}ms`);

    const { readFileSync } = await import("node:fs");
    const runner = readFileSync("lib/underwriting-workbench/agents/run.ts", "utf8");
    check("the agent runner waits the stated delay rather than a fixed pause",
      /retryAfterMs\(err\)/.test(runner) && !/setTimeout\(r, 1500\)/.test(runner));
    check("and caps it", /MAX_RETRY_WAIT_MS/.test(runner));
  }

  // ---------------------------------------------------------------------
  // The same thing again, against a provider that actually refuses.
  //
  // The checks above read the source and the message parser. Neither proves
  // the run *waits*, which is the whole behaviour: a live free tier refused
  // thirteen seeded runs in a row and every one degraded over a model that was
  // never unable to answer. This stands up a provider that answers 429 with a
  // stated delay and then serves, and insists the call comes back.
  console.log("\n=== A refused call is retried after the delay, end to end ===");
  {
    const http = await import("node:http");
    const { z } = await import("zod");
    const { runAgent } = await import("../lib/underwriting-workbench/agents/run");

    const DELAY_S = 2;
    let calls = 0;
    const server = http.createServer((req, res) => {
      let body = "";
      req.on("data", (c) => (body += c));
      req.on("end", () => {
        calls += 1;
        if (calls === 1) {
          // Groq's own wording, so the parser is exercised rather than a
          // convenient paraphrase of it.
          res.writeHead(429, { "content-type": "application/json" });
          res.end(JSON.stringify({
            error: {
              message: `Rate limit reached for model \`openai/gpt-oss-120b\` on tokens per minute (TPM): Limit 8000, Used 6854, Requested 6950. Please try again in ${DELAY_S}s.`,
              code: "rate_limit_exceeded",
            },
          }));
          return;
        }
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({
          choices: [{ message: { content: JSON.stringify({ verdict: "ok" }) } }],
          usage: { total_tokens: 12 },
        }));
      });
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()));
    const port = (server.address() as { port: number }).port;

    await withEnv(
      {
        UC4_LLM_PROVIDER: "groq",
        GROQ_API_KEY: "test",
        GROQ_BASE_URL: `http://127.0.0.1:${port}/`,
        NEXT_PUBLIC_SUPABASE_URL: undefined,
        SUPABASE_SERVICE_ROLE_KEY: undefined,
      },
      async () => {
        const started = Date.now();
        try {
          const r = await runAgent({
            agentName: "verify_retry",
            systemPrompt: "Return a verdict.",
            input: "anything",
            schema: z.object({ verdict: z.string() }),
            submissionId: null,
          });
          const waited = (Date.now() - started) / 1000;
          check("a refused call is retried rather than abandoned", r.attempts === 2, `${r.attempts} attempt(s)`);
          check("the run completes", JSON.stringify(r.output) === '{"verdict":"ok"}', JSON.stringify(r.output));
          // The point of the whole change: a fixed 1.5s pause would have come
          // back inside the window and been refused again.
          check("it waited at least the delay the provider stated",
            waited >= DELAY_S, `${waited.toFixed(1)}s against ${DELAY_S}s`);
          check("and did not wait wildly longer than asked", waited < DELAY_S + 5, `${waited.toFixed(1)}s`);
        } catch (err) {
          check("a refused call is retried rather than abandoned", false,
            err instanceof Error ? err.message.slice(0, 120) : String(err));
        }
      }
    );

    await new Promise<void>((r) => server.close(() => r()));
  }

  // ---------------------------------------------------------------------
  // A daily quota is not a busy minute.
  //
  // Groq answers a per-day exhaustion with "try again in 6m21s". Retrying
  // inside a 75s cap reaches the same refusal six times over: one measured run
  // spent 377 seconds on a single step before degrading anyway. Stopping at
  // once reaches the same outcome six minutes sooner.
  console.log("\n=== A delay longer than the cap is not waited out ===");
  {
    const http = await import("node:http");
    const { z } = await import("zod");
    const { runAgent } = await import("../lib/underwriting-workbench/agents/run");

    let calls = 0;
    const server = http.createServer((req, res) => {
      req.on("data", () => {});
      req.on("end", () => {
        calls += 1;
        res.writeHead(429, { "content-type": "application/json" });
        res.end(JSON.stringify({
          error: {
            message: "Rate limit reached ... on tokens per day (TPD): Limit 200000, Used 199129, Requested 937. Please try again in 6m21.024s.",
            code: "rate_limit_exceeded",
          },
        }));
      });
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()));
    const port = (server.address() as { port: number }).port;

    await withEnv(
      {
        UC4_LLM_PROVIDER: "groq",
        GROQ_API_KEY: "test",
        GROQ_BASE_URL: `http://127.0.0.1:${port}/`,
        NEXT_PUBLIC_SUPABASE_URL: undefined,
        SUPABASE_SERVICE_ROLE_KEY: undefined,
      },
      async () => {
        const started = Date.now();
        try {
          await runAgent({
            agentName: "verify_daily_quota",
            systemPrompt: "Return a verdict.",
            input: "anything",
            schema: z.object({ verdict: z.string() }),
            submissionId: null,
          });
          check("a daily quota gives up rather than waiting", false, "it returned a result");
        } catch {
          const waited = (Date.now() - started) / 1000;
          check("a daily quota gives up promptly", waited < 5, `${waited.toFixed(1)}s`);
          // The point: it must not have ground through the attempt budget.
          check("it does not spend the whole retry budget", calls <= 2, `${calls} call(s)`);
        }
      }
    );

    await new Promise<void>((r) => server.close(() => r()));
  }

  console.log("\n=== The audit trail records who served, not who was configured ===");
  const fs = await import("node:fs");
  const runner = fs.readFileSync("lib/underwriting-workbench/agents/run.ts", "utf8");
  // A chain that fails over while the trail names the first provider does not
  // merely lose information — it asserts something untrue about which model
  // saw the submission.
  check("the runner records the serving provider", /provider:\s*servedBy/.test(runner));
  check("it records the serving model", /model:\s*servedModel/.test(runner));
  check("it no longer writes the configured constant into the provider column",
    !/provider:\s*LLM_PROVIDER\b/.test(runner));
  const llm = fs.readFileSync("lib/underwriting-workbench/llm.ts", "utf8");
  check("the call result carries the provider that answered", /provider:\s*ProviderId/.test(llm));
  check("the ollama path names itself", /provider:\s*"ollama"/.test(llm));
  check("the gemini path names itself", /provider:\s*"gemini"/.test(llm));
  check("the groq path names itself", /provider:\s*"groq"/.test(llm));
  // A rate limit is the one Groq failure where advancing to the next provider
  // is exactly right, so it has to read as transient rather than as a fault.
  check("a groq rate limit is transient",
    isTransientLlmError(new Error("Groq 429 (rate limited): rate_limit_exceeded")) === true);
  check("a groq auth failure is not transient",
    isTransientLlmError(new Error("Groq 401: invalid api key")) === false);

  console.log(`\n${failures === 0 ? "The chain falls back where it helps, and the trail says who answered." : `${failures} check(s) FAILED.`}`);
  process.exit(failures === 0 ? 0 : 1);
}

void main();
