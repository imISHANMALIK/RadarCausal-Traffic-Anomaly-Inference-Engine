import React from 'react';
import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
  Brush,
  Area,
} from 'recharts';
import { useAnalysisStore } from '@/store/analysis-store';
import { format } from 'date-fns';
export function TrafficChart() {
  const data = useAnalysisStore(s => s.data);
  const targetCountry = useAnalysisStore(s => s.targetCountry);
  const results = useAnalysisStore(s => s.results);
  const eventWindow = useAnalysisStore(s => s.eventWindow);
  const chartData = data.map((p, i) => ({
    timestamp: p.timestamp,
    observed: p[targetCountry],
    synthetic: results.syntheticSeries[i]?.value ?? null,
    gap: (results.syntheticSeries[i]?.value ?? 0) - (p[targetCountry] as number)
  }));
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background/95 backdrop-blur-md border border-border p-3 rounded-lg shadow-xl text-xs">
          <p className="font-bold mb-2 text-muted-foreground">
            {format(new Date(label), 'MMM d, HH:mm')}
          </p>
          <div className="space-y-1">
            <p className="flex justify-between gap-4">
              <span className="text-orange-500 font-medium">Observed:</span>
              <span className="font-mono">{payload[0].value.toFixed(2)}</span>
            </p>
            {payload[1] && (
              <p className="flex justify-between gap-4">
                <span className="text-blue-500 font-medium">Synthetic:</span>
                <span className="font-mono">{payload[1].value.toFixed(2)}</span>
              </p>
            )}
            {payload[1] && (
              <p className="flex justify-between gap-4 border-t border-border mt-1 pt-1">
                <span className="text-foreground font-medium">Effect:</span>
                <span className={`font-mono ${payload[2].value > 0 ? 'text-destructive' : 'text-emerald-500'}`}>
                  {payload[2].value > 0 ? '-' : '+'}{Math.abs(payload[2].value).toFixed(2)}
                </span>
              </p>
            )}
          </div>
        </div>
      );
    }
    return null;
  };
  return (
    <div className="w-full h-[500px] bg-card/50 rounded-xl border border-border p-4">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
          <XAxis 
            dataKey="timestamp" 
            tickFormatter={(val) => format(new Date(val), 'MMM d')}
            minTickGap={50}
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
          />
          <YAxis 
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            tickFormatter={(val) => val.toFixed(0)}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceArea 
            x1={eventWindow[0]} 
            x2={eventWindow[1]} 
            fill="hsl(var(--destructive))" 
            fillOpacity={0.05} 
            stroke="hsl(var(--destructive))"
            strokeOpacity={0.2}
            strokeDasharray="3 3"
          />
          <Area 
            type="monotone" 
            dataKey="gap" 
            fill="transparent" 
            stroke="transparent" 
            name="Gap"
          />
          <Line
            type="monotone"
            dataKey="observed"
            stroke="#F38020"
            strokeWidth={2.5}
            dot={false}
            name="Observed"
            animationDuration={1000}
          />
          <Line
            type="monotone"
            dataKey="synthetic"
            stroke="#3B82F6"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
            name="Synthetic (Counterfactual)"
            animationDuration={1500}
          />
          <Brush 
            dataKey="timestamp" 
            height={30} 
            stroke="hsl(var(--primary))"
            fill="hsl(var(--background))"
            tickFormatter={(val) => format(new Date(val), 'MMM d')}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}