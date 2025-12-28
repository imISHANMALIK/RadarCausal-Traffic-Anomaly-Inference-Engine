import { create } from 'zustand';
import { TrafficPoint, generateTrafficData } from '@/lib/mock-radar';
import { fitSyntheticControl, classifyAnomaly, AnomalyClassification } from '@/lib/causal-math';
interface AnalysisState {
  data: TrafficPoint[];
  targetCountry: string;
  donorPool: string[];
  eventWindow: [string, string];
  isCodeExportOpen: boolean;
  results: {
    syntheticSeries: { timestamp: string; value: number }[];
    metrics: {
      totalLoss: number;
      pctChange: number;
      rSquared: number;
      classification: AnomalyClassification;
      confidence: number;
    } | null;
  };
  isLoading: boolean;
  setTargetCountry: (code: string) => void;
  setEventWindow: (window: [string, string]) => void;
  setCodeExportOpen: (open: boolean) => void;
  runAnalysis: () => void;
}
export const useAnalysisStore = create<AnalysisState>((set, get) => ({
  data: generateTrafficData(30),
  targetCountry: 'IR',
  donorPool: ['US', 'GB', 'FR', 'DE', 'BR', 'JP', 'IN', 'AU', 'CA'],
  eventWindow: [
    new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    new Date().toISOString()
  ],
  isCodeExportOpen: false,
  results: {
    syntheticSeries: [],
    metrics: null,
  },
  isLoading: false,
  setTargetCountry: (code) => set({ targetCountry: code }),
  setEventWindow: (window) => set({ eventWindow: window }),
  setCodeExportOpen: (open) => set({ isCodeExportOpen: open }),
  runAnalysis: () => {
    const { data, targetCountry, donorPool, eventWindow } = get();
    set({ isLoading: true });
    setTimeout(() => {
      const eventStart = new Date(eventWindow[0]).getTime();
      const eventEnd = new Date(eventWindow[1]).getTime();
      const prePeriod = data.filter(p => new Date(p.timestamp).getTime() < eventStart);
      const targetPre = prePeriod.map(p => p[targetCountry] as number);
      const donorPreMatrix = donorPool.map(d => prePeriod.map(p => p[d] as number));
      const model = fitSyntheticControl(targetPre, donorPreMatrix, donorPool);
      const syntheticSeries = data.map(p => {
        let val = model.intercept;
        donorPool.forEach(d => {
          val += (p[d] as number) * model.weights[d];
        });
        return { timestamp: p.timestamp, value: Math.max(0, val) };
      });
      const eventActualPoints = data.filter(p => {
        const t = new Date(p.timestamp).getTime();
        return t >= eventStart && t <= eventEnd;
      });
      const eventSynthPoints = syntheticSeries.filter(p => {
        const t = new Date(p.timestamp).getTime();
        return t >= eventStart && t <= eventEnd;
      });
      const actualVals = eventActualPoints.map(p => p[targetCountry] as number);
      const synthVals = eventSynthPoints.map(p => p.value);
      const { type: classification, confidence } = classifyAnomaly(actualVals, synthVals, model.prePeriodStdDev);
      let actualSum = actualVals.reduce((a, b) => a + b, 0);
      let synthSum = synthVals.reduce((a, b) => a + b, 0);
      set({
        results: {
          syntheticSeries,
          metrics: {
            totalLoss: Math.max(0, synthSum - actualSum),
            pctChange: synthSum > 0 ? (actualSum - synthSum) / synthSum : 0,
            rSquared: model.rSquared,
            classification,
            confidence
          }
        },
        isLoading: false
      });
    }, 400);
  }
}));
export const generatePythonCode = (state: AnalysisState) => {
  const { targetCountry, donorPool, eventWindow } = state;
  return `import pandas as pd
from causalimpact import CausalImpact
# 1. Load your Radar Data (Mocked here for the example)
# Replace with: df = pd.read_csv('radar_traffic_${targetCountry}.csv')
data = {
    'timestamp': pd.date_range(start='2024-01-01', periods=100, freq='H'),
    'y': [100] * 100, # Target: ${targetCountry}
    ${donorPool.map(d => `'${d}': [100] * 100`).join(',\n    ')}
}
df = pd.DataFrame(data).set_index('timestamp')
# 2. Define Intervention Period
pre_period = [df.index[0], pd.to_datetime('${eventWindow[0]}')]
post_period = [pd.to_datetime('${eventWindow[0]}'), pd.to_datetime('${eventWindow[1]}')]
# 3. Run Bayesian Structural Time Series (BSTS)
# In Python, we use the Google CausalImpact library
ci = CausalImpact(df, pre_period, post_period)
# 4. Results
print(ci.summary())
ci.plot()`;
};