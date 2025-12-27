import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Info, Target, Zap, TrendingUp, HelpCircle } from 'lucide-react';
export function Methodology() {
  return (
    <AppLayout container>
      <div className="max-w-4xl mx-auto space-y-12 prose prose-zinc dark:prose-invert max-w-none">
        <header className="space-y-4">
          <h1 className="text-4xl font-display font-bold !mb-4">Scientific Methodology</h1>
          <p className="text-xl text-muted-foreground leading-relaxed text-pretty">
            RadarCausal uses Synthetic Control Methods (SCM) to quantify the causal impact of network events
            where traditional randomized controlled trials (RCTs) are physically impossible.
          </p>
        </header>
        <section className="grid md:grid-cols-2 gap-8 not-prose">
          <Card className="border-none bg-accent/20 shadow-none">
            <CardHeader>
              <Target className="w-8 h-8 text-orange-500 mb-2" />
              <CardTitle className="text-lg">What is a Synthetic Control?</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground leading-relaxed text-pretty">
              It is a "counterfactual" version of the target country. We ask:
              <em className="block mt-2 font-medium text-foreground">"What would the traffic have looked like if the outage never happened?"</em>
              By combining traffic from unaffected regions (donors) that historically correlate with the target,
              we build a baseline that accounts for global trends and daily seasonality.
            </CardContent>
          </Card>
          <Card className="border-none bg-accent/20 shadow-none">
            <CardHeader>
              <Zap className="w-8 h-8 text-blue-500 mb-2" />
              <CardTitle className="text-lg">Bayesian Logic</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground leading-relaxed text-pretty">
              The engine employs a Bayesian Structural Time Series (BSTS) model.
              It decomposes the signal into three distinct parts: Local Trend, Seasonality,
              and External Regressors. This allows for high precision even with noisy 
              internet traffic data.
            </CardContent>
          </Card>
        </section>
        <section className="space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-2 !mt-0">
            <Info className="w-5 h-5 text-orange-500" /> Mathematical Framework
          </h2>
          <div className="bg-card border border-border p-8 rounded-xl font-mono text-sm space-y-4 shadow-soft not-prose">
            <p className="text-foreground font-bold text-xs uppercase tracking-widest">Linear Combination Model</p>
            <div className="bg-secondary/50 p-6 rounded-lg text-center text-xl font-bold overflow-x-auto whitespace-nowrap">
              Target<sub>t</sub> = &alpha; + &sum; (w<sub>i</sub> &times; Donor<sub>i,t</sub>) + &epsilon;<sub>t</sub>
            </div>
            <ul className="grid gap-2 text-muted-foreground text-xs mt-4">
              <li className="flex items-center gap-2"><div className="size-1.5 rounded-full bg-orange-500" /> <strong>w<sub>i</sub></strong>: Regression weights optimized on the pre-intervention period.</li>
              <li className="flex items-center gap-2"><div className="size-1.5 rounded-full bg-blue-500" /> <strong>&alpha;</strong>: Intercept representing the base difference between regions.</li>
              <li className="flex items-center gap-2"><div className="size-1.5 rounded-full bg-emerald-500" /> <strong>&epsilon;<sub>t</sub></strong>: Residual error minimized during model training.</li>
            </ul>
          </div>
        </section>
        <section className="space-y-6 border-t border-border pt-12">
          <h3 className="text-2xl font-bold flex items-center gap-2 !mt-0">
            <HelpCircle className="w-5 h-5 text-blue-500" /> Why not Year-over-Year?
          </h3>
          <div className="grid sm:grid-cols-3 gap-6 not-prose">
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase text-orange-500">The Problem</div>
              <p className="text-sm text-muted-foreground leading-relaxed hyphens-auto">
                Internet traffic is highly volatile. A 10% drop today compared to last year might be due to a major 
                sporting event ending or a browser update.
              </p>
            </div>
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase text-blue-500">The SCM Advantage</div>
              <p className="text-sm text-muted-foreground leading-relaxed hyphens-auto">
                SCM is superior because it uses real-time control groups experiencing the same global conditions 
                simultaneously, filtering out external noise.
              </p>
            </div>
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase text-emerald-500">Adaptive Baselines</div>
              <p className="text-sm text-muted-foreground leading-relaxed hyphens-auto">
                By weighting multiple countries, the engine builds a "perfect twin" that adapts to changing global 
                connectivity patterns in real-time.
              </p>
            </div>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}