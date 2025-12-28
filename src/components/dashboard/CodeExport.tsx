import React, { useState } from 'react';
import { useAnalysisStore, generatePythonCode } from '@/store/analysis-store';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, Check, Terminal, Info } from 'lucide-react';
import { toast } from 'sonner';
export function CodeExport() {
  const isOpen = useAnalysisStore(s => s.isCodeExportOpen);
  const setOpen = useAnalysisStore(s => s.setCodeExportOpen);
  const targetCountry = useAnalysisStore(s => s.targetCountry);
  const donorPool = useAnalysisStore(s => s.donorPool);
  const eventWindow = useAnalysisStore(s => s.eventWindow);
  const [copied, setCopied] = useState(false);
  const code = generatePythonCode(targetCountry, donorPool, eventWindow);
  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    toast.success("Code copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };
  const highlightPython = (text: string) => {
    return text.split('\n').map((line, i) => {
      const isComment = line.trim().startsWith('#');
      const isImport = line.startsWith('import ') || line.startsWith('from ');
      const isString = line.includes("'") || line.includes('"');
      if (isComment) return <div key={i} className="text-zinc-500 italic">{line}</div>;
      if (isImport) {
        return (
          <div key={i}>
            <span className="text-orange-400">import </span>
            <span className="text-zinc-100">{line.replace('import ', '')}</span>
          </div>
        );
      }
      return <div key={i} className="text-zinc-200">{line}</div>;
    });
  };
  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent className="max-w-3xl bg-zinc-950 text-zinc-100 border-zinc-800 shadow-2xl">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2 text-zinc-100 text-xl font-display font-bold">
              <Terminal className="w-5 h-5 text-orange-500" />
              CausalImpact Python Export
            </DialogTitle>
            <Badge variant="outline" className="bg-orange-500/10 border-orange-500/30 text-orange-400 text-[10px] uppercase font-mono px-2 py-0.5">
              Jupyter Ready
            </Badge>
          </div>
          <DialogDescription className="text-zinc-400 mt-1.5 text-sm">
            Export current analysis parameters using the Google CausalImpact methodology. Compatible with Cloudflare Radar GraphQL API datasets.
          </DialogDescription>
        </DialogHeader>
        <div className="relative mt-4 border border-zinc-800 rounded-xl overflow-hidden bg-black/60 shadow-inner">
          <div className="absolute top-4 right-4 z-10">
            <Button
              size="sm"
              variant="secondary"
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 h-8 gap-2 border border-zinc-700/50"
              onClick={copyToClipboard}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Code'}
            </Button>
          </div>
          <ScrollArea className="h-[420px] w-full font-mono text-[13px] p-6 leading-relaxed">
            <div className="space-y-0.5">
              {highlightPython(code)}
            </div>
          </ScrollArea>
        </div>
        <div className="flex items-start gap-3 mt-4 p-4 bg-zinc-900/50 border border-zinc-800/50 rounded-xl">
          <div className="size-8 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0 mt-0.5">
            <Info className="w-4 h-4 text-blue-400" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs text-zinc-300 font-bold uppercase tracking-wider">Setup Instructions</p>
            <div className="bg-black/40 px-3 py-2 rounded-md font-mono text-[11px] text-orange-300 border border-zinc-800">
              pip install pycausalimpact pandas matplotlib
            </div>
            <p className="text-[11px] text-zinc-500 leading-relaxed italic">
              Note: This export utilizes the Bayesian Structural Time Series (BSTS) approach for quantifying causal influence.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}