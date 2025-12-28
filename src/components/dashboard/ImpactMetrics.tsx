import React from 'react';
import { useAnalysisStore } from '@/store/analysis-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingDown, CheckCircle2, Activity, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
export function ImpactMetrics() {
  const results = useAnalysisStore(s => s.results);
  const metrics = results.metrics;
  if (!metrics) return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 xl:gap-8 opacity-20 transition-opacity duration-300">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-32 bg-accent/20 rounded-xl border border-dashed border-border" />
      ))}
    </div>
  );
  const isLowValidity = metrics.rSquared < 0.7;
  const dataCards = [
    {
      title: "Causal Impact",
      value: `${(metrics.pctChange * 100).toFixed(1)}%`,
      desc: "Relative traffic change",
      icon: TrendingDown,
      color: metrics.pctChange < 0 ? "text-destructive" : "text-emerald-500",
      accent: metrics.pctChange < 0 ? "bg-destructive" : "bg-emerald-500"
    },
    {
      title: "Traffic Lost",
      value: `${Math.max(0, metrics.totalLoss).toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      desc: "Estimated bits/s units",
      icon: Activity,
      color: "text-orange-500",
      accent: "bg-orange-500"
    },
    {
      title: "Model Validity",
      value: `${(metrics.rSquared * 100).toFixed(1)}%`,
      desc: isLowValidity ? "Poor donor correlation" : "Strong donor correlation",
      icon: isLowValidity ? AlertTriangle : CheckCircle2,
      color: isLowValidity ? "text-amber-500" : "text-emerald-500",
      accent: isLowValidity ? "bg-amber-500" : "bg-emerald-500"
    }
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 xl:gap-8">
      {dataCards.map((card, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1, duration: 0.4 }}
        >
          <Card className="bg-card/40 backdrop-blur-sm border-border overflow-hidden relative group hover:bg-card/60 transition-all duration-300 h-full">
            <div className={`absolute top-0 left-0 w-1 h-full ${card.accent}`} />
            <CardHeader className="pb-4 pt-6 px-6">
              <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center justify-between">
                <span className="truncate mr-2">{card.title}</span>
                <card.icon className={`w-4 h-4 shrink-0 ${card.color} opacity-80`} />
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-6 px-6">
              <div className={`text-2xl sm:text-2xl lg:text-3xl font-bold font-mono tracking-tighter ${card.color} truncate`}>
                {card.value}
              </div>
              <p className="text-[10px] text-muted-foreground mt-1.5 uppercase font-bold tracking-tight leading-none opacity-70">
                {card.desc}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}