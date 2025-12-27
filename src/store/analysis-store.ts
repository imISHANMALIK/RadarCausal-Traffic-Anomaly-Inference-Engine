import { create } from 'zustand';
import { TrafficPoint, generateTrafficData } from '@/lib/mock-radar';
import { fitSyntheticControl, RegressionResult } from '@/lib/causal-math';
interface AnalysisState {
  data: TrafficPoint[];
  targetCountry: string;
  donorPool: string[];
  eventWindow: [string, string]; // ISO strings
  results: {
    syntheticSeries: { timestamp: string; value: number }[];
    metrics: {
      totalLoss: number;
      pctChange: number;
      rSquared: number;
    } | null;
  };
  isLoading: boolean;
  // Actions
  setTargetCountry: (code: string) => void;
  setEventWindow: (window: [string, string]) => void;
  runAnalysis: () => void;
}
export const useAnalysisStore = create<AnalysisState>((set, get) => ({
  data: generateTrafficData(30),
  targetCountry: 'IR',
  donorPool: ['US', 'GB', 'FR', 'DE', 'BR', 'JP', 'IN', 'AU', 'CA'],
  eventWindow: [
    new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    new Date().toISOString()
  ],
  results: {
    syntheticSeries: [],
    metrics: null,
  },
  isLoading: false,
  setTargetCountry: (code) => set({ targetCountry: code }),
  setEventWindow: (window) => set({ eventWindow: window }),
  runAnalysis: () => {
    const { data, targetCountry, donorPool, eventWindow } = get();
    set({ isLoading: true });
    setTimeout(() => {
      const eventStart = new Date(eventWindow[0]).getTime();
      const eventEnd = new Date(eventWindow[1]).getTime();
      const prePeriod = data.filter(p => new Date(p.timestamp).getTime() < eventStart);
      const fullPeriod = data;
      const targetPre = prePeriod.map(p => p[targetCountry] as number);
      const donorPreMatrix = donorPool.map(d => prePeriod.map(p => p[d] as number));
      // Fit model on pre-period
      const model = fitSyntheticControl(targetPre, donorPreMatrix, donorPool);
      // Predict full period
      const syntheticSeries = fullPeriod.map(p => {
        let val = model.intercept;
        donorPool.forEach(d => {
          val += (p[d] as number) * model.weights[d];
        });
        return { timestamp: p.timestamp, value: Math.max(0, val) };
      });
      // Calculate Metrics for event window
      const eventActual = data.filter(p => {
        const t = new Date(p.timestamp).getTime();
        return t >= eventStart && t <= eventEnd;
      });
      const eventSynthetic = syntheticSeries.filter(p => {
        const t = new Date(p.timestamp).getTime();
        return t >= eventStart && t <= eventEnd;
      });
      let actualSum = 0;
      let synthSum = 0;
      eventActual.forEach((p, i) => {
        actualSum += (p[targetCountry] as number);
        synthSum += eventSynthetic[i].value;
      });
      const totalLoss = Math.max(0, synthSum - actualSum);
      const pctChange = synthSum > 0 ? (actualSum - synthSum) / synthSum : 0;
      set({
        results: {
          syntheticSeries,
          metrics: {
            totalLoss,
            pctChange,
            rSquared: model.rSquared
          }
        },
        isLoading: false
      });
    }, 600);
  }
}));