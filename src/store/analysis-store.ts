import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { TrafficPoint, generateTrafficData } from '@/lib/mock-radar';
import { fitSyntheticControl, classifyAnomaly, AnomalyClassification, calculateCorrelation } from '@/lib/causal-math';
export interface HistoryItem {
  id: string;
  timestamp: string;
  targetCountry: string;
  donorPool: string[];
  eventWindow: [string, string];
  metrics: {
    totalLoss: number;
    pctChange: number;
    rSquared: number;
    classification: AnomalyClassification;
    confidence: number;
  };
}
interface AnalysisState {
  data: TrafficPoint[];
  targetCountry: string;
  donorPool: string[]; // This acts as the "Potential" pool
  eventWindow: [string, string];
  isCodeExportOpen: boolean;
  history: HistoryItem[];
  results: {
    syntheticSeries: { timestamp: string; value: number }[];
    donorWeights: Record<string, number>;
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
  saveToHistory: () => void;
  loadFromHistory: (item: HistoryItem) => void;
  runAnalysis: () => void;
}
const getInitialEventWindow = (): [string, string] => {
  const now = new Date();
  now.setMinutes(0, 0, 0);
  const start = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
  start.setMinutes(0, 0, 0);
  return [start.toISOString(), now.toISOString()];
};
export const useAnalysisStore = create<AnalysisState>()(
  persist(
    (set, get) => ({
      data: generateTrafficData(30),
      targetCountry: 'IR',
      donorPool: ['US', 'GB', 'FR', 'DE', 'BR', 'JP', 'IN', 'AU', 'CA'],
      eventWindow: getInitialEventWindow(),
      isCodeExportOpen: false,
      history: [],
      results: {
        syntheticSeries: [],
        donorWeights: {},
        metrics: null,
      },
      isLoading: false,
      setTargetCountry: (code) => set({
        targetCountry: code,
        results: { syntheticSeries: [], donorWeights: {}, metrics: null }
      }),
      setEventWindow: (window) => set({
        eventWindow: window,
        results: { syntheticSeries: [], donorWeights: {}, metrics: null }
      }),
      setCodeExportOpen: (open) => set({ isCodeExportOpen: open }),
      saveToHistory: () => {
        const { targetCountry, donorPool, eventWindow, results } = get();
        if (!results.metrics) return;
        const newItem: HistoryItem = {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          targetCountry,
          donorPool,
          eventWindow,
          metrics: { ...results.metrics }
        };
        set((state) => ({
          history: [newItem, ...state.history].slice(0, 20)
        }));
      },
      loadFromHistory: (item) => {
        set({
          targetCountry: item.targetCountry,
          donorPool: item.donorPool,
          eventWindow: item.eventWindow,
          results: { syntheticSeries: [], donorWeights: {}, metrics: null }
        });
      },
      runAnalysis: () => {
        const { data, targetCountry, donorPool, eventWindow } = get();
        set({ isLoading: true });
        setTimeout(() => {
          const eventStart = new Date(eventWindow[0]).getTime();
          const eventEnd = new Date(eventWindow[1]).getTime();
          const prePeriod = data.filter(p => new Date(p.timestamp).getTime() < eventStart);
          if (prePeriod.length < 10) {
            set({ isLoading: false });
            return;
          }
          const targetPre = prePeriod.map(p => (p[targetCountry] as number) || 0);
          // Phase 7: Autonomous Donor Intelligence
          // Rank all potential donors by correlation in the pre-period
          const donorCorrelations = donorPool
            .filter(code => code !== targetCountry)
            .map(code => ({
              code,
              correlation: calculateCorrelation(targetPre, prePeriod.map(p => (p[code] as number) || 0))
            }))
            .sort((a, b) => b.correlation - a.correlation)
            .slice(0, 5); // Select top 5 "Digital Twins"
          const activeDonors = donorCorrelations.map(d => d.code);
          const donorPreMatrix = activeDonors.map(d => prePeriod.map(p => (p[d] as number) || 0));
          if (targetPre.length === 0 || donorPreMatrix.length === 0) {
            set({ isLoading: false });
            return;
          }
          try {
            const model = fitSyntheticControl(targetPre, donorPreMatrix, activeDonors);
            const syntheticSeries = data.map(p => {
              let val = model.intercept;
              activeDonors.forEach(d => {
                val += ((p[d] as number) || 0) * (model.weights[d] || 0);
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
            const actualVals = eventActualPoints.map(p => (p[targetCountry] as number) || 0);
            const synthVals = eventSynthPoints.map(p => p.value);
            if (actualVals.length === 0) {
              set({ isLoading: false });
              return;
            }
            const { type: classification, confidence } = classifyAnomaly(actualVals, synthVals, model.prePeriodStdDev);
            const actualSum = actualVals.reduce((a, b) => a + b, 0);
            const synthSum = synthVals.reduce((a, b) => a + b, 0);
            set({
              results: {
                syntheticSeries,
                donorWeights: model.weights,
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
          } catch (error) {
            console.error("Analysis failed", error);
            set({ isLoading: false });
          }
        }, 600); // Slightly longer for the "Calculating" feel
      }
    }),
    {
      name: 'radar-causal-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        history: state.history,
        targetCountry: state.targetCountry,
        donorPool: state.donorPool,
        eventWindow: state.eventWindow
      })
    }
  )
);
export const generatePythonCode = (target: string, donors: string[], window: [string, string]) => {
  return `import pandas as pd
from causalimpact import CausalImpact
# 1. Load Radar Data
# Using Cloudflare Radar GraphQL API patterns
data = {
    'timestamp': pd.date_range(start='2024-01-01', periods=100, freq='H'),
    'y': [100] * 100, # Target: ${target}
    ${donors.map(d => `'${d}': [100] * 100`).join(',\n    ')}
}
df = pd.DataFrame(data).set_index('timestamp')
# 2. Define Intervention Period
pre_period = [df.index[0], pd.to_datetime('${window[0]}')]
post_period = [pd.to_datetime('${window[1]}')]
# 3. Run BSTS Model using CausalImpact
ci = CausalImpact(df, pre_period, post_period)
# 4. Summarize Results
print(ci.summary())
ci.plot()`;
};