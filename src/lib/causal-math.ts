export interface RegressionResult {
  weights: Record<string, number>;
  intercept: number;
  rSquared: number;
}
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
/**
 * Simplified Ordinary Least Squares (OLS) for Synthetic Control
 * Target = W1*Donor1 + W2*Donor2 ... + Intercept
 */
export function fitSyntheticControl(
  targetSeries: number[],
  donorSeriesMatrix: number[][], // Array of arrays (each inner array is a donor series)
  donorKeys: string[]
): RegressionResult {
  const n = targetSeries.length;
  const k = donorSeriesMatrix.length;
  // For Phase 1, we use a Correlation-Weighted Average as a proxy for OLS 
  // to avoid heavy matrix inversion logic in pure TS for now.
  // We normalize weights to sum to 1.
  const correlations = donorSeriesMatrix.map(ds => Math.max(0, calculateCorrelation(targetSeries, ds)));
  const totalCorr = correlations.reduce((a, b) => a + b, 0) || 1;
  const weights: Record<string, number> = {};
  correlations.forEach((c, i) => {
    weights[donorKeys[i]] = c / totalCorr;
  });
  // Calculate intercept based on pre-period mean difference
  const syntheticPre = targetSeries.map((_, i) => 
    donorSeriesMatrix.reduce((acc, ds, j) => acc + ds[i] * (correlations[j] / totalCorr), 0)
  );
  const meanTarget = targetSeries.reduce((a, b) => a + b, 0) / n;
  const meanSynthetic = syntheticPre.reduce((a, b) => a + b, 0) / n;
  const intercept = meanTarget - meanSynthetic;
  // R-Squared calculation
  const ssRes = targetSeries.reduce((acc, val, i) => acc + Math.pow(val - (syntheticPre[i] + intercept), 2), 0);
  const ssTot = targetSeries.reduce((acc, val) => acc + Math.pow(val - meanTarget, 2), 0);
  const rSquared = 1 - (ssRes / (ssTot || 1));
  return { weights, intercept, rSquared };
}