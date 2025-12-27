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
import { Play, Calendar, Globe } from 'lucide-react';
export function ControlPanel() {
  const targetCountry = useAnalysisStore(s => s.targetCountry);
  const donorPool = useAnalysisStore(s => s.donorPool);
  const isLoading = useAnalysisStore(s => s.isLoading);
  const setTargetCountry = useAnalysisStore(s => s.setTargetCountry);
  const runAnalysis = useAnalysisStore(s => s.runAnalysis);
  return (
    <div className="flex flex-col md:flex-row items-end gap-6 p-6 bg-card rounded-xl border border-border shadow-soft">
      <div className="grid w-full max-w-sm items-center gap-1.5">
        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          <Globe className="w-3 h-3" /> Target Country
        </Label>
        <Select value={targetCountry} onValueChange={setTargetCountry}>
          <SelectTrigger className="w-full bg-secondary/50 border-input">
            <SelectValue placeholder="Select Country" />
          </SelectTrigger>
          <SelectContent>
            {COUNTRIES.map(c => (
              <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex-1 space-y-2 overflow-hidden">
        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Donor Pool ({donorPool.length})
        </Label>
        <div className="flex flex-wrap gap-2">
          {donorPool.map(code => (
            <Badge key={code} variant="secondary" className="px-2 py-0.5 text-[10px] bg-accent/30 font-mono">
              {code}
            </Badge>
          ))}
        </div>
      </div>
      <Button 
        onClick={runAnalysis} 
        disabled={isLoading}
        className="btn-gradient min-w-[140px]"
      >
        {isLoading ? (
          <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <>
            <Play className="mr-2 h-4 w-4 fill-current" />
            Run Inference
          </>
        )}
      </Button>
    </div>
  );
}