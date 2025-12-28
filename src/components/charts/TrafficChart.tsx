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
  const chartData = data.map((p, i) => {
    const synthPoint = results.syntheticSeries[i];
    const obs = (p[targetCountry] as number) || 0;
    const synth = synthPoint?.value ?? null;
    return {
      timestamp: p.timestamp,
      observed: obs,
      synthetic: synth,
      gap: synth !== null ? synth - obs : 0
    };
  });
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const obs = payload.find((p: any) => p.dataKey === 'observed')?.value;
      const synth = payload.find((p: any) => p.dataKey === 'synthetic')?.value;
      const gap = payload.find((p: any) => p.dataKey === 'gap')?.value;
      return (
        <div className="bg-background/95 backdrop-blur-md border border-border p-3 rounded-lg shadow-xl text-xs">
          <p className="font-bold mb-2 text-muted-foreground">
            {label ? format(new Date(label), 'MMM d, HH:mm') : 'N/A'}
          </p>
          <div className="space-y-1">
            <p className="flex justify-between gap-4">
              <span className="text-orange-500 font-medium">Observed:</span>
              <span className="font-mono">{typeof obs === 'number' ? obs.toFixed(2) : 'N/A'}</span>
            </p>
            {typeof synth === 'number' && (
              <p className="flex justify-between gap-4">
                <span className="text-blue-500 font-medium">Synthetic:</span>
                <span className="font-mono">{synth.toFixed(2)}</span>
              </p>
            )}
            {typeof gap === 'number' && (
              <p className="flex justify-between gap-4 border-t border-border mt-1 pt-1">
                <span className="text-foreground font-medium">Effect:</span>
                <span className={`font-mono ${gap > 0 ? 'text-destructive' : 'text-emerald-500'}`}>
                  {gap > 0 ? '-' : '+'}{Math.abs(gap).toFixed(2)}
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
            fillOpacity={0.08}
            stroke="hsl(var(--destructive))"
            strokeOpacity={0.4}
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
            animationDuration={800}
          />
          <Line
            type="monotone"
            dataKey="synthetic"
            stroke="#3B82F6"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
            name="Synthetic"
            animationDuration={1200}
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