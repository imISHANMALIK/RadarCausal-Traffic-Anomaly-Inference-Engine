import React from 'react';
import { useAnalysisStore, generatePythonCode } from '@/store/analysis-store';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Copy, Check, Terminal } from 'lucide-react';
import { toast } from 'sonner';
export function CodeExport() {
  const isOpen = useAnalysisStore(s => s.isCodeExportOpen);
  const setOpen = useAnalysisStore(s => s.setCodeExportOpen);
  const store = useAnalysisStore(s => s);
  const [copied, setCopied] = React.useState(false);
  const code = generatePythonCode(store);
  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    toast.success("Code copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent className="max-w-2xl bg-zinc-950 text-zinc-100 border-zinc-800">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-zinc-100">
            <Terminal className="w-5 h-5 text-orange-500" />
            Python CausalImpact Export
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            Copy this snippet into a Jupyter Notebook to replicate the analysis using Google's CausalImpact library.
          </DialogDescription>
        </DialogHeader>
        <div className="relative mt-4 group">
          <pre className="p-4 rounded-lg bg-black/50 overflow-x-auto font-mono text-sm leading-relaxed border border-zinc-800 max-h-[400px]">
            <code className="text-blue-400">import</code> <code className="text-zinc-100">pandas</code> <code className="text-blue-400">as</code> <code className="text-zinc-100">pd</code>{"\n"}
            <code className="text-blue-400">from</code> <code className="text-zinc-100">causalimpact</code> <code className="text-blue-400">import</code> <code className="text-zinc-100">CausalImpact</code>{"\n\n"}
            <code className="text-zinc-500"># Current parameters for {store.targetCountry}</code>{"\n"}
            {code.split('\n').slice(4).join('\n')}
          </pre>
          <Button 
            size="sm" 
            variant="secondary" 
            className="absolute top-2 right-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-100"
            onClick={copyToClipboard}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </Button>
        </div>
        <div className="mt-4 p-3 bg-orange-500/10 border border-orange-500/20 rounded-md">
          <p className="text-xs text-orange-200">
            <strong>Dependencies:</strong> pip install causalimpact pandas
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}