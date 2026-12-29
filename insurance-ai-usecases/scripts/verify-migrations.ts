/**
 * Checks that every migration can be applied twice without failing.
 *
 *   npm run verify:migrations
 *
 * This is a static check on purpose: it needs no database, so CI runs it on
 * every push. It exists because the bundle (`npm run db:bundle`) is the only
 * practical way to migrate a hosted Supabase project, and a bundle is applied
 * whole — so the first non-idempotent statement aborts the transaction and
 * leaves the person with a partially migrated database and an error about a
 * table that already exists. One `create table` without `if not exists` is
 * enough to do that.
 *
 * It also refuses an unguarded backfill. `update ... set x = 'synthetic'` is
 * correct exactly once; on a re-run it relabels real measured rows as
 * synthetic, which is the reporting failure those columns were added to
 * prevent. Backfills belong inside a `do $guard$` block keyed on something that
 * only exists after the first application.
 */

import fs from "node:fs";
import path from "node:path";

const MIGRATIONS = path.join(process.cwd(), "supabase", "migrations");

let failures = 0;

function pass(label: string): void {
  console.log(`PASS  ${label}`);
}

function fail(label: string, detail: string): void {
  console.log(`FAIL  ${label}\n      ${detail}`);
  failures += 1;
}

/** Strips line comments so a statement quoted in a rationale is not flagged. */
function stripComments(sql: string): string[] {
  return sql.split(/\r?\n/).map((l) => l.replace(/--.*$/, ""));
}

/** True when the line sits inside a `do $guard$ ... $guard$;` block. */
function guardedLines(lines: string[]): boolean[] {
  const inside: boolean[] = [];
  let open = false;
  for (const line of lines) {
    const opens = /do\s+\$guard\$/.test(line);
    if (opens) open = true;
    inside.push(open);
    if (!opens && /\$guard\$\s*;/.test(line)) open = false;
  }
  return inside;
}

const RULES: { name: string; pattern: RegExp; needs: RegExp }[] = [
  { name: "create table", pattern: /^\s*create\s+table\s/i, needs: /create\s+table\s+if\s+not\s+exists\s/i },
  { name: "create index", pattern: /^\s*create\s+index\s/i, needs: /create\s+index\s+if\s+not\s+exists\s/i },
  { name: "create unique index", pattern: /^\s*create\s+unique\s+index\s/i, needs: /create\s+unique\s+index\s+if\s+not\s+exists\s/i },
  { name: "add column", pattern: /^\s*add\s+column\s/i, needs: /add\s+column\s+if\s+not\s+exists\s/i },
];

function main(): void {
  const files = fs.readdirSync(MIGRATIONS).filter((f) => f.endsWith(".sql")).sort();

  if (files.length === 0) {
    fail("migrations present", "supabase/migrations contains no .sql files");
  } else {
    pass(`${files.length} migrations found`);
  }

  for (const file of files) {
    const raw = fs.readFileSync(path.join(MIGRATIONS, file), "utf8");
    const lines = stripComments(raw);
    const guarded = guardedLines(lines);
    const problems: string[] = [];

    lines.forEach((line, i) => {
      for (const rule of RULES) {
        if (rule.pattern.test(line) && !rule.needs.test(line)) {
          problems.push(`line ${i + 1}: ${rule.name} without "if not exists" — ${line.trim()}`);
        }
      }
      // A second application must not re-run a backfill, and must not trip over
      // a constraint that is already there.
      if (/^\s*(update|insert|delete)\s/i.test(line) && !guarded[i]) {
        problems.push(`line ${i + 1}: unguarded data statement — ${line.trim()}`);
      }
      if (/add\s+constraint\s/i.test(line) && !guarded[i]) {
        problems.push(`line ${i + 1}: add constraint outside a do $guard$ block — ${line.trim()}`);
      }
    });

    // Timestamp prefix is what orders the bundle; without it the order is
    // alphabetical on a human-chosen name, which is not dependency order.
    if (!/^\d{14}_/.test(file)) {
      problems.push("filename is not <14-digit timestamp>_<name>.sql, so bundle order is not application order");
    }

    if (problems.length > 0) fail(file, problems.join("\n      "));
    else pass(file);
  }

  // The bundle is committed so it can be pasted straight from GitHub. A stale
  // one is worse than none: it migrates a database to a schema the code no
  // longer expects, and nothing says so.
  const bundlePath = path.join(process.cwd(), "supabase", "bundle.sql");
  if (!fs.existsSync(bundlePath)) {
    fail("supabase/bundle.sql", "missing — run `npm run db:bundle`");
  } else {
    const bundle = fs.readFileSync(bundlePath, "utf8");
    const stale = files.filter((f) => !bundle.includes(`-- ${f}`));
    if (stale.length > 0) {
      fail("supabase/bundle.sql", `missing ${stale.length} migration(s), e.g. ${stale[0]} — run \`npm run db:bundle\``);
    } else if (!bundle.includes(`${files.length} migrations, in application order.`)) {
      fail("supabase/bundle.sql", "migration count has drifted — run `npm run db:bundle`");
    } else {
      pass("supabase/bundle.sql is current");
    }
  }

  console.log(`\n${failures === 0 ? "All migrations are re-appliable." : `${failures} failing.`}`);
  process.exit(failures === 0 ? 0 : 1);
}

main();
