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
      if (isComment) return <div key={i} className="text-zinc-500 italic">{line}</div>;
      if (isImport) {
        return (
          <div key={i}>
            <span className="text-blue-400">import </span>
            <span className="text-zinc-100">{line.replace('import ', '')}</span>
          </div>
        );
      }
      return <div key={i} className="text-zinc-100">{line}</div>;
    });
  };
  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent className="max-w-3xl bg-zinc-950 text-zinc-100 border-zinc-800 shadow-2xl">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2 text-zinc-100 text-xl">
              <Terminal className="w-5 h-5 text-orange-500" />
              Python CausalImpact Export
            </DialogTitle>
            <Badge variant="outline" className="bg-orange-500/10 border-orange-500/30 text-orange-400 text-[10px] uppercase font-mono">
              Ready for Jupyter
            </Badge>
          </div>
          <DialogDescription className="text-zinc-400 mt-2">
            Replicate this analysis locally using Google's CausalImpact library.
          </DialogDescription>
        </DialogHeader>
        <div className="relative mt-4 border border-zinc-800 rounded-lg overflow-hidden bg-black/40">
          <div className="absolute top-3 right-3 z-10">
            <Button
              size="sm"
              variant="secondary"
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 h-8 gap-2"
              onClick={copyToClipboard}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
          <ScrollArea className="h-[400px] w-full font-mono text-sm p-6 leading-relaxed">
            {highlightPython(code)}
          </ScrollArea>
        </div>
        <div className="flex items-start gap-3 mt-4 p-4 bg-zinc-900/50 border border-zinc-800 rounded-lg">
          <Info className="w-5 h-5 text-zinc-500 mt-0.5" />
          <div className="space-y-1">
            <p className="text-xs text-zinc-300 font-medium">Installation Requirement</p>
            <code className="text-[10px] text-zinc-500 block">pip install pycausalimpact pandas matplotlib</code>
            <p className="text-[10px] text-zinc-500 mt-2 leading-relaxed">
              Disclaimer: Synthetic results may vary slightly due to Bayesian sampling differences between this engine and the R/Python BSTS implementations.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}