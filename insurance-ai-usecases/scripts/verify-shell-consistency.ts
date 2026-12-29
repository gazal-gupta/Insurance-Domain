import "./_load-env";

/**
 * One product, not two.
 *
 * The workbench shell — command rail, context bar, warm canvas — was built to
 * be the whole surface, and two screens on the command bar had never been
 * moved onto it. A demo that clicks a navigation item and lands on something
 * that looks like a different application loses more credibility in one second
 * than the content wins back in five minutes, and it is exactly the kind of
 * gap nobody sees while working on one screen at a time.
 *
 * Static checks over the route files: no server, no database, no model.
 *
 *   npm run verify:shell-consistency
 */

import fs from "node:fs";
import path from "node:path";
import { UNDERWRITING_SUBNAV } from "@/components/workbench/shell";

let failures = 0;
function check(label: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

const ROOT = path.join("app", "(underwriting-workbench)", "underwriting");

/** The route file behind a href like /underwriting/runs/new. */
function pageFor(href: string): string | null {
  const rel = href.replace(/^\/underwriting\/?/, "");
  const file = path.join(ROOT, rel, "page.tsx");
  return fs.existsSync(file) ? file : null;
}

/** Every underwriting route file, not only the ones on the command bar. */
function allPages(dir = ROOT, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) allPages(p, out);
    else if (e.name === "page.tsx") out.push(p);
  }
  return out;
}

/** A route that renders nothing of its own — a redirect is not a screen. */
function isRedirect(src: string): boolean {
  return /\bredirect\(/.test(src) && !src.includes("WorkbenchShell");
}

function main(): void {
  console.log("=== Every screen on the command bar wears the shell ===");
  for (const item of UNDERWRITING_SUBNAV) {
    const file = pageFor(item.href);
    if (!file) {
      check(`${item.label}: the route exists`, false, item.href);
      continue;
    }
    const src = fs.readFileSync(file, "utf8");
    check(`${item.label} is on the workbench shell`, src.includes("WorkbenchShell"), item.href);
    // The pre-workbench header is the tell. A screen carrying it is wearing the
    // chrome of the application this one replaced.
    check(`${item.label} does not carry the superseded header`, !src.includes("AppHeader"), item.href);
  }

  console.log("\n=== Colours are role tokens, not a second palette ===");
  for (const item of UNDERWRITING_SUBNAV) {
    const file = pageFor(item.href);
    if (!file) continue;
    const src = fs.readFileSync(file, "utf8");
    // A raw hex in a component is a colour nobody can restyle and nobody can
    // find. Ours are named by role in globals.css.
    const hex = src.match(/#[0-9A-Fa-f]{6}\b/g) ?? [];
    check(`${item.label} uses no raw hex`, hex.length === 0, hex.join(", ") || "none");
    // Tailwind's default palette alongside the workbench tokens is how one
    // screen ends up a different colour from the next.
    const stock = src.match(/\b(?:bg|text|border)-(?:violet|emerald|amber|slate|cyan|indigo|rose)-\d{2,3}\b/g) ?? [];
    check(`${item.label} uses no stock Tailwind palette colours`, stock.length === 0, stock.slice(0, 3).join(", ") || "none");
  }

  console.log("\n=== And so does every screen off it ===");
  // A screen nobody can reach is not a smaller problem than one that looks
  // wrong: it is the same problem one step earlier. Nine of these were
  // reachable only by typing the URL, and eight of them still wore the chrome
  // of the application this one replaced.
  for (const file of allPages()) {
    const src = fs.readFileSync(file, "utf8");
    const name = path.relative(ROOT, path.dirname(file)) || "(index)";
    if (isRedirect(src)) continue;
    check(`${name} is on the workbench shell`, src.includes("WorkbenchShell"));
    check(`${name} does not carry the superseded header`, !src.includes("AppHeader"));
    const hex = src.match(/#[0-9A-Fa-f]{6}\b/g) ?? [];
    check(`${name} uses no raw hex`, hex.length === 0, hex.slice(0, 3).join(", ") || "none");
    const stock = src.match(/\b(?:bg|text|border|ring|divide|fill|stroke)-(?:violet|emerald|amber|slate|cyan|indigo|rose|red|blue|green|purple|orange|teal|sky|pink|yellow|gray|zinc|stone|neutral|lime|fuchsia)-\d{2,3}\b/g) ?? [];
    check(`${name} uses no stock Tailwind palette colours`, stock.length === 0, stock.slice(0, 3).join(", ") || "none");
    // shadcn's own defaults are a second palette by another name.
    const shadcn = src.match(/\b(?:text-muted-foreground|bg-card|bg-background|bg-muted|text-foreground|border-border)\b/g) ?? [];
    check(`${name} uses no shadcn default surface tokens`, shadcn.length === 0, Array.from(new Set(shadcn)).join(", ") || "none");
  }

  console.log("\n=== No screen carries a palette the class checks cannot see ===");
  // Two ways a colour gets on screen without passing the rules above: an
  // inline style attribute, and shadcn's own CSS variables. The first is
  // checked here; the second is why `app/(underwriting-workbench)/layout.tsx`
  // re-points those variables at the --wb-* values for this route group.
  for (const file of allPages()) {
    const src = fs.readFileSync(file, "utf8");
    const name = path.relative(ROOT, path.dirname(file)) || "(index)";
    if (isRedirect(src)) continue;
    const inlineColour = src.match(/(?:backgroundColor|borderColor|color):\s*[^,}\n]*(?:accentColor|#[0-9A-Fa-f]{3,6})/g) ?? [];
    check(`${name} sets no colour by inline style`, inlineColour.length === 0, inlineColour.slice(0, 2).join(", ") || "none");
  }
  {
    const layout = "app/(underwriting-workbench)/layout.tsx";
    const src = fs.existsSync(layout) ? fs.readFileSync(layout, "utf8") : "";
    check("the route group re-points shadcn's variables at the workbench palette", src.includes('data-workbench="underwriting"'));
    const css = fs.readFileSync(path.join("app", "globals.css"), "utf8");
    check("and globals.css defines them, scoped rather than at :root",
      /\[data-workbench="underwriting"\]\s*\{[\s\S]*?--primary:/.test(css));
  }

  console.log("\n=== Every screen is reachable without typing a URL ===");
  {
    const linked = new Set(UNDERWRITING_SUBNAV.map((i) => i.href));
    const missing: string[] = [];
    for (const file of allPages()) {
      const src = fs.readFileSync(file, "utf8");
      if (isRedirect(src)) continue;
      const rel = path.relative(ROOT, path.dirname(file));
      // A detail view is reached from the record it explains, not from a menu.
      if (rel.includes("[")) continue;
      // Declared, with the reason, rather than skipped by a pattern: this one
      // needs a ?ref to mean anything, so a menu entry would land a reader on
      // an empty screen asking them for a submission reference.
      if (rel === path.join("runs", "compare")) continue;
      const href = rel ? `/underwriting/${rel}` : "/underwriting";
      if (!linked.has(href)) missing.push(href);
    }
    check("no screen is reachable only by typing its URL", missing.length === 0, missing.join(", ") || "none");
  }

  console.log("\n=== The bar is grouped, so thirteen links read as a menu ===");
  {
    const groups = UNDERWRITING_SUBNAV.map((i) => i.group);
    check("every entry declares the job it belongs to", groups.every(Boolean));
    // Grouping only helps if the groups are contiguous: interleaved entries
    // draw a divider between every pair and the bar is a wall again.
    const seen: string[] = [];
    for (const g of groups) if (g && seen[seen.length - 1] !== g) seen.push(g);
    check("entries in a group sit together", seen.length === new Set(seen).size, seen.join(" | "));
  }

  console.log("\n=== A screen is called what the command bar calls it ===");
  // "Survey Report Analyser" beside "Decision centre" reads as two products
  // that happen to share a rail. The bar's label is the name.
  for (const item of UNDERWRITING_SUBNAV) {
    // The Decision Centre greets the underwriter by time of day — it is the
    // screen they land on, and "Good morning." is the point of it. Declared
    // here with the reason rather than quietly skipped by a pattern.
    if (item.key === "decisions") continue;
    const file = pageFor(item.href);
    if (!file) continue;
    const src = fs.readFileSync(file, "utf8");
    const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(src)?.[1] ?? "";
    // Strip any icon element and whitespace to get the words themselves.
    const title = h1.replace(/<[^>]*>/g, " ").replace(/\{[^}]*\}/g, " ").replace(/\s+/g, " ").trim();
    check(`${item.label}: the heading matches the command-bar label`,
      title.toLowerCase() === item.label.toLowerCase(), `heading "${title}"`);
  }

  console.log("\n=== A superseded screen redirects rather than rots ===");
  // Two screens doing one job means half the audience is shown the one nobody
  // maintained. A redirect keeps every existing link working.
  const superseded = path.join(ROOT, "stq", "page.tsx");
  const src = fs.readFileSync(superseded, "utf8");
  check("the original runner redirects", src.includes("redirect(") && src.includes("/underwriting/runs/new"));
  check("it explains why, for whoever finds it next", src.length > 600, `${src.length} chars`);
  check("cycle time is untouched by that redirect", fs.existsSync(path.join(ROOT, "stq", "kpi", "page.tsx")));

  console.log("\n=== Nothing still points at the superseded runner ===");
  const offenders: string[] = [];
  const walk = (dir: string): void => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.tsx?$/.test(e.name) && p !== superseded) {
        const t = fs.readFileSync(p, "utf8");
        // The redirect keeps a stale link working; it does not make it right.
        // A call to action that lands on a redirect is a wasted click.
        if (/href=["']\/underwriting\/stq["']/.test(t)) offenders.push(p);
      }
    }
  };
  for (const dir of ["app", "components"]) walk(dir);
  check("no link targets the superseded runner", offenders.length === 0, offenders.join(", ") || "none");

  console.log(failures === 0 ? "\nOne product, one shell.\n" : `\n${failures} check(s) failed.\n`);
  process.exit(failures === 0 ? 0 : 1);
}

main();
