import React from 'react';
import { useAnalysisStore } from '@/store/analysis-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingDown, CheckCircle2, Activity, AlertTriangle } from 'lucide-react';
export function ImpactMetrics() {
  const results = useAnalysisStore(s => s.results);
  const metrics = results.metrics;
  if (!metrics) return null;
  const isLowValidity = metrics.rSquared < 0.7;
  const dataCards = [
    {
      title: "Causal Impact",
      value: `${(metrics.pctChange * 100).toFixed(1)}%`,
      desc: "Relative traffic change",
      icon: TrendingDown,
      color: metrics.pctChange < 0 ? "text-destructive" : "text-emerald-500"
    },
    {
      title: "Traffic Lost",
      value: `${Math.max(0, metrics.totalLoss).toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      desc: "Estimated bits/s units",
      icon: Activity,
      color: "text-orange-500"
    },
    {
      title: "Model Validity",
      value: `${(metrics.rSquared * 100).toFixed(1)}%`,
      desc: isLowValidity ? "Poor donor correlation" : "Strong donor correlation",
      icon: isLowValidity ? AlertTriangle : CheckCircle2,
      color: isLowValidity ? "text-amber-500" : "text-emerald-500"
    }
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 xl:gap-8">
      {dataCards.map((card, idx) => (
        <Card key={idx} className="bg-card/40 border-border overflow-hidden relative group hover:bg-card/60 transition-all duration-300">
          <div className={`absolute top-0 left-0 w-1.5 h-full ${card.color.replace('text', 'bg')}`} />
          <CardHeader className="pb-4 pt-8 px-8">
            <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center justify-between">
              <span className="truncate mr-2">{card.title}</span>
              <card.icon className={`w-5 h-5 shrink-0 ${card.color}`} />
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-8 px-8">
            <div className={`text-2xl sm:text-3xl xl:text-4xl font-bold font-mono tracking-tight ${card.color} truncate`}>
              {card.value}
            </div>
            <p className="text-[11px] text-muted-foreground mt-2 uppercase font-semibold tracking-tighter leading-none opacity-80">
              {card.desc}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}