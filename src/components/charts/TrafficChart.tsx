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
  const syntheticSeries = useAnalysisStore(s => s.results.syntheticSeries);
  const eventWindow = useAnalysisStore(s => s.eventWindow);
  const chartData = data.map((p, i) => {
    const synthPoint = syntheticSeries[i];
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
        <div className="bg-background/95 backdrop-blur-md border border-border p-4 rounded-xl shadow-2xl text-sm min-w-[180px]">
          <p className="font-bold mb-3 text-muted-foreground border-b border-border pb-2">
            {label ? format(new Date(label), 'MMM d, HH:mm') : 'N/A'}
          </p>
          <div className="space-y-2">
            <p className="flex justify-between gap-6">
              <span className="text-orange-500 font-bold uppercase text-[10px] tracking-wider">Observed</span>
              <span className="font-mono font-bold">{typeof obs === 'number' ? obs.toFixed(2) : 'N/A'}</span>
            </p>
            {typeof synth === 'number' && (
              <p className="flex justify-between gap-6">
                <span className="text-blue-500 font-bold uppercase text-[10px] tracking-wider">Synthetic</span>
                <span className="font-mono font-bold">{synth.toFixed(2)}</span>
              </p>
            )}
            {typeof gap === 'number' && (
              <p className="flex justify-between gap-6 border-t border-border mt-2 pt-2">
                <span className="text-foreground font-bold uppercase text-[10px] tracking-wider">Effect</span>
                <span className={`font-mono font-bold ${gap > 0 ? 'text-destructive' : 'text-emerald-500'}`}>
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
    <div className="w-full h-[600px] bg-card/50 rounded-xl border border-border p-6 shadow-inner">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
          <XAxis
            dataKey="timestamp"
            tickFormatter={(val) => format(new Date(val), 'MMM d')}
            minTickGap={60}
            stroke="hsl(var(--muted-foreground))"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="hsl(var(--muted-foreground))"
            fontSize={11}
            tickFormatter={(val) => val.toFixed(0)}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'hsl(var(--muted))', strokeWidth: 1 }} />
          <ReferenceArea
            x1={eventWindow[0]}
            x2={eventWindow[1]}
            fill="hsl(var(--destructive))"
            fillOpacity={0.05}
            stroke="hsl(var(--destructive))"
            strokeOpacity={0.2}
            strokeDasharray="4 4"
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
            strokeWidth={3}
            dot={false}
            name="Observed"
            animationDuration={1000}
            activeDot={{ r: 6, fill: '#F38020', strokeWidth: 0 }}
          />
          <Line
            type="monotone"
            dataKey="synthetic"
            stroke="#3B82F6"
            strokeWidth={2}
            strokeDasharray="6 4"
            dot={false}
            name="Synthetic"
            animationDuration={1500}
            activeDot={{ r: 4, fill: '#3B82F6', strokeWidth: 0 }}
          />
          <Brush
            dataKey="timestamp"
            height={40}
            stroke="hsl(var(--primary))"
            fill="hsl(var(--background))"
            tickFormatter={(val) => format(new Date(val), 'MMM d')}
            travellerWidth={10}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}