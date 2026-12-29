/**
 * Does the schema the code queries match the schema the migrations create?
 *
 *   DATABASE_URL=postgres://... npm run verify:db-schema
 *
 * Every read in this workbench goes through supabase-js, which names its
 * columns in a string: `.from("uw_stq_runs").select("id, triage_band, ...")`.
 * A string is not type-checked against anything. Rename a column in a
 * migration, or add a `select` for a column no migration creates, and nothing
 * fails until a request returns an error at runtime — and because every read
 * here is guarded to degrade rather than crash, what the user sees is an empty
 * panel, not a stack trace. That is the same silent-degradation failure the
 * migration work was about, one layer up.
 *
 * So: pull every table and column the code asks for out of the source, and ask
 * a real, migrated database whether they exist. No driver needed — `psql` is
 * enough, and adding a dependency to run one query would be its own gap.
 *
 * Skipped without a DATABASE_URL, because it needs a migrated database and CI
 * does not have one. Run it against a throwaway local Postgres:
 *
 *   initdb -D /tmp/pg && pg_ctl -D /tmp/pg -o "-p 5433" start
 *   createdb -p 5433 workbench && psql -p 5433 -d workbench -f supabase/bundle.sql
 *   DATABASE_URL="postgres://localhost:5433/workbench" npm run verify:db-schema
 */

import "./_load-env";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

let failures = 0;

function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

/** Every .ts/.tsx under the directories that talk to the database. */
function sourceFiles(): string[] {
  const roots = ["app", "lib", "scripts"];
  const out: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      // This file quotes `.from("table").select(...)` in its own header to
      // explain what it looks for; reading itself would report that example
      // as a missing table.
      else if (/\.tsx?$/.test(entry.name) && !full.endsWith("verify-db-schema.ts")) out.push(full);
    }
  };
  for (const r of roots) if (fs.existsSync(r)) walk(r);
  return out;
}

interface Ask {
  table: string;
  column: string;
  file: string;
}

/**
 * Columns named in a `.select(...)` after a `.from("table")`.
 *
 * Deliberately conservative. It reads only string literals, skips `*`, skips
 * embedded joins (`uw_stq_runs!inner(...)`, whose columns belong to the other
 * table) and skips aliases. A pattern that guessed would produce failures
 * nobody could act on, and a check nobody can act on gets switched off.
 */
function collectAsks(): Ask[] {
  const asks: Ask[] = [];
  const fromSelect = /\.from\(\s*["'`]([a-z0-9_]+)["'`]\s*\)([\s\S]{0,1200}?)\.select\(\s*([`"'])([\s\S]*?)\3/g;

  for (const file of sourceFiles()) {
    const src = fs.readFileSync(file, "utf8");
    for (const m of Array.from(src.matchAll(fromSelect))) {
      const [, table, between, , columns] = m;
      // A second .from() in between means these are not the same query.
      if (/\.from\(/.test(between)) continue;
      if (columns.includes("*")) continue;

      // Drop embedded resources entirely, brackets and all. The whitespace
      // before the bracket is not optional in practice — PostgREST embeds are
      // commonly written `dab_binder_terms ( id, kind )`, and a pattern that
      // required the bracket to be flush reported every one of their columns
      // as missing from the parent table.
      const flat = columns.replace(/[a-z0-9_]+!?[a-z]*\s*\([^)]*\)/gi, "");
      for (const raw of flat.split(",")) {
        const col = raw.trim().replace(/\s*\n\s*/g, "");
        if (!col || !/^[a-z0-9_]+$/.test(col)) continue;
        asks.push({ table, column: col, file });
      }
    }
  }
  return asks;
}

/** Tables named in a `.from(...)`, including ones only ever inserted into. */
function collectTables(): Map<string, string> {
  const tables = new Map<string, string>();
  for (const file of sourceFiles()) {
    const src = fs.readFileSync(file, "utf8");
    for (const m of Array.from(src.matchAll(/\.from\(\s*["'`]([a-z0-9_]+)["'`]\s*\)/g))) {
      if (!tables.has(m[1])) tables.set(m[1], file);
    }
  }
  return tables;
}

function query(url: string, sql: string): string[] {
  return execFileSync("psql", [url, "-tAq", "-c", sql], { encoding: "utf8" })
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

function main(): void {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.log("SKIP  no DATABASE_URL set — this check needs a migrated database.");
    console.log("      See the header of this file for a throwaway local Postgres in four lines.");
    process.exit(0);
  }

  let live: string[];
  try {
    live = query(url, "select table_name || '.' || column_name from information_schema.columns where table_schema='public';");
  } catch (err) {
    check("the database is reachable", false, String(err).split("\n")[0]);
    process.exit(1);
  }
  const known = new Set(live);
  const liveTables = new Set(live.map((c) => c.split(".")[0]));

  console.log(`=== Against a migrated database: ${liveTables.size} tables, ${live.length} columns ===`);
  check("the database has been migrated", liveTables.size > 0, `${liveTables.size} tables`);

  console.log("\n=== Every table the code reads or writes exists ===");
  const tables = collectTables();
  const missingTables = Array.from(tables).filter(([t]) => !liveTables.has(t));
  check(`${tables.size} table(s) referenced in code`, true);
  for (const [t, file] of missingTables) {
    check(`${t} exists`, false, `referenced in ${file}, created by no migration`);
  }
  if (missingTables.length === 0) check("all of them exist in the migrated schema", true);

  console.log("\n=== Every column the code selects exists ===");
  const asks = collectAsks();
  const missing = asks.filter((a) => liveTables.has(a.table) && !known.has(`${a.table}.${a.column}`));
  const distinct = new Map<string, Ask>();
  for (const a of missing) distinct.set(`${a.table}.${a.column}`, a);

  check(`${asks.length} column reference(s) found in ${new Set(asks.map((a) => a.file)).size} file(s)`, asks.length > 0);
  for (const a of Array.from(distinct.values())) {
    // This is the failure the check exists for: the query returns an error,
    // the guard swallows it, and the user sees an empty panel.
    check(`${a.table}.${a.column}`, false, `selected in ${a.file}, created by no migration`);
  }
  if (distinct.size === 0) check("every selected column is created by a migration", true);

  console.log(`\n${failures === 0 ? "The code and the migrations agree." : `${failures} mismatch(es) — the app would degrade silently on these.`}`);
  process.exit(failures === 0 ? 0 : 1);
}

main();
