import React from 'react';
import { useAnalysisStore } from '@/store/analysis-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingDown, CheckCircle2, Activity, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
export function ImpactMetrics() {
  const metrics = useAnalysisStore(s => s.results.metrics);
  const isLoading = useAnalysisStore(s => s.isLoading);
  const pctChange = metrics?.pctChange;
  const totalLoss = metrics?.totalLoss;
  const rSquared = metrics?.rSquared;
  if (isLoading || !metrics) {
    return (
      <div className="grid grid-cols-1 gap-8 opacity-20">
        {[1, 2, 3].map((i) => (
          <div key={i} className="min-h-[190px] bg-accent/20 rounded-3xl border border-dashed border-border animate-pulse" />
        ))}
      </div>
    );
  }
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
    <div className="grid grid-cols-1 gap-8">
      {dataCards.map((card, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1, duration: 0.4 }}
          whileHover={{ scale: 1.02 }}
          className="cursor-default"
        >
          <Card className={cn(
            "bg-card/40 backdrop-blur-md border-border overflow-hidden relative group transition-all duration-500 min-h-[190px] flex flex-col justify-between rounded-3xl",
            card.glow && "shadow-[0_0_30px_-10px_rgba(59,130,246,0.3)] border-blue-500/20"
          )}>
            <div className={cn("absolute top-0 left-0 w-1.5 h-full", card.accent)} />
            <CardHeader className="pb-2 pt-6 px-6">
              <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center justify-between">
                <span>{card.title}</span>
                <card.icon className={cn("w-4 h-4 shrink-0 opacity-80", card.color)} />
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-8 px-6">
              <div className={cn("text-4xl lg:text-5xl font-bold font-mono tracking-tighter break-all", card.color)}>
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1 }}
                >
                  {card.value}
                </motion.span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-3 uppercase font-bold tracking-widest opacity-70">
                {card.desc}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}