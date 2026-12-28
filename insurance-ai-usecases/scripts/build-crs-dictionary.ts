/**
 * Builds the CRS v5.2 field dictionary from Lloyd's own published User Guide.
 *
 *   npx tsx scripts/build-crs-dictionary.ts <path-to-v5.2-user-guide.pdf>
 *
 * Source (public):
 * https://assets.lloyds.com/assets/pdf-reporting-standards-lloyds-coverholder-reporting-standards-user-guide-v52/1/pdf-reporting-standards-lloyds-coverholder-reporting-standards-user-guide-V52.pdf
 *
 * The PDF itself is not committed — it is Lloyd's copyright and 1.1MB. Download
 * it from the URL above and pass the path. The output JSON is committed, because
 * the deterministic agents validate against it and it must be diffable when the
 * standard finally moves (it has not moved since August 2019).
 *
 * What this extracts, and what it deliberately does not:
 *
 *   - Field IDs (CR0013), field names, and the page they are defined on: yes.
 *   - The requirement LEVEL per bordereau context (mandatory / conditional /
 *     optional), derived by classifying Lloyd's wording: yes.
 *   - A short condition summary, capped, so a validator message can say *why* a
 *     field is required: yes.
 *   - The full definition paragraphs: no. They are not needed to validate a
 *     file, and reproducing the whole document into a repo is not the point.
 *     `source_page` is stored instead so anyone can go read it.
 *
 * Field TYPES, patterns and header aliases are not in the standard in machine-
 * readable form, so they live in an authored overlay
 * (data/bordereaux-workbench/crs/validators.json), clearly separated from what
 * was extracted here.
 */

import fs from "node:fs";
import path from "node:path";
import { PDFParse } from "pdf-parse";

type Requirement = "mandatory" | "conditional" | "optional";

interface CrsContextRule {
  requirement: Requirement;
  condition_summary: string | null;
}

interface CrsFieldRecord {
  id: string;
  label: string;
  contexts: Record<string, CrsContextRule>;
  source_page: number;
}

const CONDITION_SUMMARY_MAX = 180;

/**
 * Lloyd's states requirements in prose, not flags. The classification below is
 * ours, and it is deliberately conservative in one direction: anything that says
 * "Mandatory" but qualifies it with a condition becomes `conditional`, never
 * `mandatory`. Over-calling mandatory would make the validator reject files that
 * are in fact compliant — the failure mode that destroys trust in a checker.
 */
function classify(text: string): Requirement {
  const t = text.toLowerCase();
  const unconditional =
    /mandatory for all transactions/.test(t) ||
    /mandatory in all cases/.test(t) ||
    /^mandatory\.?$/.test(t.trim());
  if (unconditional) return "mandatory";
  if (/mandatory/.test(t)) return "conditional";
  if (/must be provided|must be given|must be reported|required/.test(t)) return "conditional";
  return "optional";
}

function summarise(text: string): string | null {
  const cleaned = text.replace(/\s+/g, " ").replace(/^New!\s*/i, "").trim();
  if (!cleaned) return null;
  if (cleaned.length <= CONDITION_SUMMARY_MAX) return cleaned;
  // Prefer a sentence boundary so the summary reads as a whole thought.
  const cut = cleaned.slice(0, CONDITION_SUMMARY_MAX);
  const lastStop = cut.lastIndexOf(". ");
  return (lastStop > 60 ? cut.slice(0, lastStop + 1) : cut.trimEnd() + "…").trim();
}

/** "Premium-core risk" -> "premium_core_risk" */
function contextKey(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

async function main() {
  const pdfPath = process.argv[2];
  if (!pdfPath || !fs.existsSync(pdfPath)) {
    console.error("Usage: npx tsx scripts/build-crs-dictionary.ts <path-to-v5.2-user-guide.pdf>");
    process.exit(1);
  }

  const parser = new PDFParse({ data: new Uint8Array(fs.readFileSync(pdfPath)) });
  const parsed = await parser.getText();
  const pages: string[] = parsed.pages.map((p: any) => p.text as string);

  // Appendix One is where the per-field rules live. Everything before it is
  // narrative and summary tables, which repeat the same IDs with short labels —
  // parsing those too would produce two competing records per field.
  const appendixStart = pages.findIndex(
    (text, i) => i > 20 && /CR\d{4}\s*\t\s*Field\s*\t/.test(text)
  );
  if (appendixStart < 0) throw new Error("Could not locate Appendix One field definitions");

  const fields = new Map<string, CrsFieldRecord>();
  const contextsSeen = new Set<string>();

  // A row is `CR0013 \t <row-label> \t <text>` and its text continues on
  // following lines until the next CR-prefixed row. Rows arrive as
  // Field / Definition / <bordereau context>.
  let current: { id: string; rowLabel: string; buffer: string[]; page: number } | null = null;

  const flush = () => {
    if (!current) return;
    const { id, rowLabel, buffer, page } = current;
    const text = buffer.join(" ").replace(/\s+/g, " ").trim();
    const rec = fields.get(id);
    if (rowLabel === "Field") {
      // One field (CR1269) has its Definition row typeset on the same line as
      // its name, so the name row swallows the definition. Cut at the marker
      // rather than special-casing the ID — the same typesetting could recur.
      const label = text.split(/\s+Definition\s+/)[0].trim();
      if (!rec) fields.set(id, { id, label, contexts: {}, source_page: page });
      else if (!rec.label) rec.label = label;
    } else if (rowLabel === "Definition") {
      // Deliberately dropped — see the header comment.
    } else if (rec) {
      const key = contextKey(rowLabel);
      contextsSeen.add(key);
      const requirement = classify(text);
      // A field can be described more than once for the same context across a
      // page break; keep the strongest requirement and the first summary.
      const existing = rec.contexts[key];
      const rank: Record<Requirement, number> = { optional: 0, conditional: 1, mandatory: 2 };
      if (!existing || rank[requirement] > rank[existing.requirement]) {
        rec.contexts[key] = {
          requirement,
          condition_summary: requirement === "mandatory" ? null : summarise(text),
        };
      }
    }
    current = null;
  };

  for (let p = appendixStart; p < pages.length; p++) {
    for (const line of pages[p].split(/\r?\n/)) {
      const m = line.match(/^(CR\d{4})\s*\t\s*([^\t]+?)\s*\t\s*(.*)$/);
      if (m) {
        flush();
        current = { id: m[1], rowLabel: m[2].trim(), buffer: [m[3]], page: p + 1 };
      } else if (current) {
        // Page furniture repeats on every page and is not part of any field.
        if (/^Lloyd.s Coverholder Reporting Standards Version/.test(line)) continue;
        if (/^\d{1,3}$/.test(line.trim())) continue;
        current.buffer.push(line);
      }
    }
  }
  flush();

  const list = Array.from(fields.values())
    .filter((f) => f.label && Object.keys(f.contexts).length > 0)
    .sort((a, b) => a.id.localeCompare(b.id));

  const out = {
    standard: "Lloyd's Coverholder Reporting Standards",
    version: "5.2",
    published: "2019-08-20",
    source_url:
      "https://assets.lloyds.com/assets/pdf-reporting-standards-lloyds-coverholder-reporting-standards-user-guide-v52/1/pdf-reporting-standards-lloyds-coverholder-reporting-standards-user-guide-V52.pdf",
    extracted_at: new Date().toISOString().slice(0, 10),
    extracted_by: "scripts/build-crs-dictionary.ts",
    note: "Field IDs, names and per-context requirement levels extracted from Appendix One. Requirement levels are our classification of Lloyd's prose; condition summaries are truncated. Types, patterns and header aliases are NOT in the standard machine-readably and live in validators.json.",
    contexts: Array.from(contextsSeen).sort(),
    field_count: list.length,
    fields: list,
  };

  const outPath = path.join("data", "bordereaux-workbench", "crs", "fields-v5.2.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2) + "\n");

  const byRequirement = (ctx: string, req: Requirement) =>
    list.filter((f) => f.contexts[ctx]?.requirement === req).length;

  console.log(`Parsed Appendix One from page ${appendixStart + 1} of ${pages.length}`);
  console.log(`${list.length} fields -> ${outPath}`);
  console.log("Contexts:", out.contexts.join(", "));
  for (const ctx of out.contexts) {
    console.log(
      `  ${ctx.padEnd(20)} mandatory=${byRequirement(ctx, "mandatory")} ` +
        `conditional=${byRequirement(ctx, "conditional")} optional=${byRequirement(ctx, "optional")}`
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
