
"use client";

import { useState } from "react";
import { CloudLightning, Play, Terminal, Clock, ShieldAlert, Cpu, Activity, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

const functionsList = [
  { name: "onUserCreated", trigger: "Auth", region: "us-central1", runtime: "Node.js 20", status: "active", latency: "42ms" },
  { name: "processPayment", trigger: "HTTPS", region: "europe-west1", runtime: "Node.js 20", status: "active", latency: "115ms" },
  { name: "generateThumbnail", trigger: "Storage", region: "us-east1", runtime: "Node.js 20", status: "degraded", latency: "450ms" },
  { name: "dailyCleanup", trigger: "Schedule", region: "asia-northeast1", runtime: "Node.js 20", status: "active", latency: "89ms" },
];

export default function FunctionsPanel() {
  const [running, setRunning] = useState<string | null>(null);

  const simulateRun = (name: string) => {
    setRunning(name);
    setTimeout(() => setRunning(null), 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-headline font-bold">Function Triggers</h1>
          <p className="text-muted-foreground">Invoke and monitor TypeScript Cloud Functions across global regions.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="bg-secondary/50">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh Status
          </Button>
          <Button className="bg-primary hover:bg-primary/80">
            <CloudLightning className="w-4 h-4 mr-2" />
            Deploy Function
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <StatusCard label="Total Functions" value="12" icon={Cpu} color="text-primary" />
        <StatusCard label="Success Rate" value="99.2%" icon={Activity} color="text-accent" />
        <StatusCard label="Avg. Latency" value="124ms" icon={Clock} color="text-blue-400" />
        <StatusCard label="Error Alerts" value="2" icon={ShieldAlert} color="text-destructive" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-4">
          <h2 className="text-xl font-headline font-bold">Live Inventory</h2>
          {functionsList.map((fn) => (
            <Card key={fn.name} className="border-border bg-card/50 hover:border-primary/30 transition-all overflow-hidden">
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${fn.status === 'active' ? 'bg-primary/10' : 'bg-destructive/10'}`}>
                    <CloudLightning className={`w-5 h-5 ${fn.status === 'active' ? 'text-primary' : 'text-destructive'}`} />
                  </div>
                  <div>
                    <h3 className="font-headline font-bold text-lg">{fn.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="outline" className="text-[10px] font-mono px-2 py-0 border-border">{fn.trigger}</Badge>
                      <span>{fn.region}</span>
                      <span>•</span>
                      <span>{fn.runtime}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-sm font-bold">{fn.latency}</div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-widest">Latency</div>
                  </div>
                  <Button 
                    variant={running === fn.name ? "secondary" : "outline"} 
                    className="border-primary/20 text-primary hover:bg-primary hover:text-white"
                    disabled={running !== null}
                    onClick={() => simulateRun(fn.name)}
                  >
                    {running === fn.name ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
              {running === fn.name && (
                <div className="px-4 pb-4 animate-in slide-in-from-top-2 duration-300">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-primary mb-1">
                    <span>Executing Logic...</span>
                    <span>75%</span>
                  </div>
                  <Progress value={75} className="h-1 bg-primary/10" />
                </div>
              )}
            </Card>
          ))}
        </div>

        <div className="space-y-6">
          <Card className="border-primary/20 bg-card/50">
            <CardHeader>
              <CardTitle className="font-headline text-lg flex items-center gap-2">
                <Terminal className="w-4 h-4 text-primary" />
                Terminal Logs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-black/40 rounded-lg p-4 font-code text-xs space-y-2 h-[400px] overflow-auto scrollbar-hide">
                <p className="text-muted-foreground">[10:42:01] Function onUserCreated triggered</p>
                <p className="text-accent">[10:42:02] DB write successful: users/882</p>
                <p className="text-muted-foreground">[10:42:02] Function finished in 42ms</p>
                <p className="text-muted-foreground mt-4">[10:45:15] HTTPS request: processPayment</p>
                <p className="text-yellow-500">[10:45:17] Stripe API responded in 115ms</p>
                <p className="text-muted-foreground">[10:45:18] Execution context cleared</p>
                <p className="text-red-500 mt-4">[11:02:11] STORAGE Error: generateThumbnail</p>
                <p className="text-red-400">Memory limit exceeded. Auto-scaling instance...</p>
                <div className="animate-pulse flex items-center gap-1 text-primary">
                  <span className="w-1 h-3 bg-primary" />
                  <span>Waiting for input_</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatusCard({ label, value, icon: Icon, color }: any) {
  return (
    <Card className="bg-card/30 border-border">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground uppercase tracking-widest">{label}</p>
            <p className="text-2xl font-headline font-bold">{value}</p>
          </div>
          <Icon className={`w-8 h-8 opacity-20 ${color}`} />
        </div>
      </CardContent>
    </Card>
  );
}
