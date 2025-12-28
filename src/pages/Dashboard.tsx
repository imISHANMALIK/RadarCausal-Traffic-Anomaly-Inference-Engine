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
import { motion, AnimatePresence } from 'framer-motion';
export function Dashboard() {
  const runAnalysis = useAnalysisStore(s => s.runAnalysis);
  const saveToHistory = useAnalysisStore(s => s.saveToHistory);
  const isLoading = useAnalysisStore(s => s.isLoading);
  const metrics = useAnalysisStore(s => s.results.metrics);
  const targetCountry = useAnalysisStore(s => s.targetCountry);
  const hasMetrics = !!metrics;
  const classification = metrics?.classification;
  const confidence = metrics?.confidence ?? 0;
  React.useEffect(() => {
    runAnalysis();
  }, [runAnalysis]);
  const handleSave = () => {
    saveToHistory();
    toast.success(`Analysis report for ${targetCountry} saved to history`);
  };
  const getStatusIcon = (type: string) => {
    switch (type) {
      case 'Abrupt Outage': return <ShieldAlert className="w-3.5 h-3.5" />;
      case 'Recovering': return <Sparkles className="w-3.5 h-3.5" />;
      default: return <ShieldCheck className="w-3.5 h-3.5" />;
    }
  };
  const getStatusVariant = (type: string): "destructive" | "outline" | "secondary" => {
    if (type === 'Abrupt Outage') return 'destructive';
    if (type === 'Organic Shift') return 'outline';
    return 'secondary';
  };
  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <div className="space-y-12 md:space-y-16">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 border-b border-border pb-12">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="size-12 rounded-2xl bg-orange-500/10 flex items-center justify-center shadow-inner">
                    <Activity className="size-6 text-orange-500" />
                  </div>
                  <h1 className="text-4xl md:text-5xl font-display font-bold tracking-tight text-foreground">
                    Inference Engine
                  </h1>
                  {classification && (
                    <Badge variant={getStatusVariant(classification)} className="gap-2 py-1.5 px-4 shadow-sm border-none rounded-full">
                      {getStatusIcon(classification)}
                      <span className="font-bold text-[12px] uppercase tracking-wider">{classification}</span>
                    </Badge>
                  )}
                </div>
                <p className="text-muted-foreground text-base md:text-lg max-w-2xl text-pretty leading-relaxed font-medium">
                  Autonomous causal inference for Cloudflare Radar. Quantifying traffic deficits by constructing high-precision counterfactual baselines.
                </p>
              </div>
              {hasMetrics && (
                <div className="flex items-center gap-8 bg-accent/5 p-3 pl-6 rounded-3xl border border-border/50 shadow-soft backdrop-blur-sm">
                  <div className="text-right border-r border-border/50 pr-6">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-[0.25em] mb-1">Model Confidence</p>
                    <p className={`text-3xl font-mono font-bold leading-none ${confidence > 90 ? 'text-emerald-500' : confidence < 70 ? 'text-amber-500' : 'text-blue-500'}`}>
                      {confidence.toFixed(1)}%
                    </p>
                  </div>
                  <Button variant="default" size="lg" onClick={handleSave} className="gap-2 h-12 px-6 rounded-2xl shadow-xl shadow-primary/10 font-bold">
                    <Save className="size-5" /> Save Analysis
                  </Button>
                </div>
              )}
            </header>
            <motion.div 
              layout 
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14"
            >
              <div className="lg:col-span-8 space-y-10 relative">
                <AnimatePresence>
                  {isLoading && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 bg-background/60 backdrop-blur-xl z-20 flex items-center justify-center rounded-3xl border border-border/20"
                    >
                      <div className="bg-card px-10 py-5 rounded-full border border-border shadow-2xl flex items-center gap-4">
                        <div className="h-5 w-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Optimizing Model...</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <ControlPanel />
                <div className="rounded-3xl overflow-hidden border border-border shadow-soft bg-card/30 p-2 group hover:border-orange-500/20 transition-all duration-500">
                  <TrafficChart />
                </div>
                <ImpactMetrics />
              </div>
              <div className="lg:col-span-4 space-y-10">
                <div className="sticky top-10 space-y-10">
                  <EventControls />
                  <Alert className="bg-blue-500/5 border-blue-500/10 rounded-3xl py-6 px-8 shadow-sm">
                    <Info className="h-6 w-6 text-blue-500 mt-0.5" />
                    <div className="ml-3">
                      <AlertTitle className="text-[11px] font-bold text-blue-500 uppercase tracking-widest mb-3">Model Guidance</AlertTitle>
                      <AlertDescription className="text-sm text-muted-foreground/90 leading-relaxed font-medium text-pretty">
                        The <span className="text-blue-500 font-bold border-b border-blue-500/30">dashed baseline</span> represents the counterfactual projection.
                        Weights are automatically optimized to minimize pre-event residuals using Synthetic Control.
                      </AlertDescription>
                    </div>
                  </Alert>
                </div>
              </div>
            </motion.div>
            <CodeExport />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}