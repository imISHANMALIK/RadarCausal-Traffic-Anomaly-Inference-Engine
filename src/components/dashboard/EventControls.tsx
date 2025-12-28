import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react';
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
  const debounceTimer = useRef<any>(null);
  const timestamps = useMemo(() =>
    data.map(p => new Date(p.timestamp).getTime()),
    [data]
  );
  const findClosestIndex = useCallback((isoString: string) => {
    if (timestamps.length === 0) return 0;
    const target = new Date(isoString).getTime();
    let low = 0;
    let high = timestamps.length - 1;
    let closest = 0;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      if (timestamps[mid] === target) return mid;
      if (Math.abs(timestamps[mid] - target) < Math.abs(timestamps[closest] - target)) {
        closest = mid;
      }
      if (timestamps[mid] < target) low = mid + 1;
      else high = mid - 1;
    }
    return closest;
  }, [timestamps]);
  const [localRange, setLocalRange] = useState<number[]>([0, 0]);
  useEffect(() => {
    if (timestamps.length > 0) {
      const startIdx = findClosestIndex(eventWindow[0]);
      const endIdx = findClosestIndex(eventWindow[1]);
      setLocalRange([startIdx, endIdx]);
    }
  }, [eventWindow, findClosestIndex, timestamps]);
  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);
  const handleSliderChange = (values: number[]) => {
    setLocalRange(values);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      const start = data[values[0]]?.timestamp;
      const end = data[values[1]]?.timestamp;
      if (start && end) {
        setEventWindow([start, end]);
      }
    }, 100);
  };
  const quickSelect = (hours: number) => {
    if (data.length === 0) return;
    const lastPoint = data[data.length - 1];
    const end = new Date(lastPoint.timestamp);
    const start = subHours(end, hours);
    setEventWindow([start.toISOString(), end.toISOString()]);
  };
  const formattedStart = useMemo(() => {
    const idx = localRange[0] ?? 0;
    const d = data[idx]?.timestamp;
    return d ? format(new Date(d), 'MMM d, HH:mm') : 'N/A';
  }, [data, localRange]);
  const formattedEnd = useMemo(() => {
    const idx = localRange[1] ?? 0;
    const d = data[idx]?.timestamp;
    return d ? format(new Date(d), 'MMM d, HH:mm') : 'N/A';
  }, [data, localRange]);
  return (
    <div className="space-y-6 p-6 bg-card/50 rounded-xl border border-border shadow-sm">
      <div className="flex items-center justify-between">
        <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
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
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-secondary/40 p-3 rounded-xl border border-border/50">
          <p className="text-[9px] uppercase font-bold text-muted-foreground mb-1 flex items-center gap-1">
            <Clock className="w-2.5 h-2.5" /> Start
          </p>
          <p className="text-[11px] font-mono font-bold text-foreground">
            {formattedStart}
          </p>
        </div>
        <div className="bg-secondary/40 p-3 rounded-xl border border-border/50">
          <p className="text-[9px] uppercase font-bold text-muted-foreground mb-1 flex items-center gap-1">
            <Zap className="w-2.5 h-2.5 text-orange-500" /> End
          </p>
          <p className="text-[11px] font-mono font-bold text-foreground">
            {formattedEnd}
          </p>
        </div>
      </div>
    </div>
  );
}