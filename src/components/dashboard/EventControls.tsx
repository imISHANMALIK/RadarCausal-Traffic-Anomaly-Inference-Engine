import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useAnalysisStore } from '@/store/analysis-store';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { CalendarDays, Zap, Clock } from 'lucide-react';
import { format, subHours } from 'date-fns';
export function EventControls() {
  const data = useAnalysisStore(s => s.data);
  const eventWindow = useAnalysisStore(s => s.eventWindow);
  const setEventWindow = useAnalysisStore(s => s.setEventWindow);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const findClosestIndex = useCallback((timestamp: string) => {
    if (!data || data.length === 0) return 0;
    const target = new Date(timestamp).getTime();
    let closest = 0;
    let minDiff = Infinity;
    for (let i = 0; i < data.length; i++) {
      const diff = Math.abs(new Date(data[i].timestamp).getTime() - target);
      if (diff < minDiff) {
        minDiff = diff;
        closest = i;
      }
    }
    return closest;
  }, [data]);
  const [localRange, setLocalRange] = useState<number[]>([
    findClosestIndex(eventWindow[0]),
    findClosestIndex(eventWindow[1])
  ]);
  // Sync local range when store changes (e.g., from history)
  useEffect(() => {
    const startIdx = findClosestIndex(eventWindow[0]);
    const endIdx = findClosestIndex(eventWindow[1]);
    setLocalRange([startIdx, endIdx]);
  }, [eventWindow, findClosestIndex]);
  const handleSliderChange = (values: number[]) => {
    setLocalRange(values);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      const start = data[values[0]]?.timestamp;
      const end = data[values[1]]?.timestamp;
      if (start && end) {
        setEventWindow([start, end]);
      }
    }, 150);
  };
  const quickSelect = (hours: number) => {
    if (!data || data.length === 0) return;
    const lastPoint = data[data.length - 1];
    const end = new Date(lastPoint.timestamp);
    const start = subHours(end, hours);
    setEventWindow([start.toISOString(), end.toISOString()]);
  };
  return (
    <div className="space-y-6 p-6 bg-card/50 rounded-xl border border-border shadow-sm">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          <CalendarDays className="w-3 h-3" /> Event Window
        </Label>
        <TooltipProvider>
          <div className="flex gap-1.5">
            {[
              { h: 24, l: '24H' },
              { h: 72, l: '72H' },
              { h: 168, l: '1W' }
            ].map(opt => (
              <Tooltip key={opt.l}>
                <TooltipTrigger asChild>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="text-[10px] h-7 px-2.5 bg-accent/20 hover:bg-accent/40 font-bold transition-colors"
                    onClick={() => quickSelect(opt.h)}
                  >
                    {opt.l}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-[10px]">Analyze last {opt.l}</p>
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </TooltipProvider>
      </div>
      <div className="px-1 py-4 relative">
        <Slider
          value={localRange}
          max={Math.max(0, data.length - 1)}
          step={1}
          minStepsBetweenThumbs={5}
          onValueChange={handleSliderChange}
          className="cursor-pointer"
        />
        <div className="absolute inset-x-1 bottom-0 flex justify-between px-0.5">
           {[...Array(5)].map((_, i) => (
             <div key={i} className="w-[1px] h-1 bg-muted-foreground/20" />
           ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-secondary/40 p-3 rounded-xl border border-border/50 transition-colors hover:border-border">
          <p className="text-[9px] uppercase font-bold text-muted-foreground mb-1 flex items-center gap-1">
            <Clock className="w-2.5 h-2.5" /> Start
          </p>
          <p className="text-[11px] font-mono font-bold text-foreground">
            {data[localRange[0]]?.timestamp ? format(new Date(data[localRange[0]].timestamp), 'MMM d, HH:mm') : 'N/A'}
          </p>
        </div>
        <div className="bg-secondary/40 p-3 rounded-xl border border-border/50 transition-colors hover:border-border">
          <p className="text-[9px] uppercase font-bold text-muted-foreground mb-1 flex items-center gap-1">
            <Zap className="w-2.5 h-2.5 text-orange-500" /> End
          </p>
          <p className="text-[11px] font-mono font-bold text-foreground">
            {data[localRange[1]]?.timestamp ? format(new Date(data[localRange[1]].timestamp), 'MMM d, HH:mm') : 'N/A'}
          </p>
        </div>
      </div>
    </div>
  );
}