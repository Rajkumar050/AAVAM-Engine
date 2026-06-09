"use client";

import { useState, useEffect } from "react";
import { 
  Activity, 
  Database, 
  HardDrive, 
  Users, 
  Zap, 
  ArrowUpRight, 
  Cpu, 
  Bell,
  CheckCircle2,
  AlertTriangle,
  RefreshCw
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  ChartContainer, 
  ChartTooltip, 
  ChartTooltipContent,
  type ChartConfig
} from "@/components/ui/chart";
import { Area, AreaChart, XAxis, YAxis, CartesianGrid } from "recharts";
import { useFirestore, useUser } from "@/firebase";
import { collection, onSnapshot, query, limit, orderBy } from "firebase/firestore";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

export const dynamic = "force-dynamic";

const chartConfig = {
  requests: {
    label: "Traffic",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

export default function Dashboard() {
  const db = useFirestore();
  const { user } = useUser();
  const [mounted, setMounted] = useState(false);
  const [stats, setStats] = useState({
    users: 0,
    orders: 0,
    shops: 0,
    bids: 0
  });
  const [recentEvents, setRecentEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!db || !mounted || !user) return;

    const collections = ['users', 'orders', 'shops', 'bids'];
    const unsubs: any[] = [];

    collections.forEach(colName => {
      const colRef = collection(db, colName);
      const unsub = onSnapshot(colRef, (snap) => {
        setStats(prev => ({ ...prev, [colName]: snap.size }));
      }, async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: colRef.path,
          operation: 'list',
        } satisfies SecurityRuleContext));
      });
      unsubs.push(unsub);
    });

    const eventsRef = collection(db, 'notifications');
    const qEvents = query(eventsRef, orderBy('createdAt', 'desc'), limit(8));
    const unsubEvents = onSnapshot(qEvents, (snap) => {
      setRecentEvents(snap.docs.map(d => ({
        id: d.id,
        ...d.data(),
        time: 'Just now'
      })));
      setLoading(false);
    }, async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: eventsRef.path,
        operation: 'list',
      } satisfies SecurityRuleContext));
    });
    unsubs.push(unsubEvents);

    return () => unsubs.forEach(u => u());
  }, [db, mounted, user]);

  if (!mounted) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-headline font-bold text-foreground">
          Engine Room <span className="text-primary">Overview</span>
        </h1>
        <p className="text-muted-foreground max-w-2xl">
          Welcome to the project AAVAM centralized command center. Monitor your production-ready backend services, architecture, and infrastructure in real-time.
        </p>
      </div>

      {!user ? (
        <Card className="border-accent/20 bg-accent/5 p-12 text-center">
          <p className="text-muted-foreground">Please authenticate to access live system metrics.</p>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard 
              title="Active Users" 
              value={stats.users.toLocaleString()} 
              trend="+12%" 
              icon={Users} 
              description="Total authenticated identities"
            />
            <StatCard 
              title="Total Orders" 
              value={stats.orders.toLocaleString()} 
              trend="+5%" 
              icon={Database} 
              description="Successfull checkouts"
            />
            <StatCard 
              title="Live Shops" 
              value={stats.shops.toLocaleString()} 
              trend="Stable" 
              icon={HardDrive} 
              description="Approved retail partners"
            />
            <StatCard 
              title="Active Bids" 
              value={stats.bids.toLocaleString()} 
              trend="+18%" 
              icon={Zap} 
              description="Real-time negotiations"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 border-primary/20 bg-card/50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="font-headline text-xl">System Throughput</CardTitle>
                    <CardDescription>Real-time traffic aggregation based on cluster activity</CardDescription>
                  </div>
                  <Activity className="text-primary w-5 h-5" />
                </div>
              </CardHeader>
              <CardContent className="h-[300px] pt-4">
                <ChartContainer config={chartConfig} className="h-full w-full aspect-auto">
                  <AreaChart data={[
                    { time: "00:00", requests: 120 },
                    { time: "04:00", requests: 300 },
                    { time: "08:00", requests: 800 },
                    { time: "12:00", requests: 1200 },
                    { time: "16:00", requests: 1100 },
                    { time: "20:00", requests: 900 },
                    { time: "23:59", requests: 400 },
                  ]} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-requests)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="var(--color-requests)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" vertical={false} />
                    <XAxis dataKey="time" stroke="#718096" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#718096" fontSize={12} tickLine={false} axisLine={false} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area 
                      type="monotone" 
                      dataKey="requests" 
                      stroke="var(--color-requests)" 
                      fillOpacity={1} 
                      fill="url(#colorRequests)" 
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="border-accent/20 bg-card/50">
                <CardHeader>
                  <CardTitle className="font-headline text-lg flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-accent" />
                    AI Architecture Advice
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Your 'bids' collection has high write frequency. We recommend implementing indexed composite query logic for optimal retailer discovery.
                  </p>
                  <Button variant="outline" size="sm" className="w-full border-accent text-accent hover:bg-accent hover:text-white">
                    Review Schema
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-border bg-card/50">
                <CardHeader className="pb-2">
                  <CardTitle className="font-headline text-lg flex items-center gap-2">
                    <Bell className="w-4 h-4 text-primary" />
                    Live Event Feed
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {loading ? (
                    <div className="flex flex-col items-center py-8 opacity-20">
                      <RefreshCw className="w-6 h-6 animate-spin" />
                    </div>
                  ) : recentEvents.length === 0 ? (
                    <p className="text-xs text-muted-foreground italic text-center py-8">Waiting for cluster events...</p>
                  ) : recentEvents.map((event) => (
                    <EventItem 
                      key={event.id} 
                      status={event.type === 'ERROR' ? 'error' : event.type === 'WARNING' ? 'warning' : 'success'} 
                      label={event.title} 
                      time={event.createdAt?.toDate ? event.createdAt.toDate().toLocaleTimeString() : 'Just now'} 
                    />
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ title, value, trend, icon: Icon, description }: any) {
  return (
    <Card className="hover:border-primary/50 transition-colors group">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{title}</CardTitle>
        <Icon className="h-4 w-4 text-primary group-hover:scale-110 transition-transform" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold font-headline">{value}</div>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs font-semibold text-accent flex items-center">
            {trend}
            <ArrowUpRight className="w-3 h-3 ml-0.5" />
          </span>
          <span className="text-[10px] text-muted-foreground truncate">{description}</span>
        </div>
      </CardContent>
    </Card>
  );
}

function EventItem({ status, label, time }: any) {
  const Icon = status === 'success' ? CheckCircle2 : status === 'warning' ? AlertTriangle : AlertTriangle;
  const color = status === 'success' ? 'text-green-500' : status === 'warning' ? 'text-yellow-500' : 'text-red-500';

  return (
    <div className="flex items-start gap-3">
      <Icon className={`w-4 h-4 mt-0.5 ${color}`} />
      <div className="flex flex-col">
        <span className="text-xs font-medium text-foreground leading-tight truncate w-[160px]">{label}</span>
        <span className="text-[10px] text-muted-foreground uppercase font-bold">{time}</span>
      </div>
    </div>
  );
}