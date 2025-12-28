import React from 'react';
import { useAnalysisStore } from '@/store/analysis-store';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { CalendarDays, Zap } from 'lucide-react';
import { format, subHours, subDays } from 'date-fns';
export function EventControls() {
  const data = useAnalysisStore(s => s.data);
  const eventWindow = useAnalysisStore(s => s.eventWindow);
  const setEventWindow = useAnalysisStore(s => s.setEventWindow);
  // Map data timestamps to slider indices
  const startIndex = data.findIndex(p => p.timestamp === eventWindow[0]);
  const endIndex = data.findIndex(p => p.timestamp === eventWindow[1]);
  const handleSliderChange = (values: number[]) => {
    const start = data[values[0]]?.timestamp;
    const end = data[values[1]]?.timestamp;
    if (start && end) setEventWindow([start, end]);
  };
  const quickSelect = (hours: number) => {
    const end = new Date();
    const start = subHours(end, hours);
    setEventWindow([start.toISOString(), end.toISOString()]);
  };
  return (
    <div className="space-y-6 p-6 bg-card/50 rounded-xl border border-border">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          <CalendarDays className="w-3 h-3" /> Event Window Selection
        </Label>
        <div className="flex gap-2">
          <Button variant="outline" size="xs" className="text-[10px] h-7" onClick={() => quickSelect(24)}>24H</Button>
          <Button variant="outline" size="xs" className="text-[10px] h-7" onClick={() => quickSelect(72)}>72H</Button>
          <Button variant="outline" size="xs" className="text-[10px] h-7" onClick={() => quickSelect(168)}>1W</Button>
        </div>
      </div>
      <div className="px-2">
        <Slider
          defaultValue={[startIndex === -1 ? 0 : startIndex, endIndex === -1 ? data.length - 1 : endIndex]}
          max={data.length - 1}
          step={1}
          minStepsBetweenThumbs={5}
          onValueChange={handleSliderChange}
          className="py-4"
        />
      </div>
      <div className="flex justify-between items-center text-[11px] font-mono text-muted-foreground">
        <div className="bg-secondary px-2 py-1 rounded">
          START: {eventWindow[0] ? format(new Date(eventWindow[0]), 'MMM d, HH:mm') : 'N/A'}
        </div>
        <Zap className="w-3 h-3 text-orange-500 animate-pulse" />
        <div className="bg-secondary px-2 py-1 rounded">
          END: {eventWindow[1] ? format(new Date(eventWindow[1]), 'MMM d, HH:mm') : 'N/A'}
        </div>
      </div>
    </div>
  );
}