import React from 'react';
import { useAnalysisStore } from '@/store/analysis-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingDown, CheckCircle2, Activity, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
interface ImpactMetricsProps {
  layout?: 'grid' | 'stack';
}
export function ImpactMetrics({ layout = 'stack' }: ImpactMetricsProps) {
  const metrics = useAnalysisStore(s => s.results.metrics);
  const isLoading = useAnalysisStore(s => s.isLoading);
  if (isLoading || !metrics) {
    return (
      <div className={cn(
        "gap-6",
        layout === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "flex flex-col"
      )}>
        {[1, 2, 3].map((i) => (
          <div key={i} className="min-h-[160px] bg-accent/20 rounded-2xl border border-dashed border-border animate-pulse" />
        ))}
      </div>
    );
  }
  const { pctChange, totalLoss, rSquared } = metrics;
  const isLowValidity = (rSquared ?? 0) < 0.7;
  const isHighAccuracy = (rSquared ?? 0) > 0.92;
  const formatter = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
    useGrouping: true,
  });
  const dataCards = [
    {
      title: "Causal Impact",
      value: `${((pctChange ?? 0) * 100).toFixed(1)}%`,
      desc: "Relative traffic change",
      icon: TrendingDown,
      color: (pctChange ?? 0) < 0 ? "text-destructive" : "text-emerald-500",
      accent: (pctChange ?? 0) < 0 ? "bg-destructive" : "bg-emerald-500"
    },
    {
      title: "Traffic Deficit",
      value: formatter.format(Math.max(0, totalLoss ?? 0)),
      desc: "Estimated bits/s loss",
      icon: Activity,
      color: "text-orange-500",
      accent: "bg-orange-500"
    },
    {
      title: "Model Fit (R²)",
      value: `${((rSquared ?? 0) * 100).toFixed(1)}%`,
      desc: isLowValidity ? "Poor donor correlation" : "High predictive accuracy",
      icon: isLowValidity ? AlertTriangle : CheckCircle2,
      color: isLowValidity ? "text-amber-500" : "text-blue-500",
      accent: isLowValidity ? "bg-amber-500" : "bg-blue-500",
      glow: isHighAccuracy
    }
  ];
  return (
    <div className={cn(
      "gap-6",
      layout === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "flex flex-col"
    )}>
      {dataCards.map((card, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.05, duration: 0.3 }}
          className="cursor-default"
        >
          <Card className={cn(
            "bg-card/40 backdrop-blur-md border-border overflow-hidden relative group transition-all duration-500 flex flex-col justify-between rounded-2xl p-6",
            card.glow && "shadow-[0_0_40px_-10px_rgba(59,130,246,0.3)] border-blue-500/20"
          )}>
            <div className={cn("absolute top-0 left-0 w-1 h-full", card.accent)} />
            <CardHeader className="p-0 mb-3">
              <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center justify-between">
                <span>{card.title}</span>
                <card.icon className={cn("w-4 h-4 shrink-0 opacity-80", card.color)} />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className={cn("text-xl md:text-2xl font-bold font-mono tracking-tighter", card.color)}>
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  {card.value}
                </motion.span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-3 uppercase font-bold tracking-widest opacity-70 leading-relaxed">
                {card.desc}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}