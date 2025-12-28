import React, { useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ControlPanel } from '@/components/dashboard/ControlPanel';
import { TrafficChart } from '@/components/charts/TrafficChart';
import { ImpactMetrics } from '@/components/dashboard/ImpactMetrics';
import { EventControls } from '@/components/dashboard/EventControls';
import { CodeExport } from '@/components/dashboard/CodeExport';
import { useAnalysisStore } from '@/store/analysis-store';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Info, ShieldCheck, ShieldAlert, Sparkles } from 'lucide-react';
export function Dashboard() {
  const runAnalysis = useAnalysisStore(s => s.runAnalysis);
  const metrics = useAnalysisStore(s => s.results.metrics);
  useEffect(() => {
    runAnalysis();
  }, [runAnalysis]);
  const getStatusIcon = (type: string) => {
    switch (type) {
      case 'Abrupt Outage': return <ShieldAlert className="w-4 h-4" />;
      case 'Recovering': return <Sparkles className="w-4 h-4" />;
      default: return <ShieldCheck className="w-4 h-4" />;
    }
  };
  const getStatusVariant = (type: string) => {
    if (type === 'Abrupt Outage') return 'destructive';
    if (type === 'Organic Shift') return 'outline';
    return 'secondary';
  };
  return (
    <AppLayout container>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12 space-y-8">
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-display font-bold text-foreground">
                  Traffic Anomaly Inference
                </h1>
                {metrics && (
                  <Badge variant={getStatusVariant(metrics.classification)} className="gap-1.5 py-1">
                    {getStatusIcon(metrics.classification)}
                    {metrics.classification}
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground text-sm max-w-2xl">
                Real-time causal inference engine. Quantifying the impact of network events using counterfactual synthetic controls.
              </p>
            </div>
            {metrics && (
              <div className="text-right hidden md:block">
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Inference Confidence</p>
                <p className="text-2xl font-mono font-bold text-emerald-500">{metrics.confidence.toFixed(1)}%</p>
              </div>
            )}
          </header>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <ControlPanel />
              <TrafficChart />
            </div>
            <div className="space-y-6">
              <EventControls />
              <ImpactMetrics />
              <Alert className="bg-blue-500/5 border-blue-500/20">
                <Info className="h-4 w-4 text-blue-500" />
                <AlertTitle className="text-sm font-semibold text-blue-500">How to read this</AlertTitle>
                <AlertDescription className="text-xs text-muted-foreground leading-relaxed">
                  The dashed blue line is the "Synthetic Counterfactual". 
                  The gap between it and the orange line is the measured 
                  causal impact.
                </AlertDescription>
              </Alert>
            </div>
          </div>
          <CodeExport />
        </div>
      </div>
    </AppLayout>
  );
}