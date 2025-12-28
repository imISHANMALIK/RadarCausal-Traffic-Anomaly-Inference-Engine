import React from 'react';
import { useAnalysisStore } from '@/store/analysis-store';
import { COUNTRIES } from '@/lib/mock-radar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Play, Globe, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
export function ControlPanel() {
  const targetCountry = useAnalysisStore(s => s.targetCountry);
  const donorPool = useAnalysisStore(s => s.donorPool);
  const isLoading = useAnalysisStore(s => s.isLoading);
  const setTargetCountry = useAnalysisStore(s => s.setTargetCountry);
  const runAnalysis = useAnalysisStore(s => s.runAnalysis);
  return (
    <div className="flex flex-col xl:flex-row items-stretch xl:items-end gap-6 p-6 bg-card rounded-2xl border border-border shadow-soft relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
        <Sparkles className="w-24 h-24 text-primary" />
      </div>
      <div className="grid w-full xl:max-w-xs items-center gap-2">
        <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2 mb-1">
          <Globe className="w-3 h-3" /> Target Region
        </Label>
        <Select value={targetCountry} onValueChange={setTargetCountry}>
          <SelectTrigger className={cn(
            "w-full bg-secondary/50 border-input h-11 transition-all",
            "focus:ring-2 focus:ring-orange-500/20"
          )}>
            <SelectValue placeholder="Select Country" />
          </SelectTrigger>
          <SelectContent>
            {COUNTRIES.map(c => (
              <SelectItem key={c.code} value={c.code} className="font-sans">
                {c.name} ({c.code})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex-1 space-y-3 overflow-hidden">
        <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center justify-between">
          <span>Donor Pool Configuration</span>
          <span className="text-primary font-mono bg-primary/10 px-1.5 py-0.5 rounded text-[9px]">{donorPool.length} active</span>
        </Label>
        <div className="flex flex-wrap gap-1.5 min-h-[44px] content-start">
          {donorPool.map(code => (
            <Badge 
              key={code} 
              variant="secondary" 
              className="px-2 py-1 text-[10px] bg-accent/30 hover:bg-accent/50 transition-colors font-mono border border-border/50"
            >
              {code}
            </Badge>
          ))}
        </div>
      </div>
      <Button
        onClick={runAnalysis}
        disabled={isLoading}
        className="btn-gradient min-w-[160px] h-11 shadow-primary/20"
      >
        {isLoading ? (
          <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <>
            <Play className="mr-2 h-4 w-4 fill-current" />
            <span className="font-bold tracking-tight">Run Inference</span>
          </>
        )}
      </Button>
    </div>
  );
}