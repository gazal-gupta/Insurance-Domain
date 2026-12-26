import { AgeBand, Gender } from "@/lib/fraud-workbench/lines/types";

// Mandatory pre-deployment bias-testing protocol, implementing
// UC3_Fraud_Detection.docx Step 10 exactly: four tests, each with the
// document's own pass threshold and "what failure means" text. This is a
// PoC-scale implementation over the gold set (tens of cases, not the
// document's live-population sample) — the UI must always show sample size
// alongside the result so a small gold set is never read as production
// evidence, same principle as the existing precision/recall panel.

export interface BacktestCase {
  predicted_fraud: boolean;
  fraud_score: number; // 0-100, Agent 2's composite score
  actual_fraud: boolean;
  postcode_quintile?: 1 | 2 | 3 | 4 | 5;
  age_band?: AgeBand;
  gender?: Gender;
}

export interface DisparateImpactResult {
  test: string;
  method: string;
  pass_threshold: string;
  groups: { group: string | number; n: number; flag_rate: number }[];
  variance: number; // max - min flag rate across groups with n > 0
  passed: boolean;
  what_failure_means: string;
  insufficient_data: boolean; // fewer than 2 populated groups — result is not meaningful
}

export interface CalibrationResult {
  test: string;
  method: string;
  pass_threshold: string;
  buckets: { bucket: string; predicted_mid: number; n: number; observed_fraud_rate: number }[];
  r_squared: number | null;
  passed: boolean;
  what_failure_means: string;
  insufficient_data: boolean;
}

export interface BiasTestSuite {
  postcode: DisparateImpactResult;
  age: DisparateImpactResult;
  gender: DisparateImpactResult;
  calibration: CalibrationResult;
  all_passed: boolean;
  sample_size: number;
}

function disparateImpact<K extends string | number>(
  cases: BacktestCase[],
  test: string,
  method: string,
  varianceThreshold: number,
  groupOf: (c: BacktestCase) => K | undefined,
  groupOrder: K[],
  whatFailureMeans: string
): DisparateImpactResult {
  const byGroup = new Map<K, { flagged: number; total: number }>();
  for (const c of cases) {
    const g = groupOf(c);
    if (g === undefined) continue;
    const entry = byGroup.get(g) ?? { flagged: 0, total: 0 };
    entry.total += 1;
    if (c.predicted_fraud) entry.flagged += 1;
    byGroup.set(g, entry);
  }

  const groups = groupOrder
    .filter((g) => byGroup.has(g))
    .map((g) => {
      const e = byGroup.get(g)!;
      return { group: g, n: e.total, flag_rate: e.total === 0 ? 0 : e.flagged / e.total };
    });

  const populated = groups.filter((g) => g.n > 0);
  const insufficientData = populated.length < 2;
  const variance = insufficientData
    ? 0
    : Math.max(...populated.map((g) => g.flag_rate)) - Math.min(...populated.map((g) => g.flag_rate));

  return {
    test,
    method,
    pass_threshold: `Flag rate variance < ${Math.round(varianceThreshold * 100)}% between groups`,
    groups,
    variance: Math.round(variance * 1000) / 1000,
    passed: !insufficientData && variance < varianceThreshold,
    what_failure_means: whatFailureMeans,
    insufficient_data: insufficientData,
  };
}

export function computePostcodeDisparateImpact(cases: BacktestCase[]): DisparateImpactResult {
  return disparateImpact(
    cases,
    "Postcode-based disparate impact",
    "Compare fraud flag rate across postcode deprivation quintiles.",
    0.15,
    (c) => c.postcode_quintile,
    [1, 2, 3, 4, 5],
    "Rules or model is using postcode as proxy for demographic. Redesign before any live deployment."
  );
}

export function computeAgeDisparateImpact(cases: BacktestCase[]): DisparateImpactResult {
  return disparateImpact(
    cases,
    "Age-based disparate impact",
    "Compare fraud flag rate across age bands.",
    0.2,
    (c) => c.age_band,
    ["18-25", "26-40", "41-60", "61+"],
    "Model has age bias. Review training data and features. Re-test."
  );
}

export function computeGenderDisparateImpact(cases: BacktestCase[]): DisparateImpactResult {
  return disparateImpact(
    cases,
    "Gender-based disparate impact",
    "Compare fraud flag rate by gender.",
    0.1,
    (c) => c.gender,
    ["male", "female"],
    "Model has gender bias. Remove gender from features. Re-test."
  );
}

// Buckets predicted fraud_score into deciles and checks whether the
// midpoint of each bucket tracks the observed fraud rate within it — the
// document's "score 0.8 should mean 80% of that group are fraudulent" test.
export function computeCalibration(cases: BacktestCase[]): CalibrationResult {
  const bucketed = new Map<number, { scores: number[]; fraudCount: number }>();
  for (const c of cases) {
    const bucketIdx = Math.min(9, Math.floor(c.fraud_score / 10));
    const entry = bucketed.get(bucketIdx) ?? { scores: [], fraudCount: 0 };
    entry.scores.push(c.fraud_score);
    if (c.actual_fraud) entry.fraudCount += 1;
    bucketed.set(bucketIdx, entry);
  }

  const buckets = Array.from(bucketed.entries())
    .sort(([a], [b]) => a - b)
    .map(([idx, e]) => ({
      bucket: `${idx * 10}-${idx * 10 + 9}`,
      predicted_mid: idx * 10 + 5,
      n: e.scores.length,
      observed_fraud_rate: e.fraudCount / e.scores.length,
    }));

  const populated = buckets.filter((b) => b.n > 0);
  const insufficientData = populated.length < 3;

  let rSquared: number | null = null;
  if (!insufficientData) {
    const xs = populated.map((b) => b.predicted_mid / 100);
    const ys = populated.map((b) => b.observed_fraud_rate);
    const meanY = ys.reduce((a, b) => a + b, 0) / ys.length;
    const ssTot = ys.reduce((a, y) => a + (y - meanY) ** 2, 0);
    // Calibration error against the identity line (predicted == observed),
    // not a fitted regression — this is what "score 0.8 should mean 80%
    // fraudulent" actually asks, and it correctly punishes a systematically
    // over- or under-confident model that a fitted-slope R² would hide.
    const ssRes = xs.reduce((a, x, i) => a + (ys[i] - x) ** 2, 0);
    rSquared = ssTot === 0 ? (ssRes === 0 ? 1 : 0) : Math.max(0, 1 - ssRes / ssTot);
  }

  return {
    test: "Calibration test",
    method: "Do scores accurately reflect actual fraud probability? Score bucket X0-X9 should mean ~X0-X9% of that group are fraudulent.",
    pass_threshold: "Score calibration R² > 0.85 (against the identity line)",
    buckets,
    r_squared: rSquared === null ? null : Math.round(rSquared * 1000) / 1000,
    passed: !insufficientData && rSquared !== null && rSquared > 0.85,
    what_failure_means: "Model is not well-calibrated. Scores are not interpretable. Recalibrate before use.",
    insufficient_data: insufficientData,
  };
}

export function runBiasTestSuite(cases: BacktestCase[]): BiasTestSuite {
  const postcode = computePostcodeDisparateImpact(cases);
  const age = computeAgeDisparateImpact(cases);
  const gender = computeGenderDisparateImpact(cases);
  const calibration = computeCalibration(cases);
  return {
    postcode,
    age,
    gender,
    calibration,
    all_passed: postcode.passed && age.passed && gender.passed && calibration.passed,
    sample_size: cases.length,
  };
}
