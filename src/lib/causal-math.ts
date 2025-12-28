export interface RegressionResult {
  weights: Record<string, number>;
  intercept: number;
  rSquared: number;
  prePeriodStdDev: number;
}
export type AnomalyClassification = 'Abrupt Outage' | 'Organic Shift' | 'Recovering' | 'Stable';
export function calculateCorrelation(seriesA: number[], seriesB: number[]): number {
  const n = seriesA.length;
  if (n !== seriesB.length || n === 0) return 0;
  const meanA = seriesA.reduce((a, b) => a + b, 0) / n;
  const meanB = seriesB.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let denA = 0;
  let denB = 0;
  for (let i = 0; i < n; i++) {
    const diffA = seriesA[i] - meanA;
    const diffB = seriesB[i] - meanB;
    num += diffA * diffB;
    denA += diffA * diffA;
    denB += diffB * diffB;
  }
  const den = Math.sqrt(denA) * Math.sqrt(denB);
  // Prevent division by zero if either series has zero variance
  if (den === 0) return 0;
  return num / den;
}
export function fitSyntheticControl(
  targetSeries: number[],
  donorSeriesMatrix: number[][],
  donorKeys: string[]
): RegressionResult {
  const n = targetSeries.length;
  if (n === 0 || donorSeriesMatrix.length === 0) {
    return { weights: {}, intercept: 0, rSquared: 0, prePeriodStdDev: 0.001 };
  }
  // Calculate correlations as weights
  const rawCorrelations = donorSeriesMatrix.map(ds => Math.max(0, calculateCorrelation(targetSeries, ds)));
  const totalCorr = rawCorrelations.reduce((a, b) => a + b, 0);
  const weights: Record<string, number> = {};
  const correlations = totalCorr === 0
    ? donorKeys.map(() => 1 / (donorKeys.length || 1))
    : rawCorrelations.map(c => c / totalCorr);
  correlations.forEach((w, i) => {
    weights[donorKeys[i]] = w;
  });
  const syntheticPre = targetSeries.map((_, i) =>
    donorSeriesMatrix.reduce((acc, ds, j) => acc + ds[i] * correlations[j], 0)
  );
  const meanTarget = targetSeries.reduce((a, b) => a + b, 0) / n;
  const meanSynthetic = syntheticPre.reduce((a, b) => a + b, 0) / n;
  const intercept = meanTarget - meanSynthetic;
  const residuals = targetSeries.map((val, i) => val - (syntheticPre[i] + intercept));
  const variance = residuals.reduce((acc, r) => acc + r * r, 0) / n;
  // Safeguard: Ensure prePeriodStdDev is never less than epsilon to avoid division by zero/NaN in classification
  const prePeriodStdDev = Math.max(1e-6, Math.sqrt(variance));
  const ssRes = residuals.reduce((acc, r) => acc + r * r, 0);
  const ssTot = targetSeries.reduce((acc, val) => acc + Math.pow(val - meanTarget, 2), 0);
  // Robust R-squared calculation
  let rSquared = 0;
  if (ssTot === 0) {
    // If total variation is zero, R-squared is 1 if prediction matches perfectly, else 0
    rSquared = ssRes === 0 ? 1 : 0;
  } else {
    rSquared = 1 - (ssRes / ssTot);
  }
  rSquared = Math.max(0, Math.min(1, rSquared));
  return { weights, intercept, rSquared, prePeriodStdDev };
}
export function classifyAnomaly(
  actual: number[],
  synthetic: number[],
  preStdDev: number
): { type: AnomalyClassification; confidence: number } {
  const n = actual.length;
  const effectiveStdDev = Math.max(1e-6, preStdDev);
  if (n === 0) return { type: 'Stable', confidence: 0 };
  const residuals = actual.map((a, i) => a - synthetic[i]);
  const avgResidual = residuals.reduce((a, b) => a + b, 0) / n;
  const severity = Math.abs(avgResidual) / effectiveStdDev;
  const confidence = 100 / (1 + Math.exp(-0.8 * (severity - 2)));
  const firstHalf = residuals.slice(0, Math.floor(n / 2));
  const secondHalf = residuals.slice(Math.floor(n / 2));
  const trend = (secondHalf.reduce((a, b) => a + b, 0) / (secondHalf.length || 1)) -
                (firstHalf.reduce((a, b) => a + b, 0) / (firstHalf.length || 1));
  if (avgResidual < -effectiveStdDev * 2.5) {
    if (trend > effectiveStdDev * 0.5) return { type: 'Recovering', confidence };
    return { type: 'Abrupt Outage', confidence };
  }
  if (avgResidual < -effectiveStdDev) {
    return { type: 'Organic Shift', confidence };
  }
  return { type: 'Stable', confidence: Math.max(0, 100 - (severity * 5)) };
}