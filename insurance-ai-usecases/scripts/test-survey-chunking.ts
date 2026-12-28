import { readFileSync } from "fs";
import { chunkSurvey, looksScanned } from "@/lib/underwriting-workbench/survey/chunk";
import { PROPERTY_SURVEY_CATEGORIES } from "@/lib/underwriting-workbench/survey/categories";

async function main() {
  const path = process.argv[2];
  const buffer = readFileSync(path);
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: buffer });
  const result = await parser.getText();
  const pages = result.pages.map((p) => ({ num: p.num, text: p.text }));
  await parser.destroy();

  console.log("pages:", pages.length, "| looksScanned:", looksScanned(pages));
  const chunks = chunkSurvey(pages, PROPERTY_SURVEY_CATEGORIES);
  console.log("chunks:", chunks.length, "\n");
  for (const c of chunks) {
    console.log(`[${c.id}] p${c.page} § ${c.section ?? "(none)"}  -> [${c.categories.join(", ")}]`);
    console.log("    " + c.text.replace(/\n/g, " ").slice(0, 110) + "...");
  }
}
main();
