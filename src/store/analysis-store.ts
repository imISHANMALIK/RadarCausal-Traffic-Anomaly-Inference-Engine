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
interface AnalysisResults {
  syntheticSeries: { timestamp: string; value: number }[];
  donorWeights: Record<string, number>;
  metrics: {
    totalLoss: number;
    pctChange: number;
    rSquared: number;
    classification: AnomalyClassification;
    confidence: number;
  } | null;
}
interface AnalysisState {
  data: TrafficPoint[];
  targetCountry: string;
  donorPool: string[];
  eventWindow: [string, string];
  isCodeExportOpen: boolean;
  history: HistoryItem[];
  results: AnalysisResults;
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
const INITIAL_RESULTS: AnalysisResults = {
  syntheticSeries: [],
  donorWeights: {},
  metrics: null,
};
let analysisDebounceTimer: NodeJS.Timeout | null = null;
export const useAnalysisStore = create<AnalysisState>()(
  persist(
    (set, get) => ({
      data: generateTrafficData(30),
      targetCountry: 'IR',
      donorPool: ['US', 'GB', 'FR', 'DE', 'BR', 'JP', 'IN', 'AU', 'CA'],
      eventWindow: getInitialEventWindow(),
      isCodeExportOpen: false,
      history: [],
      results: INITIAL_RESULTS,
      isLoading: false,
      setTargetCountry: (code) => {
        set({ targetCountry: code, results: INITIAL_RESULTS });
        get().runAnalysis();
      },
      setEventWindow: (window) => {
        set({ eventWindow: window, results: INITIAL_RESULTS });
        get().runAnalysis();
      },
      setCodeExportOpen: (open) => set({ isCodeExportOpen: open }),
      saveToHistory: () => {
        const { targetCountry, donorPool, eventWindow, results } = get();
        if (!results.metrics || results.syntheticSeries.length === 0) return;
        const newItem: HistoryItem = {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          targetCountry,
          donorPool,
          eventWindow,
          metrics: { ...results.metrics }
        };
        set((state) => ({ history: [newItem, ...state.history].slice(0, 20) }));
      },
      loadFromHistory: (item) => {
        set({
          targetCountry: item.targetCountry,
          donorPool: item.donorPool,
          eventWindow: item.eventWindow,
          results: INITIAL_RESULTS
        });
        get().runAnalysis();
      },
      runAnalysis: () => {
        const { data, targetCountry, donorPool, eventWindow, isLoading } = get();
        if (!data || data.length === 0) return;
        if (analysisDebounceTimer) clearTimeout(analysisDebounceTimer);
        analysisDebounceTimer = setTimeout(() => {
          set({ isLoading: true });
          try {
            const eventStart = new Date(eventWindow[0]).getTime();
            const eventEnd = new Date(eventWindow[1]).getTime();
            const prePeriod = data.filter(p => new Date(p.timestamp).getTime() < eventStart);
            if (prePeriod.length < 5) {
              set({ isLoading: false, results: INITIAL_RESULTS });
              return;
            }
            // Refined donor selection: ignore donors with zero variance
            const targetPre = prePeriod.map(p => (p[targetCountry] as number) || 0);
            const availableDonors = donorPool.filter(code => {
              if (code === targetCountry) return false;
              const values = prePeriod.map(p => (p[code] as number) || 0);
              const variance = values.reduce((acc, v) => acc + Math.pow(v - (values.reduce((a, b) => a + b, 0) / values.length), 2), 0);
              return variance > 0;
            });
            if (availableDonors.length === 0) {
              set({ isLoading: false, results: INITIAL_RESULTS });
              return;
            }
            const donorCorrelations = availableDonors
              .map(code => ({
                code,
                correlation: calculateCorrelation(targetPre, prePeriod.map(p => (p[code] as number) || 0))
              }))
              .sort((a, b) => b.correlation - a.correlation)
              .slice(0, 5);
            const activeDonors = donorCorrelations.map(d => d.code);
            const donorPreMatrix = activeDonors.map(d => prePeriod.map(p => (p[d] as number) || 0));
            const model = fitSyntheticControl(targetPre, donorPreMatrix, activeDonors);
            const syntheticSeries = data.map(p => {
              let val = model.intercept;
              activeDonors.forEach(d => { val += ((p[d] as number) || 0) * (model.weights[d] || 0); });
              return { timestamp: p.timestamp, value: Math.max(0, val) };
            });
            const eventActualPoints = data.filter(p => {
              const t = new Date(p.timestamp).getTime();
              return t >= eventStart && t <= eventEnd;
            });
            const actualVals = eventActualPoints.map(p => (p[targetCountry] as number) || 0);
            const synthVals = syntheticSeries.filter(p => {
              const t = new Date(p.timestamp).getTime();
              return t >= eventStart && t <= eventEnd;
            }).map(p => p.value);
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
            console.error("Analysis Engine Failure:", error);
            set({ isLoading: false, results: INITIAL_RESULTS });
          }
        }, 150);
      }
    }),
    {
      name: 'radar-causal-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        history: state.history,
        targetCountry: state.targetCountry,
        donorPool: state.donorPool,
        eventWindow: state.eventWindow,
        results: { ...INITIAL_RESULTS, donorWeights: state.results.donorWeights, metrics: state.results.metrics }
      })
    }
  )
);
export const generatePythonCode = (target: string, donors: string[], window: [string, string], actualWeights?: Record<string, number>) => {
  const topDonors = actualWeights
    ? Object.keys(actualWeights).sort((a, b) => actualWeights[b] - actualWeights[a]).slice(0, 5)
    : donors.slice(0, 5);
  return `"""
Generated by RadarCausal v1.1 - Autonomous Inference Engine
Methodology: Bayesian Structural Time Series (BSTS) / Synthetic Control
"""
import pandas as pd
from causalimpact import CausalImpact
# 1. Load Data
# Data should ideally be aligned by UTC to handle cross-timezone seasonality
data = {
    'timestamp': pd.date_range(start='2024-01-01', periods=100, freq='H'),
    'y': [100] * 100, # Target country: ${target}
    ${topDonors.map(d => `'${d}': [100] * 100`).join(',\n    ')} # Donor pool
}
df = pd.DataFrame(data).set_index('timestamp')
# 2. Define Intervention Window
# Pre-period is used to train the baseline; Post-period measures the divergence
pre_period = [df.index[0], pd.to_datetime('${window[0]}')]
post_period = [pd.to_datetime('${window[1]}')]
# 3. Model Initialization
# Python causalimpact uses Markov Chain Monte Carlo (MCMC) for robust CI calculation
ci = CausalImpact(df, pre_period, post_period)
# 4. Results & Reporting
print(ci.summary())
ci.plot()
print("Inference analysis successfully executed.")`;
};