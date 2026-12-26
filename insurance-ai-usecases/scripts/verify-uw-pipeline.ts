import { runSubmissionPipeline } from "@/lib/underwriting-workbench/agents/pipeline";
import { getLine, LINE_LIST } from "@/lib/underwriting-workbench/lines/registry";

async function main() {
  const lineId = process.argv[2];
  const scenarioId = process.argv[3];

  const linesToRun = lineId ? [getLine(lineId)] : LINE_LIST;

  let passed = 0;
  let failed = 0;

  for (const line of linesToRun) {
    const scenarios = scenarioId
      ? line.demoScenarios.filter((s) => s.id === scenarioId)
      : line.demoScenarios;

    for (const scenario of scenarios) {
      console.log(`\n=== [${line.label}] ${scenario.label} (expected: ${scenario.expectedDecision}) ===`);
      try {
        const result = await runSubmissionPipeline(line, scenario.submissionText, null);
        console.log("Applicant:", result.extraction.applicant_name);
        console.log("Extraction confidence:", result.extraction.extraction_confidence);
        console.log("Key facts:", result.extraction.key_facts.map((f) => `${f.label}=${f.value}`));
        console.log("Risk factors absent:", result.extraction.risk_factors_absent);
        console.log("Matched evidence:", result.matchedEvidence.map((e) => e.id));
        console.log(
          "Dimension scores:",
          Object.fromEntries(Object.entries(result.dimensionScores).map(([k, v]) => [k, v.score]))
        );
        console.log("Triggered AD rules:", result.triggeredAdRules);
        console.log("Triggered MC failures:", result.triggeredMcFailures);
        console.log("Composite score:", result.compositeScore);
        const ok = result.appetiteDecision === scenario.expectedDecision;
        console.log(
          "Decision:",
          result.appetiteDecision,
          "| expected:",
          scenario.expectedDecision,
          ok ? "✅" : "❌ MISMATCH"
        );
        console.log("Pricing:", result.pricing.base_rate, "->", result.pricing.suggested_premium_expected);
        console.log("Broker email subject:", result.brokerQuery.subject);
        console.log("Total tokens:", result.totalTokens, "| Time ms:", result.processingTimeMs);
        ok ? passed++ : failed++;
      } catch (err) {
        console.error("PIPELINE FAILED:", err);
        failed++;
      }
    }
  }

  console.log(`\n=== gold-test summary: ${passed} passed, ${failed} failed ===`);
  if (failed > 0) process.exit(1);
}

main();
