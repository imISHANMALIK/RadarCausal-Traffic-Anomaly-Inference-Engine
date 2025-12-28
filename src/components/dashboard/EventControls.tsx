import React, { useEffect, useState, useCallback } from 'react';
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
  const findClosestIndex = useCallback((timestamp: string) => {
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
  useEffect(() => {
    setLocalRange([
      findClosestIndex(eventWindow[0]),
      findClosestIndex(eventWindow[1])
    ]);
  }, [eventWindow, findClosestIndex]);
  const handleSliderChange = (values: number[]) => {
    setLocalRange(values);
    const start = data[values[0]]?.timestamp;
    const end = data[values[1]]?.timestamp;
    if (start && end) setEventWindow([start, end]);
  };
  const quickSelect = (hours: number) => {
    if (data.length === 0) return;
    const end = new Date(data[data.length - 1].timestamp);
    const start = subHours(end, hours);
    setEventWindow([start.toISOString(), end.toISOString()]);
  };
  return (
    <div className="space-y-6 p-6 bg-card/50 rounded-xl border border-border shadow-sm">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          <CalendarDays className="w-3 h-3" /> Time Range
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
                    className="text-[10px] h-7 px-2.5 bg-accent/20 hover:bg-accent/40"
                    onClick={() => quickSelect(opt.h)}
                  >
                    {opt.l}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-[10px]">Select last {opt.l}</p>
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </TooltipProvider>
      </div>
      <div className="px-1 py-2">
        <Slider
          value={localRange}
          max={data.length - 1}
          step={1}
          minStepsBetweenThumbs={5}
          onValueChange={handleSliderChange}
          className="cursor-pointer"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-secondary/40 p-2.5 rounded-lg border border-border/50">
          <p className="text-[9px] uppercase font-bold text-muted-foreground mb-1 flex items-center gap-1">
            <Clock className="w-2.5 h-2.5" /> Start
          </p>
          <p className="text-[11px] font-mono font-medium">
            {eventWindow[0] ? format(new Date(eventWindow[0]), 'MMM d, HH:mm') : 'N/A'}
          </p>
        </div>
        <div className="bg-secondary/40 p-2.5 rounded-lg border border-border/50">
          <p className="text-[9px] uppercase font-bold text-muted-foreground mb-1 flex items-center gap-1">
            <Zap className="w-2.5 h-2.5 text-orange-500" /> End
          </p>
          <p className="text-[11px] font-mono font-medium">
            {eventWindow[1] ? format(new Date(eventWindow[1]), 'MMM d, HH:mm') : 'N/A'}
          </p>
        </div>
      </div>
    </div>
  );
}