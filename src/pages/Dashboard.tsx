import React, { useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ControlPanel } from '@/components/dashboard/ControlPanel';
import { TrafficChart } from '@/components/charts/TrafficChart';
import { ImpactMetrics } from '@/components/dashboard/ImpactMetrics';
import { useAnalysisStore } from '@/store/analysis-store';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info } from 'lucide-react';
export function Dashboard() {
  const runAnalysis = useAnalysisStore(s => s.runAnalysis);
  useEffect(() => {
    runAnalysis();
  }, []);
  return (
    <AppLayout container>
      <div className="space-y-8">
        <header className="space-y-2">
          <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white">R</div>
            Traffic Anomaly Inference
          </h1>
          <p className="text-muted-foreground text-sm max-w-2xl">
            Detect and quantify internet outages using Synthetic Control Methods. 
            We construct a counterfactual baseline from a pool of donor countries to measure the exact impact of local network events.
          </p>
        </header>
        <ControlPanel />
        <div className="grid grid-cols-1 gap-6">
          <TrafficChart />
          <ImpactMetrics />
          <Alert className="bg-blue-500/5 border-blue-500/20">
            <Info className="h-4 w-4 text-blue-500" />
            <AlertTitle className="text-sm font-semibold text-blue-500">Methodology Note</AlertTitle>
            <AlertDescription className="text-xs text-muted-foreground">
              This engine uses a Synthetic Control Method (SCM) to find the best linear combination of unaffected 'donor' regions 
              that mimics the target region's behavior during a pre-event training period. The delta during the highlighted 
              event window represents the quantified causal impact.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </AppLayout>
  );
}