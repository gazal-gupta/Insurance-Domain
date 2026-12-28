import { readFileSync } from "fs";
import { analyseSurvey } from "@/lib/underwriting-workbench/survey/analyser";

async function main() {
  const path = process.argv[2];
  const buffer = readFileSync(path);
  const analysis = await analyseSurvey({
    buffer,
    fileName: path.split(/[\/]/).pop() ?? "survey.pdf",
    onProgress: (e) => console.log(`  [${e.type}] ${"label" in e ? e.label : e.stage}: ${e.message}`),
  });

  console.log("\n=== SUMMARY ===");
  console.log("pages:", analysis.pageCount, "| chunks:", analysis.chunkCount, "| scanned:", analysis.scanned);
  console.log("findings kept:", analysis.findings.length);
  console.log("  blocked — quote not found in source :", analysis.blockedCount);
  console.log("  dropped — quote real but did not support the claim :", analysis.unsupportedCount);
  console.log("  kept but flagged as partly supported :", analysis.weakCount);
  if (analysis.supportCheckSkipped) console.log("  ** support check did not run for part of this document **");
  console.log("tokens:", analysis.totalTokens, "| time:", analysis.processingTimeMs, "ms");
  console.log("hash:", analysis.documentHash.slice(0, 24) + "...");

  console.log("\n=== FINDINGS ===");
  for (const f of analysis.findings) {
    const mark = f.support === "weak" ? " [PARTLY SUPPORTED]" : "";
    console.log(`\n[${f.category}] (${f.severity})${mark} ${f.finding}`);
    if (f.citation) {
      console.log(`   cite: p${f.citation.page} § ${f.citation.section ?? "-"}`);
      console.log(`   quote: "${f.citation.quote.slice(0, 120)}"`);
    }
    for (const n of f.supportNotes) console.log(`   ! ${n}`);
  }
}
main();
