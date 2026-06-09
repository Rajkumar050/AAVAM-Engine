
'use client';

import { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  Truck, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Search,
  ArrowRight,
  Star,
  RefreshCw,
  Box,
  MapPin
} from 'lucide-react';
import { useFirestore, useUser } from '@/firebase';
import { OrderRepository } from '@/firebase/firestore/order-repository';
import { OrderService } from '@/services/order-service';
import { IOrder, OrderStatus } from '@/types/order';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const STATUS_COLORS: Record<string, string> = {
  PLACED: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  CONFIRMED: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  PACKING: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  READY: 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20',
  OUT_FOR_DELIVERY: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  DELIVERED: 'bg-green-500/10 text-green-500 border-green-500/20',
  CANCELLED: 'bg-destructive/10 text-destructive border-destructive/20',
};

export default function OrdersPage() {
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'HISTORY'>('ACTIVE');

  useEffect(() => {
    if (!db || !user) return;
    loadOrders();
  }, [db, user, activeTab]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const repo = new OrderRepository(db!);
      const data = await repo.getOrdersByCustomer(user!.uid);
      
      if (activeTab === 'ACTIVE') {
        setOrders(data.filter(o => !['DELIVERED', 'CANCELLED'].includes(o.status)));
      } else {
        setOrders(data.filter(o => ['DELIVERED', 'CANCELLED'].includes(o.status)));
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to load orders.' });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: string) => {
    try {
      const service = new OrderService(db!);
      await service.cancelOrder(id, user!.uid);
      toast({ title: 'Order Cancelled', description: 'Funds and stock have been reversed.' });
      loadOrders();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Action Failed', description: error.message });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-headline font-bold">My Orders</h1>
          <p className="text-muted-foreground">Track your deliveries and view your purchase history.</p>
        </div>
        <Button variant="outline" onClick={loadOrders}>
          <RefreshCw className="w-4 h-4 mr-2" /> Refresh
        </Button>
      </div>

      <Tabs defaultValue="ACTIVE" onValueChange={(v) => setActiveTab(v as any)}>
        <TabsList className="bg-secondary/50 p-1 h-12 w-full lg:w-[400px]">
          <TabsTrigger value="ACTIVE" className="flex-1">Active Shipments</TabsTrigger>
          <TabsTrigger value="HISTORY" className="flex-1">Order History</TabsTrigger>
        </TabsList>

        <Card className="mt-6 border-border bg-card/50">
          <CardHeader>
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search by Tracking ID..." className="pl-10 bg-secondary/30 border-none" />
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="py-20 text-center animate-pulse text-muted-foreground">Locating orders...</div>
            ) : orders.length === 0 ? (
              <div className="py-20 text-center flex flex-col items-center gap-4">
                <div className="p-4 bg-secondary/50 rounded-full">
                  <ShoppingBag className="w-8 h-8 opacity-20" />
                </div>
                <p className="text-muted-foreground">No {activeTab.toLowerCase()} orders found.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <Card key={order.id} className="bg-secondary/20 border-border hover:border-primary/20 transition-all overflow-hidden group">
                    <div className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-xl ${STATUS_COLORS[order.status].split(' ')[0]} flex items-center justify-center`}>
                          <Box className={`w-6 h-6 ${STATUS_COLORS[order.status].split(' ')[1]}`} />
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-code font-bold text-xs uppercase text-muted-foreground">{order.trackingId}</span>
                            <Badge className={STATUS_COLORS[order.status]} variant="outline">
                              {order.status}
                            </Badge>
                          </div>
                          <h3 className="font-headline font-bold">{order.items.length} Items • ₹{order.totalAmount}</h3>
                          <p className="text-[10px] text-muted-foreground">
                            Ordered on {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {order.status === 'PLACED' && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-destructive border-destructive/20 hover:bg-destructive/10 h-9"
                            onClick={() => handleCancel(order.id!)}
                          >
                            <XCircle className="w-4 h-4 mr-1" /> Cancel
                          </Button>
                        )}
                        <Button variant="outline" size="sm" className="h-9">
                          Track Details
                        </Button>
                        <Button size="icon" className="bg-primary h-9 w-9">
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    {/* Status Progress Bar Preview */}
                    <div className="h-1 bg-secondary w-full">
                      <div 
                        className="h-full bg-primary transition-all duration-1000" 
                        style={{ 
                          width: order.status === 'DELIVERED' ? '100%' : 
                                 order.status === 'OUT_FOR_DELIVERY' ? '85%' : 
                                 order.status === 'READY' ? '60%' : 
                                 order.status === 'PACKING' ? '40%' : 
                                 order.status === 'CONFIRMED' ? '20%' : '10%' 
                        }} 
                      />
                    </div>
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
