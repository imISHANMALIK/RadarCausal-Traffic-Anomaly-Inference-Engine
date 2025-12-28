import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Shield, Cpu, Database, Info, Terminal, AlertCircle } from 'lucide-react';
export function AboutPage() {
  return (
    <AppLayout container>
      <div className="max-w-3xl mx-auto space-y-16">
        <header className="space-y-4 text-center">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-orange-500/10 mb-2">
            <Shield className="size-8 text-orange-500" />
          </div>
          <h1 className="text-4xl font-display font-bold tracking-tight">About RadarCausal</h1>
          <p className="text-xl text-muted-foreground">
            The intersection of network intelligence and causal inference.
          </p>
        </header>
        <section className="grid gap-12">
          <div className="flex gap-6">
            <div className="shrink-0">
              <div className="size-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Cpu className="text-blue-500 size-6" />
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold">The Core Engine</h2>
              <p className="text-muted-foreground leading-relaxed">
                Our inference engine implements a TypeScript version of the Bayesian Structural Time Series (BSTS) model. 
                It identifies hidden trends and seasonalities by regressing a target region's traffic against a "donor pool" 
                of correlated regions that were unaffected by the target event.
              </p>
            </div>
          </div>
          <div className="flex gap-6">
            <div className="shrink-0">
              <div className="size-12 rounded-xl bg-orange-500/10 flex items-center justify-center">
                <Database className="text-orange-500 size-6" />
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold">Data Strategy</h2>
              <p className="text-muted-foreground leading-relaxed">
                RadarCausal is powered by high-resolution traffic data from Cloudflare Radar. For this demonstration, 
                the application uses a sophisticated simulation layer that mimics real-world diurnal internet patterns, 
                including sinusoidal activity cycles, organic noise, and abrupt outage signatures.
              </p>
            </div>
          </div>
          <div className="flex gap-6">
            <div className="shrink-0">
              <div className="size-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <Terminal className="text-emerald-500 size-6" />
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold">Browser vs. Python</h2>
              <p className="text-muted-foreground leading-relaxed">
                This web interface provides instant "exploratory" causal inference. For production-grade academic 
                research, we recommend using our Python Export tool, which integrates with Google's 
                <code className="bg-muted px-1 rounded mx-1">CausalImpact</code> library to perform MCMC sampling 
                for higher precision confidence intervals.
              </p>
            </div>
          </div>
        </section>
        <div className="p-6 bg-accent/20 rounded-2xl border border-border flex gap-4 items-start">
          <AlertCircle className="text-muted-foreground size-5 mt-1 shrink-0" />
          <div className="text-sm text-muted-foreground space-y-2 leading-relaxed">
            <p className="font-bold text-foreground uppercase text-[10px] tracking-widest">Inference Limitations</p>
            <p>
              Causal inference results depend heavily on the quality of the Donor Pool. If all selected 
              donors are also affected by the same global event (e.g., a global undersea cable break), 
              the model will struggle to construct an accurate counterfactual baseline.
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}