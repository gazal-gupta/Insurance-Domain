/**
 * Says what this workbench can currently do, and what each missing piece costs.
 *
 *   npm run check
 *
 * The workbench runs with nothing configured, which is deliberate — but it then
 * runs at reduced capability, and "why is the appetite panel empty" is a
 * question better answered before a demo than during one. This reports what is
 * wired, actually reaches the model provider rather than just checking that a
 * variable is set, and prints the exact command for anything missing.
 *
 * Reads .env.local the same way Next.js does, so it reports what the app will
 * actually see rather than what happens to be exported in the shell.
 */

import fs from "node:fs";
import path from "node:path";

// Next.js loads .env.local for `next dev`; a plain tsx script does not, so a
// key sitting in the file would be reported missing and send someone hunting
// for a problem that is not there.
function loadEnvLocal(): void {
  for (const file of [".env.local", ".env"]) {
    const full = path.join(process.cwd(), file);
    if (!fs.existsSync(full)) continue;
    for (const line of fs.readFileSync(full, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (!m) continue;
      const [, key, rawValue] = m;
      if (process.env[key]) continue; // a real shell variable wins
      process.env[key] = rawValue.replace(/^["']|["']$/g, "");
    }
  }
}

const GREEN = "\x1b[32m";
const AMBER = "\x1b[33m";
const RED = "\x1b[31m";
const DIM = "\x1b[2m";
const BOLD = "\x1b[1m";
const OFF = "\x1b[0m";

function line(status: "ok" | "warn" | "missing", label: string, detail: string): void {
  const mark = status === "ok" ? `${GREEN}✓${OFF}` : status === "warn" ? `${AMBER}!${OFF}` : `${RED}✗${OFF}`;
  console.log(`  ${mark} ${label.padEnd(26)} ${detail}`);
}

/**
 * What the Submission-to-Quote workbench needs the database to already have.
 *
 * Credentials present is not the same as migrations applied, and the gap
 * between them is the failure mode this whole check exists for: every write is
 * guarded, so an unmigrated database does not crash the workbench — it silently
 * drops run history, the cycle-time dashboard and the audit trail, and the
 * first anyone hears of it is an empty KPI page during a demo.
 *
 * Each probe names a column added by a *later* migration than the one that
 * created the table, because a table can exist while the migrations that
 * extended it did not run. Selecting the column is what proves the column is
 * there.
 */
const SCHEMA_PROBES: { table: string; column: string; whatItCosts: string }[] = [
  { table: "uw_stq_runs", column: "process_map", whatItCosts: "run history and the process map" },
  { table: "uw_stq_broker_requests", column: "id", whatItCosts: "the broker loop" },
  { table: "uw_stq_decisions", column: "id", whatItCosts: "underwriter decisions and override rate" },
  { table: "uw_stq_chat_messages", column: "id", whatItCosts: "the dossier chat" },
  { table: "uw_stq_baseline_observations", column: "id", whatItCosts: "observed cycle-time baselines" },
  { table: "uw_submission_intakes", column: "survey_reports", whatItCosts: "parsed surveys and financials" },
  { table: "uw_audit_log", column: "stq_run_id", whatItCosts: "joining audit rows to the run they explain" },
];

async function checkSchema(): Promise<void> {
  const { createClient } = await import("@supabase/supabase-js");
  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.SUPABASE_SERVICE_ROLE_KEY as string,
    { auth: { persistSession: false } },
  );

  const missing: { table: string; whatItCosts: string }[] = [];
  let unreachable: string | null = null;

  for (const probe of SCHEMA_PROBES) {
    // limit(0) asks Postgres to resolve the table and column without reading
    // rows, so this stays cheap and touches no data.
    const { error } = await client.from(probe.table).select(probe.column).limit(0);
    if (!error) continue;
    // 42P01 undefined_table, 42703 undefined_column — those are "not migrated".
    // Anything else is the connection, and reporting it as a missing migration
    // would send someone editing SQL to fix a network problem.
    if (error.code === "42P01" || error.code === "42703" || /does not exist/i.test(error.message)) {
      missing.push(probe);
    } else {
      unreachable = error.message;
      break;
    }
  }

  if (unreachable) {
    line("warn", "Schema", `could not be read: ${unreachable}`);
    return;
  }
  if (missing.length === 0) {
    line("ok", "Schema", `all ${SCHEMA_PROBES.length} Submission-to-Quote tables present`);
    return;
  }
  line("missing", "Schema", `${missing.length} of ${SCHEMA_PROBES.length} tables or columns not migrated`);
  for (const m of missing) {
    console.log(`${DIM}      ${m.table} — without it you lose ${m.whatItCosts}${OFF}`);
  }
  console.log(`${DIM}      fix:  npm run db:bundle, then paste supabase/bundle.sql into the Supabase SQL editor${OFF}`);
}

function block(title: string): void {
  console.log(`\n${BOLD}${title}${OFF}`);
}

/** Ollama gained structured outputs (`format: <json schema>`) in 0.5.0. */
const OLLAMA_STRUCTURED_OUTPUT_MIN = [0, 5, 0];

function parseVersion(raw: string): number[] | null {
  const m = raw.trim().match(/^v?(\d+)\.(\d+)\.(\d+)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

function isAtLeast(actual: number[], min: number[]): boolean {
  for (let i = 0; i < min.length; i += 1) {
    if ((actual[i] ?? 0) > min[i]) return true;
    if ((actual[i] ?? 0) < min[i]) return false;
  }
  return true;
}

/**
 * Checks the one thing about Ollama that fails quietly.
 *
 * Every agent call sends `format: <json schema>` so the model's output is
 * constrained to the shape the pipeline expects — the same guarantee Gemini's
 * responseJsonSchema gives. That is a 0.5.0 feature. An older Ollama does not
 * reject the request: it **ignores the field**, returns prose, the schema check
 * fails, the agent retries twice and the run degrades to deterministic-only.
 *
 * The dossier then says a language model could not be used, which is true and
 * useless — it points at the model rather than at the version. Cheaper to say
 * so here than to work it out during a demo.
 */
async function checkOllamaVersion(host: string): Promise<void> {
  try {
    const res = await fetch(`${host}/api/version`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return;
    const { version } = (await res.json()) as { version?: string };
    if (!version) return;

    const parsed = parseVersion(version);
    if (!parsed) {
      line("warn", "Version", `${version} — could not be compared against 0.5.0`);
      return;
    }
    if (isAtLeast(parsed, OLLAMA_STRUCTURED_OUTPUT_MIN)) {
      line("ok", "Version", `${version} — supports structured output`);
      return;
    }
    line("missing", "Version", `${version} — too old for structured output (needs 0.5.0+)`);
    console.log(`${DIM}      Agent calls would silently return prose instead of the required shape,${OFF}`);
    console.log(`${DIM}      and the run would degrade to deterministic-only blaming the model.${OFF}`);
    console.log(`${DIM}      fix:  upgrade Ollama, or set UC4_LLM_PROVIDER=gemini with a key${OFF}`);
  } catch {
    // Older builds may not expose /api/version at all. Not worth failing the
    // check over — /api/tags already proved the server is up.
  }
}

async function checkOllama(host: string, wanted: string): Promise<boolean> {
  try {
    const res = await fetch(`${host}/api/tags`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) {
      line("missing", "Ollama", `responded ${res.status} at ${host}`);
      return false;
    }
    const data = (await res.json()) as { models?: { name: string }[] };
    const names = (data.models ?? []).map((m) => m.name);
    line("ok", "Ollama", `running at ${host}`);
    await checkOllamaVersion(host);

    // Ollama reports "llama3.1:8b"; a config of "llama3.1" should still match.
    const has = names.some((n) => n === wanted || n.split(":")[0] === wanted.split(":")[0]);
    if (has) {
      line("ok", "Model", `${wanted} is pulled`);
      return true;
    }
    line("missing", "Model", `${wanted} is NOT pulled`);
    console.log(`${DIM}      fix:  ollama pull ${wanted}${OFF}`);
    if (names.length > 0) {
      console.log(`${DIM}      or point OLLAMA_MODEL at one you have: ${names.join(", ")}${OFF}`);
    }
    return false;
  } catch {
    line("missing", "Ollama", `not reachable at ${host}`);
    console.log(`${DIM}      fix:  ollama serve   (then: ollama pull ${wanted})${OFF}`);
    return false;
  }
}

async function main(): Promise<void> {
  loadEnvLocal();

  console.log(`${BOLD}UC4 Submission-to-Quote — setup check${OFF}`);

  // --- Model provider ------------------------------------------------------
  block("Language model  (appetite, pricing, referral briefing, memo)");
  const ollamaHost = process.env.OLLAMA_HOST ?? "http://localhost:11434";
  const ollamaModel = process.env.OLLAMA_MODEL ?? "llama3.1:8b";

  // Resolved the same way the app resolves it, rather than re-derived here.
  // A setup check that reads the configuration differently from the code is a
  // setup check that will one day confidently report the wrong thing.
  const { resolveProviderChain, describeProviderChain, unrecognisedProviders, GROQ_MODEL } = await import(
    "../lib/underwriting-workbench/llm"
  );
  const chain = resolveProviderChain();

  line("ok", "Provider chain", describeProviderChain());
  // A name that matches no provider resolves to the local model and says
  // nothing, so the run is merely slow and the setting looks honoured. Named
  // here, because the failure it produces looks nothing like its cause.
  const unknown = unrecognisedProviders();
  if (unknown.length > 0) {
    line("warn", "Ignored", `UC4_LLM_PROVIDER names ${unknown.map((u) => `"${u}"`).join(", ")}, which is not a provider`);
    console.log(`${DIM}      the chain above is what will actually run. Valid values: ollama, groq, gemini — or a comma-separated chain${OFF}`);
  }
  if (chain.length > 1) {
    console.log(`${DIM}      the first that answers serves the call, and the audit row records which one did${OFF}`);
  }

  let modelReady = false;
  for (const provider of chain) {
    if (provider === "ollama") {
      if (await checkOllama(ollamaHost, ollamaModel)) modelReady = true;
    } else if (provider === "groq") {
      if (process.env.GROQ_API_KEY) {
        line("ok", "Groq", `API key present (${GROQ_MODEL})`);
        line("warn", "Not verified", "key not tested against the API — the first run will confirm it");
        modelReady = true;
      } else {
        line("missing", "GROQ_API_KEY", "groq is in the chain but no key is set");
        console.log(`${DIM}      fix:  a free key at https://console.groq.com, then GROQ_API_KEY=<key> in .env.local${OFF}`);
      }
    } else if (process.env.GEMINI_API_KEY) {
      line("ok", "Gemini", "API key present");
      // Deliberately not calling the API: a setup check that silently spends
      // quota is a bad neighbour, and a key that exists is the common failure.
      line("warn", "Not verified", "key not tested against the API — the first run will confirm it");
      modelReady = true;
    } else {
      line("missing", "GEMINI_API_KEY", "gemini is in the chain but no key is set");
      console.log(`${DIM}      fix:  add GEMINI_API_KEY=<key> to .env.local${OFF}`);
    }
  }

  if (!modelReady && chain.length === 1 && chain[0] === "ollama") {
    console.log(`${DIM}      or add a backup:  GROQ_API_KEY=<key>     (free, fast, and generous enough to seed a demo)${OFF}`);
    console.log(`${DIM}                        GEMINI_API_KEY=<key>   (free, but metered per minute)${OFF}`);
  }

  // --- Database ------------------------------------------------------------
  block("Database  (run history, the cycle-time dashboard, the audit trail)");
  const dbReady = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (dbReady) {
    line("ok", "Supabase", "URL and service-role key present");
    await checkSchema();
  } else {
    line("warn", "Supabase", "not configured — runs work but are not saved");
    console.log(`${DIM}      fix:  add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.local${OFF}`);
  }

  // --- Sample pack ---------------------------------------------------------
  block("Sample submission pack");
  const packDir = path.join("data", "underwriting-workbench", "submissions", "SUB-2026-0001");
  if (fs.existsSync(packDir)) {
    const files = fs.readdirSync(packDir).filter((f) => fs.statSync(path.join(packDir, f)).isFile());
    line("ok", "SUB-2026-0001", `${files.length} documents present`);
  } else {
    line("missing", "SUB-2026-0001", "not found");
    console.log(`${DIM}      fix:  npm run make:stq-pack${OFF}`);
  }

  // --- What that adds up to ------------------------------------------------
  // The brand mark, because its absence is invisible on screen by design: the
  // rail falls back to the wordmark rather than showing a broken image, so
  // nothing tells you the file is missing — or, as happened, that it is
  // present under a name the app does not ask for, or in a `public/` folder
  // that is not the one Next.js serves.
  block("Branding");
  {
    const names = [
      "itc-infotech-logo.svg",
      "itc-infotech-logo.png",
      "itc-infotech.svg",
      "itc-infotech.png",
      "logo.svg",
      "logo.png",
    ];
    const found = names.find((n) => fs.existsSync(path.join(process.cwd(), "public", n)));
    if (found) {
      line("ok", "Brand mark", `public/${found} — shown in the command rail`);
    } else {
      line("warn", "Brand mark", "none in public/ — the rail shows the wordmark instead");
      console.log(`${DIM}      Not a fault: a missing asset never shows a broken image here.${OFF}`);
      console.log(`${DIM}      fix:  put the logo in ${path.join(process.cwd(), "public")}${OFF}`);
      console.log(`${DIM}            as any of: ${names.join(", ")}${OFF}`);
      console.log(`${DIM}      Note: it must be the public/ beside package.json. A public/${OFF}`);
      console.log(`${DIM}            folder anywhere else is never served.${OFF}`);
    }
  }

  block("What you can run right now");
  console.log("  Always, with nothing configured:");
  console.log(`${DIM}    document parsing · validation · exposure · loss · triage · cycle time${OFF}`);

  if (modelReady) {
    console.log(`  ${GREEN}Plus, with the model configured:${OFF}`);
    console.log(`${DIM}    appetite position · indicative pricing · referral routing · underwriting memo${OFF}`);
  } else {
    console.log(`  ${AMBER}Not until a model is configured:${OFF}`);
    console.log(`${DIM}    appetite position · indicative pricing · referral routing · underwriting memo${OFF}`);
    console.log(`${DIM}    (the dossier will say so — it is marked "deterministic_only", not left blank)${OFF}`);
  }

  if (!dbReady) {
    console.log(`  ${AMBER}Not until a database is configured:${OFF}`);
    console.log(`${DIM}    run history · cycle-time dashboard across runs · audit trail${OFF}`);
  }

  console.log(`\n${DIM}Then: npm run dev  →  http://localhost:3000/underwriting/stq${OFF}\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
