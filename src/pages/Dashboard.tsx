import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ControlPanel } from '@/components/dashboard/ControlPanel';
import { TrafficChart } from '@/components/charts/TrafficChart';
import { ImpactMetrics } from '@/components/dashboard/ImpactMetrics';
import { EventControls } from '@/components/dashboard/EventControls';
import { CodeExport } from '@/components/dashboard/CodeExport';
import { useAnalysisStore } from '@/store/analysis-store';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Info, ShieldCheck, ShieldAlert, Sparkles, Save, Activity } from 'lucide-react';
import { toast } from 'sonner';
export function Dashboard() {
  const runAnalysis = useAnalysisStore(s => s.runAnalysis);
  const saveToHistory = useAnalysisStore(s => s.saveToHistory);
  // Primitive selectors for metrics to prevent object-reference render loops or hook errors
  const classification = useAnalysisStore(s => s.results.metrics?.classification);
  const confidence = useAnalysisStore(s => s.results.metrics?.confidence);
  const hasMetrics = useAnalysisStore(s => !!s.results.metrics);
  React.useEffect(() => {
    runAnalysis();
    // Only run on mount to initialize data
  }, [runAnalysis]);
  const handleSave = () => {
    saveToHistory();
    toast.success("Analysis saved to local history");
  };
  const getStatusIcon = (type: string) => {
    switch (type) {
      case 'Abrupt Outage': return <ShieldAlert className="w-3.5 h-3.5" />;
      case 'Recovering': return <Sparkles className="w-3.5 h-3.5" />;
      default: return <ShieldCheck className="w-3.5 h-3.5" />;
    }
  };
  const getStatusVariant = (type: string) => {
    if (type === 'Abrupt Outage') return 'destructive';
    if (type === 'Organic Shift') return 'outline';
    return 'secondary';
  };
  return (
    <AppLayout container>
      <div className="max-w-7xl mx-auto">
        <div className="space-y-8 lg:space-y-12">
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-border pb-8 animate-in slide-in-from-top-2 duration-500 ease-out">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="size-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                  <Activity className="size-5 text-orange-500" />
                </div>
                <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight text-foreground">
                  Inference Engine
                </h1>
                {classification && (
                  <Badge variant={getStatusVariant(classification)} className="gap-1.5 py-1 px-3 shadow-sm border-none">
                    {getStatusIcon(classification)}
                    <span className="font-bold text-[11px] uppercase tracking-wide">{classification}</span>
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground text-sm md:text-base max-w-2xl text-pretty leading-relaxed">
                Quantifying internet outages through counterfactual analysis. Select a region and window to calculate the traffic deficit.
              </p>
            </div>
            {hasMetrics && confidence !== undefined && (
              <div className="flex items-center gap-6 bg-accent/10 p-2 pl-4 rounded-2xl border border-border/50">
                <div className="text-right border-r border-border/50 pr-4">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-[0.2em] mb-0.5">Model Confidence</p>
                  <p className="text-2xl font-mono font-bold text-emerald-500 leading-none">{confidence.toFixed(1)}%</p>
                </div>
                <Button variant="default" size="sm" onClick={handleSave} className="gap-2 h-10 px-4 rounded-xl shadow-lg shadow-primary/10">
                  <Save className="size-4" /> Save Report
                </Button>
              </div>
            )}
          </header>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-8 space-y-8">
              <ControlPanel />
              <div className="rounded-2xl overflow-hidden border border-border shadow-soft bg-card/30 p-2">
                <TrafficChart />
              </div>
            </div>
            <div className="lg:col-span-4 space-y-6">
              <div className="sticky top-6 space-y-6">
                <EventControls />
                <ImpactMetrics />
                <Alert className="bg-blue-500/5 border-blue-500/10 rounded-2xl py-5 px-6">
                  <Info className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div className="ml-2">
                    <AlertTitle className="text-sm font-bold text-blue-500 uppercase tracking-widest mb-2">Technical Guidance</AlertTitle>
                    <AlertDescription className="text-xs text-muted-foreground/90 leading-relaxed font-medium">
                      The <span className="text-blue-500 font-bold">dashed blue line</span> projects the traffic trajectory as if no intervention occurred.
                      Significant deviation indicates a quantifiable event with causal significance.
                    </AlertDescription>
                  </div>
                </Alert>
              </div>
            </div>
          </div>
          <CodeExport />
        </div>
      </div>
    </AppLayout>
  );
}