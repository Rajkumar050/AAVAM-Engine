
'use client';

import { useState, useEffect } from 'react';
import { 
  Users, 
  Zap, 
  Clock, 
  ShoppingCart, 
  ArrowRight, 
  CheckCircle2, 
  RefreshCw,
  Target,
  BadgePercent,
  TrendingUp,
  Plus
} from 'lucide-react';
import { useFirestore, useUser } from '@/firebase';
import { PowerBuyRepository } from '@/firebase/firestore/power-buy-repository';
import { PowerBuyService } from '@/services/power-buy-service';
import { IPowerBuy } from '@/types/power-buy';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';

export default function PowerBuyPage() {
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [deals, setDeals] = useState<IPowerBuy[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!db) return;
    const repo = new PowerBuyRepository(db);
    const unsubscribe = repo.subscribeToOpenPowerBuys((data) => {
      setDeals(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [db]);

  const handleJoin = async (dealId: string) => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Auth Required', description: 'Please login to join deals.' });
      return;
    }

    const qty = quantities[dealId] || 1;
    try {
      const service = new PowerBuyService(db!);
      await service.joinPowerBuy({
        powerBuyId: dealId,
        userId: user.uid,
        quantity: qty
      });
      toast({ title: 'Success', description: `You have joined the deal with ${qty} units!` });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Action Failed', description: error.message });
    }
  };

  const handleTrigger = async (dealId: string) => {
    try {
      const service = new PowerBuyService(db!);
      await service.triggerPowerBuy(dealId);
      toast({ title: 'Triggered!', description: 'Power Buy deal is now being processed.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Failed', description: error.message });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-primary/10 rounded-xl">
            <Zap className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-headline font-bold">Power Buy</h1>
            <p className="text-muted-foreground">Join forces with other shoppers to unlock massive bulk discounts.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard icon={Users} label="Shoppers Online" value="1,402" color="text-primary" />
        <StatCard icon={TrendingUp} label="Total Savings" value="₹12.5L" color="text-accent" />
        <StatCard icon={Target} label="Deals Reached" value="84" color="text-green-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-2 py-20 text-center animate-pulse text-muted-foreground">Searching for live deals...</div>
        ) : deals.length === 0 ? (
          <Card className="col-span-2 border-dashed border-border p-20 flex flex-col items-center gap-4">
            <BadgePercent className="w-16 h-16 opacity-10" />
            <p className="text-muted-foreground">No active Power Buy campaigns at the moment.</p>
          </Card>
        ) : (
          deals.map((deal) => {
            const progress = (deal.currentQuantity / deal.targetQuantity) * 100;
            const isThresholdMet = deal.currentQuantity >= deal.targetQuantity;
            const timeLeft = Math.max(0, deal.expiresAt.getTime() - new Date().getTime());
            const hours = Math.floor(timeLeft / (1000 * 60 * 60));

            return (
              <Card key={deal.id} className="bg-card/50 border-border hover:border-primary/30 transition-all overflow-hidden">
                <div className="p-6 space-y-6">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="border-primary/20 text-primary uppercase text-[10px] font-bold">
                          Group Buy
                        </Badge>
                        <Badge variant="secondary" className="flex items-center gap-1 h-5 text-[10px]">
                          <Clock className="w-3 h-3" /> {hours}h left
                        </Badge>
                      </div>
                      <h3 className="text-xl font-headline font-bold">Bulk Discount Event</h3>
                      <p className="text-sm text-muted-foreground">Shop ID: {deal.shopId}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-headline font-bold text-primary">₹{deal.price}</p>
                      <p className="text-[10px] text-muted-foreground line-through">₹{deal.price * 1.5}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                      <span className="text-muted-foreground">Aggregation Progress</span>
                      <span className={isThresholdMet ? 'text-green-500' : 'text-primary'}>
                        {deal.currentQuantity} / {deal.targetQuantity} Units
                      </span>
                    </div>
                    <Progress value={progress} className="h-2" />
                    <p className="text-[10px] text-center text-muted-foreground italic">
                      {isThresholdMet ? 'Threshold reached! Ready for trigger.' : `${deal.targetQuantity - deal.currentQuantity} more units needed for discount.`}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <div className="flex items-center gap-2 bg-secondary/30 rounded-lg px-3 py-1 border border-border">
                      <span className="text-xs text-muted-foreground uppercase font-bold">Qty</span>
                      <Input 
                        type="number" 
                        min="1" 
                        value={quantities[deal.id!] || 1} 
                        onChange={(e) => setQuantities({ ...quantities, [deal.id!]: parseInt(e.target.value) || 1 })}
                        className="w-16 h-8 bg-transparent border-none text-center font-bold"
                      />
                    </div>
                    <Button 
                      className="flex-1 bg-primary hover:bg-primary/80 h-10"
                      onClick={() => handleJoin(deal.id!)}
                      disabled={deal.participants.some(p => p.userId === user?.uid)}
                    >
                      {deal.participants.some(p => p.userId === user?.uid) ? (
                        <><CheckCircle2 className="w-4 h-4 mr-2" /> Joined</>
                      ) : (
                        <><Plus className="w-4 h-4 mr-2" /> Join Deal</>
                      )}
                    </Button>
                    {isThresholdMet && user?.role === 'admin' && (
                      <Button variant="outline" className="h-10 border-accent text-accent hover:bg-accent/10" onClick={() => handleTrigger(deal.id!)}>
                        Trigger
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: any) {
  return (
    <Card className="bg-card/30 border-border">
      <CardContent className="pt-6">
        <div className="flex items-center gap-4">
          <div className={`p-2 rounded-lg bg-secondary/50 ${color}`}>
            <Icon className="w-6 h-6" />
          </div>
          <div className="space-y-0.5">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">{label}</p>
            <p className="text-2xl font-headline font-bold">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
