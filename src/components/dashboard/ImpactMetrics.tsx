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
      <div className="grid grid-cols-1 gap-6 opacity-20 transition-opacity duration-300">
        {[1, 2, 3].map((i) => (
          <div key={i} className="min-h-[220px] bg-accent/20 rounded-xl border border-dashed border-border" />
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
      title: "Traffic Lost",
      value: `${Math.max(0, totalLoss).toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      desc: "Estimated bits/s units",
      icon: Activity,
      color: "text-orange-500",
      accent: "bg-orange-500"
    },
    {
      title: "Model Validity",
      value: `${(rSquared * 100).toFixed(1)}%`,
      desc: isLowValidity ? "Poor donor correlation" : "Strong donor correlation",
      icon: isLowValidity ? AlertTriangle : CheckCircle2,
      color: isLowValidity ? "text-amber-500" : "text-emerald-500",
      accent: isLowValidity ? "bg-amber-500" : "bg-emerald-500"
    }
  ];
  return (
    <div className="grid grid-cols-1 gap-6 lg:gap-8">
      {dataCards.map((card, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: idx * 0.1, duration: 0.4 }}
        >
          <Card className="bg-card/40 backdrop-blur-md border-border overflow-hidden relative group hover:bg-card/60 transition-all duration-300 min-h-[220px] flex flex-col justify-between">
            <div className={`absolute top-0 left-0 w-1.5 h-full ${card.accent}`} />
            <CardHeader className="pb-4 pt-8 px-8">
              <CardTitle className="text-base font-bold uppercase tracking-[0.15em] text-muted-foreground flex items-center justify-between">
                <span>{card.title}</span>
                <card.icon className={`w-5 h-5 shrink-0 ${card.color} opacity-80`} />
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-10 px-8">
              <div className={`text-4xl lg:text-5xl font-bold font-mono tracking-tighter ${card.color} break-all`}>
                {card.value}
              </div>
              <p className="text-xs text-muted-foreground mt-4 uppercase font-bold tracking-widest leading-none opacity-70">
                {card.desc}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}