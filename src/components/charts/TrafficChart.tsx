import React, { useMemo } from 'react';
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
import { format, isValid } from 'date-fns';
export function TrafficChart() {
  const data = useAnalysisStore(s => s.data);
  const targetCountry = useAnalysisStore(s => s.targetCountry);
  const syntheticSeries = useAnalysisStore(s => s.results.syntheticSeries);
  const eventWindow = useAnalysisStore(s => s.eventWindow);
  const chartData = useMemo(() => {
    return data.map((p, i) => {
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
  }, [data, targetCountry, syntheticSeries]);
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const obs = payload.find((p: any) => p.dataKey === 'observed')?.value;
      const synth = payload.find((p: any) => p.dataKey === 'synthetic')?.value;
      const gap = payload.find((p: any) => p.dataKey === 'gap')?.value;
      const dateLabel = label && isValid(new Date(label))
        ? format(new Date(label), 'MMM d, HH:mm')
        : 'Invalid Date';
      return (
        <div className="bg-background/95 backdrop-blur-md border border-border p-4 rounded-xl shadow-2xl text-sm min-w-[200px]">
          <div className="font-bold mb-3 text-muted-foreground border-b border-border pb-2">
            {dateLabel}
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-orange-500" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Actual</span>
              </span>
              <span className="font-mono font-bold">{typeof obs === 'number' ? obs.toFixed(2) : 'N/A'}</span>
            </div>
            {typeof synth === 'number' && (
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-blue-500" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Projected</span>
                </span>
                <span className="font-mono font-bold">{synth.toFixed(2)}</span>
              </div>
            )}
            {typeof gap === 'number' && (
              <div className="flex justify-between items-center border-t border-border mt-2 pt-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-foreground">Net Effect</span>
                <span className={`font-mono font-bold ${gap > 0 ? 'text-destructive' : 'text-emerald-500'}`}>
                  {gap > 0 ? '-' : '+'}{Math.abs(gap).toFixed(2)}
                </span>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };
  const axisFormatter = (val: string) => {
    const d = new Date(val);
    return isValid(d) ? format(d, 'MMM d') : '';
  };
  const yAxisFormatter = (val: number) => {
    if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `${(val / 1000).toFixed(1)}K`;
    return val.toFixed(0);
  };
  return (
    <div className="w-full h-full min-h-[500px] bg-card/50 rounded-xl border border-border p-6 shadow-inner relative">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
          <XAxis
            dataKey="timestamp"
            tickFormatter={axisFormatter}
            minTickGap={60}
            stroke="hsl(var(--muted-foreground))"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="hsl(var(--muted-foreground))"
            fontSize={11}
            tickFormatter={yAxisFormatter}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'hsl(var(--muted))', strokeWidth: 1 }} />
          <ReferenceArea
            x1={eventWindow[0]}
            x2={eventWindow[1]}
            fill="hsl(var(--destructive))"
            fillOpacity={0.03}
            stroke="hsl(var(--destructive))"
            strokeOpacity={0.15}
            strokeDasharray="3 3"
            ifOverflow="extendDomain"
          />
          <Area
            type="monotone"
            dataKey="gap"
            fill="transparent"
            stroke="transparent"
            name="Gap"
            isAnimationActive={false}
          />
          {/* Observed Glow */}
          <Line
            type="monotone"
            dataKey="observed"
            stroke="#F38020"
            strokeWidth={8}
            strokeOpacity={0.1}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="observed"
            stroke="#F38020"
            strokeWidth={3}
            dot={false}
            name="Observed"
            animationDuration={800}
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
            animationDuration={1200}
            activeDot={{ r: 4, fill: '#3B82F6', strokeWidth: 0 }}
          />
          <Brush
            dataKey="timestamp"
            height={40}
            stroke="hsl(var(--primary))"
            fill="hsl(var(--background))"
            tickFormatter={axisFormatter}
            travellerWidth={10}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}