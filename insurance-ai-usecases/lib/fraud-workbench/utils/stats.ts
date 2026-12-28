// Wilson score interval — safer than a normal approximation for the small
// gold-set sample sizes this backtest panel works with (UC3_SPEC.md section
// 10: "backtest results must be shown with sample size and confidence
// interval, not just point precision/recall, to avoid overstating a tiny
// gold set as production-grade accuracy").
export function wilsonInterval(successes: number, total: number, z = 1.96): [number, number] {
  if (total === 0) return [0, 0];
  const p = successes / total;
  const denom = 1 + (z * z) / total;
  const center = (p + (z * z) / (2 * total)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p)) / total + (z * z) / (4 * total * total))) / denom;
  return [Math.max(0, center - margin), Math.min(1, center + margin)];
}
