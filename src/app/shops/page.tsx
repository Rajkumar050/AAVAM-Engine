
'use client';

import { useState, useEffect } from 'react';
import { 
  Store, 
  Plus, 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Filter, 
  Search,
} from 'lucide-react';
import { useFirestore } from '@/firebase';
import { ShopService } from '@/services/shop-service';
import { IShop, ShopStatus } from '@/types/shop';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';

export const dynamic = "force-dynamic";

export default function ShopManagementPage() {
  const db = useFirestore();
  const { toast } = useToast();
  const [shops, setShops] = useState<IShop[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ShopStatus>('PENDING');

  useEffect(() => {
    if (!db) return;

    setLoading(true);
    const q = query(
      collection(db, 'shops'), 
      where('status', '==', activeTab),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const data = snap.docs.map(d => ({ ...d.data(), id: d.id } as IShop));
      setShops(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [db, activeTab]);

  const handleApprove = async (id: string) => {
    const service = new ShopService(db!);
    await service.approveShop(id);
    toast({ title: 'Shop Approved', description: 'Retailer status updated in real-time.' });
  };

  const handleReject = async (id: string) => {
    const service = new ShopService(db!);
    await service.rejectShop(id);
    toast({ title: 'Shop Rejected', description: 'Application has been declined.' });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-headline font-bold">Shop Management</h1>
          <p className="text-muted-foreground">Approve, reject, and monitor retail outlets live across the platform.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard icon={Store} label="Live Status" value="Syncing" color="text-primary" />
        <StatCard icon={Clock} label="Queued Reviews" value={shops.length.toString()} color="text-yellow-500" />
        <StatCard icon={CheckCircle2} label="Network Health" value="Optimal" color="text-accent" />
      </div>

      <Tabs defaultValue="PENDING" onValueChange={(v) => setActiveTab(v as any)}>
        <TabsList className="bg-secondary/50 w-full justify-start p-1 h-12">
          <TabsTrigger value="PENDING" className="flex-1 max-w-[200px]">Pending Approval</TabsTrigger>
          <TabsTrigger value="APPROVED" className="flex-1 max-w-[200px]">Approved</TabsTrigger>
          <TabsTrigger value="REJECTED" className="flex-1 max-w-[200px]">Rejected</TabsTrigger>
        </TabsList>

        <Card className="mt-6 border-border bg-card/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="relative w-full max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search shops live..." className="pl-10 bg-secondary/30 border-none" />
              </div>
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="py-12 text-center text-muted-foreground">Connecting to repository...</div>
            ) : shops.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground flex flex-col items-center gap-2">
                <Store className="w-12 h-12 opacity-10" />
                No shops found in this category.
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {shops.map((shop) => (
                  <Card key={shop.id} className="bg-secondary/20 border-border group hover:border-primary/30 transition-all">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex gap-4">
                          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                            <Store className="w-6 h-6 text-primary" />
                          </div>
                          <div className="space-y-1">
                            <h3 className="font-headline font-bold">{shop.name}</h3>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <MapPin className="w-3 h-3" />
                              {shop.address}
                            </div>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="outline" className="text-[10px] uppercase font-bold">
                                LAT: {shop.latitude.toFixed(4)}
                              </Badge>
                              <Badge variant="outline" className="text-[10px] uppercase font-bold">
                                LNG: {shop.longitude.toFixed(4)}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          {activeTab === 'PENDING' ? (
                            <>
                              <Button size="sm" className="bg-primary h-8" onClick={() => handleApprove(shop.id!)}>
                                <CheckCircle2 className="w-4 h-4 mr-1" /> Approve
                              </Button>
                              <Button size="sm" variant="outline" className="text-destructive border-destructive/20 h-8" onClick={() => handleReject(shop.id!)}>
                                <XCircle className="w-4 h-4 mr-1" /> Reject
                              </Button>
                            </>
                          ) : (
                            <Badge className={shop.isOpen ? 'bg-accent' : 'bg-secondary'}>
                              {shop.isOpen ? 'OPEN' : 'CLOSED'}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </Tabs>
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
