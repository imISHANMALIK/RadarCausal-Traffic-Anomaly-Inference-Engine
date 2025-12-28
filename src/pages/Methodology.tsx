import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Info, Target, Zap, TrendingUp } from 'lucide-react';
export function Methodology() {
  return (
    <AppLayout container>
      <div className="max-w-4xl mx-auto space-y-12">
        <header className="space-y-4">
          <h1 className="text-4xl font-display font-bold">Scientific Methodology</h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            RadarCausal uses Synthetic Control Methods (SCM) to quantify the causal impact of network events 
            where traditional A/B testing is impossible.
          </p>
        </header>
        <section className="grid md:grid-cols-2 gap-8">
          <Card className="border-none bg-accent/20">
            <CardHeader>
              <Target className="w-8 h-8 text-orange-500 mb-2" />
              <CardTitle>What is a Synthetic Control?</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground leading-relaxed">
              It is a "counterfactual" version of the target country. We ask: 
              <em>"What would the traffic have looked like if the outage never happened?"</em>
              By combining traffic from unaffected regions (donors) that historically correlate with the target, 
              we build a baseline that accounts for global trends and daily seasonality.
            </CardContent>
          </Card>
          <Card className="border-none bg-accent/20">
            <CardHeader>
              <Zap className="w-8 h-8 text-blue-500 mb-2" />
              <CardTitle>Bayesian Logic</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground leading-relaxed">
              The engine employs a Bayesian Structural Time Series (BSTS) model. 
              It decomposes the signal into three parts: Local Trend, Seasonality, 
              and External Regressors (the donors). This allows for high precision 
              even with noisy internet traffic data.
            </CardContent>
          </Card>
        </section>
        <section className="space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Info className="w-5 h-5 text-orange-500" /> Mathematical Framework
          </h2>
          <div className="bg-card border border-border p-8 rounded-xl font-mono text-sm space-y-4 shadow-soft">
            <p className="text-foreground font-bold">Linear Combination Model:</p>
            <div className="bg-secondary/50 p-4 rounded text-center text-lg">
              Target<sub>t</sub> = &alpha; + &sum; (w<sub>i</sub> &times; Donor<sub>i,t</sub>) + &epsilon;<sub>t</sub>
            </div>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li><strong>w<sub>i</sub></strong>: Regression weights optimized on the pre-intervention period.</li>
              <li><strong>&alpha;</strong>: Intercept representing the base difference between regions.</li>
              <li><strong>&epsilon;<sub>t</sub></strong>: Residual error (minimized during training).</li>
            </ul>
          </div>
        </section>
        <section className="space-y-4 border-t border-border pt-8">
          <h3 className="text-xl font-bold">Why not Year-over-Year?</h3>
          <p className="text-muted-foreground">
            Internet traffic is volatile. A 10% drop today compared to last year might be due to 
            a major sporting event ending, a browser update, or a public holiday. 
            SCM is superior because it uses <strong>real-time control groups</strong> 
            experiencing the same global conditions simultaneously.
          </p>
        </section>
      </div>
    </AppLayout>
  );
}