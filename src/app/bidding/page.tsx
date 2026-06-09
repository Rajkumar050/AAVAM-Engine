
'use client';

import { useState, useEffect } from 'react';
import { 
  Gavel, 
  Clock, 
  User, 
  Store, 
  CheckCircle2, 
  XCircle, 
  RefreshCw,
  Search,
  ArrowRight,
  Target,
  Timer
} from 'lucide-react';
import { useFirestore, useUser } from '@/firebase';
import { BidRepository } from '@/firebase/firestore/bid-repository';
import { BidService } from '@/services/bid-service';
import { IBid, BidStatus } from '@/types/bid';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';

export const dynamic = "force-dynamic";

const STATUS_COLORS: Record<BidStatus, string> = {
  OPEN: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  RESPONDED: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  COUNTERED: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  ACCEPTED: 'bg-green-500/10 text-green-500 border-green-500/20',
  REJECTED: 'bg-destructive/10 text-destructive border-destructive/20',
  EXPIRED: 'bg-secondary text-muted-foreground border-border',
};

export default function BiddingPage() {
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [bids, setBids] = useState<IBid[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!db || !user) return;

    const repo = new BidRepository(db);
    const unsubscribe = repo.subscribeToCustomerBids(user.uid, (data) => {
      setBids(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [db, user]);

  const handleAccept = async (bidId: string, shopId?: string) => {
    if (!shopId) return;
    try {
      const service = new BidService(db!);
      await service.acceptBid(bidId, shopId);
      toast({ title: 'Success', description: 'Order has been initiated.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-headline font-bold">Negotiation Hub</h1>
          <p className="text-muted-foreground">Monitor real-time bids and counter-offers from local retailers.</p>
        </div>
        <Button className="bg-primary hover:bg-primary/80">
          <RefreshCw className="w-4 h-4 mr-2" /> Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <BidStat icon={Gavel} label="Active Bids" value={bids.filter(b => ['OPEN', 'RESPONDED', 'COUNTERED'].includes(b.status)).length.toString()} color="text-primary" />
        <BidStat icon={CheckCircle2} label="Closed Deals" value={bids.filter(b => b.status === 'ACCEPTED').length.toString()} color="text-green-500" />
        <BidStat icon={Timer} label="Avg Time" value="1.5m" color="text-accent" />
        <BidStat icon={Target} label="Success Rate" value="84%" color="text-blue-400" />
      </div>

      <Card className="border-border bg-card/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Filter by items or status..." className="pl-10 bg-secondary/30 border-none" />
            </div>
            <Button variant="outline" size="sm">History</Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-20 text-center animate-pulse text-muted-foreground">Listening for offers...</div>
          ) : bids.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center gap-4">
              <Gavel className="w-12 h-12 opacity-10" />
              <p className="text-muted-foreground">No active negotiations. Start a search to see offers.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {bids.map((bid) => (
                <Card key={bid.id} className="bg-secondary/10 border-border hover:border-primary/20 transition-all group overflow-hidden">
                  <div className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Gavel className="w-6 h-6 text-primary" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-code font-bold uppercase text-muted-foreground">{bid.id?.slice(-8)}</span>
                          <Badge className={STATUS_COLORS[bid.status]} variant="outline">
                            {bid.status}
                          </Badge>
                        </div>
                        <h3 className="font-headline font-bold text-lg">
                          {bid.items.length} Items • Current Bid: ₹{bid.currentPrice}
                        </h3>
                        <p className="text-xs text-muted-foreground flex items-center gap-2">
                          <Clock className="w-3 h-3" />
                          Expires {bid.expiresAt.toLocaleTimeString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {(bid.status === 'RESPONDED' || bid.status === 'COUNTERED') && (
                        <>
                          <Button variant="outline" className="border-destructive/20 text-destructive hover:bg-destructive/10">
                            Reject
                          </Button>
                          <Button className="bg-primary px-6" onClick={() => handleAccept(bid.id!, bid.responderId)}>
                            Accept ₹{bid.currentPrice}
                          </Button>
                        </>
                      )}
                      {bid.status === 'OPEN' && (
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Waiting for Retailers</span>
                          <Progress value={45} className="w-32 h-1" />
                        </div>
                      )}
                    </div>
                  </div>
                  {/* Progress bar based on expiration */}
                  <div className="h-0.5 w-full bg-secondary">
                    <div className="h-full bg-primary/30 animate-pulse w-full" />
                  </div>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function BidStat({ icon: Icon, label, value, color }: any) {
  return (
    <Card className="bg-card/30 border-border">
      <CardContent className="pt-6">
        <div className="flex items-center gap-4">
          <div className={`p-2 rounded-lg bg-secondary/50 ${color}`}>
            <Icon className="w-5 h-5" />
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
