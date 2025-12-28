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
import { Progress } from '@/components/ui/progress';
import { Play, Globe, Sparkles, Cpu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
export function ControlPanel() {
  const targetCountry = useAnalysisStore(s => s.targetCountry);
  const donorWeights = useAnalysisStore(s => s.results.donorWeights);
  const isLoading = useAnalysisStore(s => s.isLoading);
  const setTargetCountry = useAnalysisStore(s => s.setTargetCountry);
  const runAnalysis = useAnalysisStore(s => s.runAnalysis);
  const activeDonors = React.useMemo(() => 
    Object.entries(donorWeights ?? {}).sort(([, a], [, b]) => b - a),
    [donorWeights]
  );
  return (
    <div className="flex flex-col xl:flex-row items-stretch xl:items-start gap-8 p-8 bg-card rounded-3xl border border-border shadow-soft relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
        <Sparkles className="w-32 h-32 text-primary" />
      </div>
      <div className="flex flex-col gap-6 w-full xl:max-w-xs relative z-10">
        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2 mb-1">
            <Globe className="w-3 h-3" /> Target Region
          </Label>
          <Select value={targetCountry} onValueChange={setTargetCountry}>
            <SelectTrigger className={cn(
              "w-full bg-secondary/50 border-input h-12 transition-all rounded-xl",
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
        <Button
          onClick={runAnalysis}
          disabled={isLoading}
          className={cn(
            "btn-gradient w-full h-12 shadow-primary/20 rounded-xl transition-all",
            isLoading && "animate-pulse brightness-90"
          )}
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
      <div className="flex-1 space-y-4 relative z-10">
        <motion.div 
          key={`header-${targetCountry}`}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between border-b border-border pb-2"
        >
          <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
            <Cpu className="w-3 h-3" /> Autonomous Donor Influence
          </Label>
          <span className="text-[9px] font-mono bg-blue-500/10 text-blue-500 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
            SCM Weighting
          </span>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 min-h-[100px]">
          <AnimatePresence mode="popLayout">
            {activeDonors.length > 0 ? (
              activeDonors.map(([code, weight], idx) => (
                <motion.div
                  key={code}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3, delay: idx * 0.03 }}
                  className="space-y-1.5"
                >
                  <div className="flex justify-between items-center text-[11px] font-mono">
                    <span className="font-bold text-foreground">{code}</span>
                    <span className="text-muted-foreground">{(weight * 100).toFixed(1)}%</span>
                  </div>
                  <Progress
                    value={weight * 100}
                    className="h-1.5 bg-blue-500/10 [&>div]:bg-blue-500"
                  />
                </motion.div>
              ))
            ) : (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="col-span-full py-8 text-center border border-dashed border-border rounded-xl flex flex-col items-center justify-center"
              >
                <p className="text-xs text-muted-foreground italic">
                  Run inference to calculate optimal donor weights...
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}