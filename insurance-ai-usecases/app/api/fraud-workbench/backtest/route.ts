import { NextResponse } from "next/server";
import { runBacktestScore } from "@/lib/fraud-workbench/agents/pipeline";
import { getLine, LINE_LIST } from "@/lib/fraud-workbench/lines/registry";
import { wilsonInterval } from "@/lib/fraud-workbench/utils/stats";
import { runBiasTestSuite, BacktestCase } from "@/lib/fraud-workbench/bias-testing";
import { supabaseAdmin } from "@/lib/supabase/server";

export const maxDuration = 300;

export async function GET() {
  const { data, error } = await supabaseAdmin.from("fraud_backtest_runs").select("*").order("run_at", { ascending: false }).limit(20);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ runs: data });
}

// Runs the risk-scoring path (Agent 1 + Agent 2) against every gold_test_case
// for the requested line (or every line if omitted), compares predicted
// risk_band >= MEDIUM to ground_truth, and computes precision/recall/F1 with
// a 2x2 confusion matrix and Wilson-score confidence intervals.
// UC3_BUILD_PROMPTS.md Phase 8.
//
// Also runs the mandatory bias-testing protocol (UC3_Fraud_Detection.docx
// Step 10) over the same run: postcode/age/gender disparate impact and
// score calibration, using each gold case's synthetic demographic proxy
// tags. This is a PoC-scale approximation of a pre-deployment gate, not a
// substitute for the real thing on live population data.
export async function POST(request: Request) {
  let lineId: string | undefined;
  try {
    const body = await request.json().catch(() => ({}));
    lineId = body.line;
  } catch {
    lineId = undefined;
  }

  const lines = lineId ? [getLine(lineId)] : LINE_LIST;

  let tp = 0,
    fp = 0,
    fn = 0,
    tn = 0;
  // Counted per case rather than assumed for the run: a set can be mixed once
  // real settled claims start being added alongside the authored ones.
  let syntheticCases = 0;
  let historicalCases = 0;
  const biasCases: BacktestCase[] = [];

  for (const line of lines) {
    const goldCases = await line.loadGoldTestSet();
    for (const goldCase of goldCases) {
      const actualFraud = goldCase.ground_truth === "fraud";
      if (goldCase.source === "historical") historicalCases++;
      else syntheticCases++;
      try {
        const { fraudScore, riskBand } = await runBacktestScore(line, goldCase.narrative);
        const predictedFraud = riskBand !== "LOW";
        if (predictedFraud && actualFraud) tp++;
        else if (predictedFraud && !actualFraud) fp++;
        else if (!predictedFraud && actualFraud) fn++;
        else tn++;
        biasCases.push({
          predicted_fraud: predictedFraud,
          fraud_score: fraudScore,
          actual_fraud: actualFraud,
          postcode_quintile: goldCase.postcode_quintile,
          age_band: goldCase.age_band,
          gender: goldCase.gender,
        });
      } catch {
        // A failed agent call (e.g. quota exhaustion) counts as an
        // unresolved case, not a silent skip — surface it as a false
        // negative so it can't inflate precision by disappearing. It's
        // excluded from the bias suite since there's no score to bucket.
        if (actualFraud) fn++;
        else tn++;
      }
    }
  }

  const biasTestResults = runBiasTestSuite(biasCases);

  const sampleSize = tp + fp + fn + tn;
  const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
  const recall = tp + fn === 0 ? 0 : tp / (tp + fn);
  const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);

  const precisionCi = wilsonInterval(tp, tp + fp);
  const recallCi = wilsonInterval(tp, tp + fn);

  const metricsBasis =
    sampleSize === 0
      ? "empty"
      : historicalCases === 0
        ? "synthetic"
        : syntheticCases === 0
          ? "historical"
          : "mixed";

  const result = {
    product_line: lineId ?? null,
    sample_size: sampleSize,
    synthetic_case_count: syntheticCases,
    historical_case_count: historicalCases,
    metrics_basis: metricsBasis,
    precision: Math.round(precision * 1000) / 1000,
    recall: Math.round(recall * 1000) / 1000,
    f1: Math.round(f1 * 1000) / 1000,
    confusion_matrix: { tp, fp, fn, tn },
    confidence_interval: {
      precision: precisionCi.map((v) => Math.round(v * 1000) / 1000),
      recall: recallCi.map((v) => Math.round(v * 1000) / 1000),
    },
    bias_test_results: biasTestResults,
  };

  const { data, error } = await supabaseAdmin.from("fraud_backtest_runs").insert(result).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ run: data });
}
