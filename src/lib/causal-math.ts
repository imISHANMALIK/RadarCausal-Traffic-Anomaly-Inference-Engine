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
  return den === 0 ? 0 : num / den;
}
export function fitSyntheticControl(
  targetSeries: number[],
  donorSeriesMatrix: number[][],
  donorKeys: string[]
): RegressionResult {
  const n = targetSeries.length;
  const correlations = donorSeriesMatrix.map(ds => Math.max(0, calculateCorrelation(targetSeries, ds)));
  const totalCorr = correlations.reduce((a, b) => a + b, 0) || 1;
  const weights: Record<string, number> = {};
  correlations.forEach((c, i) => {
    weights[donorKeys[i]] = c / totalCorr;
  });
  const syntheticPre = targetSeries.map((_, i) =>
    donorSeriesMatrix.reduce((acc, ds, j) => acc + ds[i] * (correlations[j] / totalCorr), 0)
  );
  const meanTarget = targetSeries.reduce((a, b) => a + b, 0) / n;
  const meanSynthetic = syntheticPre.reduce((a, b) => a + b, 0) / n;
  const intercept = meanTarget - meanSynthetic;
  const residuals = targetSeries.map((val, i) => val - (syntheticPre[i] + intercept));
  const prePeriodStdDev = Math.sqrt(residuals.reduce((acc, r) => acc + r * r, 0) / n);
  const ssRes = residuals.reduce((acc, r) => acc + r * r, 0);
  const ssTot = targetSeries.reduce((acc, val) => acc + Math.pow(val - meanTarget, 2), 0);
  const rSquared = 1 - (ssRes / (ssTot || 1));
  return { weights, intercept, rSquared, prePeriodStdDev };
}
export function classifyAnomaly(
  actual: number[],
  synthetic: number[],
  preStdDev: number
): { type: AnomalyClassification; confidence: number } {
  const n = actual.length;
  if (n === 0) return { type: 'Stable', confidence: 0 };
  const residuals = actual.map((a, i) => a - synthetic[i]);
  const avgResidual = residuals.reduce((a, b) => a + b, 0) / n;
  const maxDrop = Math.min(...residuals);
  // Z-score like measure: how many std devs away is the average drop
  const severity = Math.abs(avgResidual) / (preStdDev || 1);
  const confidence = Math.min(100, (severity * 20));
  // Trend within the event window
  const firstHalf = residuals.slice(0, Math.floor(n / 2));
  const secondHalf = residuals.slice(Math.floor(n / 2));
  const trend = (secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length) - 
                (firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length);
  if (avgResidual < -preStdDev * 3) {
    if (trend > preStdDev) return { type: 'Recovering', confidence };
    return { type: 'Abrupt Outage', confidence };
  }
  if (avgResidual < -preStdDev) {
    return { type: 'Organic Shift', confidence };
  }
  return { type: 'Stable', confidence: Math.max(0, 100 - severity * 10) };
}