import React from 'react';
import { useAnalysisStore } from '@/store/analysis-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingDown, CheckCircle2, Activity, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
export function ImpactMetrics() {
  const pctChange = useAnalysisStore(s => s.results.metrics?.pctChange);
  const totalLoss = useAnalysisStore(s => s.results.metrics?.totalLoss);
  const rSquared = useAnalysisStore(s => s.results.metrics?.rSquared);
  const hasMetrics = useAnalysisStore(s => !!s.results.metrics);
  if (!hasMetrics || pctChange === undefined || totalLoss === undefined || rSquared === undefined) {
    return (
      <div className="grid grid-cols-1 gap-6 opacity-20">
        {[1, 2, 3].map((i) => (
          <div key={i} className="min-h-[200px] bg-accent/20 rounded-3xl border border-dashed border-border" />
        ))}
      </div>
    );
  }
  const isLowValidity = rSquared < 0.7;
  const dataCards = [
    {
      title: "Causal Impact",
      value: `${(pctChange * 100).toFixed(1)}%`,
      desc: "Relative traffic change",
      icon: TrendingDown,
      color: pctChange < 0 ? "text-destructive" : "text-emerald-500",
      accent: pctChange < 0 ? "bg-destructive" : "bg-emerald-500"
    },
    {
      title: "Traffic Deficit",
      value: `${Math.max(0, totalLoss).toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      desc: "Estimated bits/s loss",
      icon: Activity,
      color: "text-orange-500",
      accent: "bg-orange-500"
    },
    {
      title: "Model Fit (R²)",
      value: `${(rSquared * 100).toFixed(1)}%`,
      desc: isLowValidity ? "Poor donor correlation" : "High predictive accuracy",
      icon: isLowValidity ? AlertTriangle : CheckCircle2,
      color: isLowValidity ? "text-amber-500" : "text-blue-500",
      accent: isLowValidity ? "bg-amber-500" : "bg-blue-500"
    }
  ];
  return (
    <div className="grid grid-cols-1 gap-6">
      {dataCards.map((card, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
          whileHover={{ scale: 1.02 }}
          className="cursor-default"
        >
          <Card className="bg-card/40 backdrop-blur-md border-border overflow-hidden relative group transition-all duration-300 min-h-[190px] flex flex-col justify-between rounded-3xl">
            <div className={`absolute top-0 left-0 w-1.5 h-full ${card.accent}`} />
            <CardHeader className="pb-2 pt-6 px-6">
              <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center justify-between">
                <span>{card.title}</span>
                <card.icon className={`w-4 h-4 shrink-0 ${card.color} opacity-80`} />
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-8 px-6">
              <div className={`text-4xl lg:text-5xl font-bold font-mono tracking-tighter ${card.color} break-all`}>
                {card.value}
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