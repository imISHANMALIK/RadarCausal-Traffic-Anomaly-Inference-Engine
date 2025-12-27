import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { useAnalysisStore, HistoryItem } from '@/store/analysis-store';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { History, Play, Trash2, Calendar, Globe } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
export function HistoryPage() {
  const history = useAnalysisStore(s => s.history);
  const loadFromHistory = useAnalysisStore(s => s.loadFromHistory);
  const runAnalysis = useAnalysisStore(s => s.runAnalysis);
  const navigate = useNavigate();
  const handleReplay = (item: HistoryItem) => {
    loadFromHistory(item);
    runAnalysis();
    toast.success(`Loaded analysis for ${item.targetCountry}`);
    navigate('/');
  };
  return (
    <AppLayout container>
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-display font-bold flex items-center gap-3">
              <History className="text-orange-500" /> Event History
            </h1>
            <p className="text-muted-foreground text-sm">
              Review and revisit past internet traffic anomaly analyses.
            </p>
          </div>
          <Badge variant="outline" className="font-mono">{history.length} Analyses Saved</Badge>
        </header>
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center space-y-4 border-2 border-dashed border-border rounded-2xl bg-accent/5">
            <div className="size-16 rounded-full bg-accent/20 flex items-center justify-center">
              <History className="size-8 text-muted-foreground/50" />
            </div>
            <div className="space-y-1">
              <h3 className="font-semibold text-lg">No history yet</h3>
              <p className="text-sm text-muted-foreground max-w-xs">
                Run an inference on the dashboard and save it to see it listed here.
              </p>
            </div>
            <Button onClick={() => navigate('/')} variant="outline" size="sm">
              Go to Dashboard
            </Button>
          </div>
        ) : (
          <div className="border border-border rounded-xl bg-card overflow-hidden shadow-sm">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="w-[180px]">Analysis Date</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Classification</TableHead>
                  <TableHead>Impact</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((item) => (
                  <TableRow key={item.id} className="group">
                    <TableCell className="font-mono text-xs">
                      <div className="flex items-center gap-2">
                        <Calendar className="size-3 text-muted-foreground" />
                        {format(new Date(item.timestamp), 'MMM d, HH:mm')}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 font-medium">
                        <Globe className="size-3 text-orange-500" />
                        {item.targetCountry}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={item.metrics.classification === 'Abrupt Outage' ? 'destructive' : 'secondary'} className="text-[10px] py-0">
                        {item.metrics.classification}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      <span className={item.metrics.pctChange < 0 ? 'text-destructive' : 'text-emerald-500'}>
                        {(item.metrics.pctChange * 100).toFixed(1)}%
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="group-hover:bg-primary group-hover:text-primary-foreground transition-all h-8 px-3"
                        onClick={() => handleReplay(item)}
                      >
                        <Play className="size-3 mr-2" />
                        Replay
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </AppLayout>
  );
}