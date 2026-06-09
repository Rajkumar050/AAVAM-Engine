'use client';

import { useState, useEffect } from 'react';
import { 
  Package, 
  Plus, 
  Search, 
  Trash2, 
  AlertTriangle, 
  ArrowRight, 
  RefreshCw,
  Box,
  LayoutGrid,
  Settings2
} from 'lucide-react';
import { useFirestore } from '@/firebase';
import { ProductService } from '@/services/product-service';
import { ProductRepository } from '@/firebase/firestore/product-repository';
import { IProduct, IInventory } from '@/types/product';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { collection, query, where, onSnapshot } from 'firebase/firestore';

interface MergedItem {
  product: IProduct;
  inventory: IInventory | null;
}

export default function ProductManagementPage() {
  const db = useFirestore();
  const { toast } = useToast();
  const [items, setItems] = useState<MergedItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock shop ID for demo purposes
  const shopId = "DEMO_SHOP_123";

  useEffect(() => {
    if (!db) return;

    // Real-time products subscription
    const q = query(
      collection(db, 'products'),
      where('shopId', '==', shopId),
      where('isDeleted', '==', false)
    );

    const unsubProducts = onSnapshot(q, async (snap) => {
      const products = snap.docs.map(d => ({ ...d.data(), id: d.id } as IProduct));
      
      // Fetch matching inventory (could be optimized with a separate sub)
      const inventorySnap = await Promise.all(products.map(p => {
        const repo = new ProductRepository(db);
        return repo.getInventory(p.id!);
      }));

      const merged = products.map((p, i) => ({
        product: p,
        inventory: inventorySnap[i]
      }));

      setItems(merged);
      setLoading(false);
    });

    return () => unsubProducts();
  }, [db]);

  const handleDelete = async (id: string) => {
    const service = new ProductService(db!);
    await service.deleteProduct(id);
    toast({ title: 'Product Deleted', description: 'Item has been removed from live catalog.' });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-headline font-bold">Product Inventory</h1>
          <p className="text-muted-foreground">Manage your catalog and monitor live stock levels across your shop.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button className="bg-primary hover:bg-primary/80">
            <Plus className="w-4 h-4 mr-2" /> Add Product
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <InventoryStat icon={Package} label="Total SKUs" value={items.length.toString()} color="text-primary" />
        <InventoryStat 
          icon={AlertTriangle} 
          label="Low Stock" 
          value={items.filter(i => (i.inventory?.quantity || 0) <= (i.inventory?.lowStockThreshold || 0)).length.toString()} 
          color="text-yellow-500" 
        />
        <InventoryStat icon={Box} label="Out of Stock" value={items.filter(i => (i.inventory?.quantity || 0) === 0).length.toString()} color="text-destructive" />
        <InventoryStat icon={LayoutGrid} label="Categories" value="Live" color="text-accent" />
      </div>

      <Card className="border-border bg-card/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search products by name..." className="pl-10 bg-secondary/30 border-none" />
            </div>
            <Button variant="outline" size="sm">
              <Settings2 className="w-4 h-4 mr-2" /> Batch Actions
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-20 text-center text-muted-foreground animate-pulse">Scanning live shelves...</div>
          ) : items.length === 0 ? (
            <div className="py-20 text-center text-muted-foreground flex flex-col items-center gap-4">
              <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center">
                <Package className="w-8 h-8 opacity-20" />
              </div>
              <p>Your inventory is empty. Start by adding your first product.</p>
              <Button variant="outline">Add First Product</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {items.map(({ product, inventory }) => {
                const isLowStock = (inventory?.quantity || 0) <= (inventory?.lowStockThreshold || 0);
                const progress = Math.min(((inventory?.quantity || 0) / 100) * 100, 100);

                return (
                  <Card key={product.id} className="bg-secondary/20 border-border group hover:border-primary/30 transition-all">
                    <CardContent className="p-4 space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex gap-3">
                          <div className="w-12 h-12 rounded-lg bg-background border border-border flex items-center justify-center overflow-hidden">
                            {product.imageUrl ? (
                              <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                            ) : (
                              <Package className="w-6 h-6 text-muted-foreground/30" />
                            )}
                          </div>
                          <div>
                            <h3 className="font-headline font-bold text-sm truncate w-[150px]">{product.name}</h3>
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{product.category}</p>
                          </div>
                        </div>
                        <Badge className={isLowStock ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' : 'bg-green-500/10 text-green-500 border-green-500/20'} variant="outline">
                          ₹{product.price}
                        </Badge>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[10px] uppercase tracking-widest font-bold">
                          <span className="text-muted-foreground">Stock Level</span>
                          <span className={isLowStock ? 'text-yellow-500' : 'text-primary'}>
                            {inventory?.quantity} Units
                          </span>
                        </div>
                        <Progress value={progress} className={`h-1.5 bg-background ${isLowStock ? '[&>div]:bg-yellow-500' : '[&>div]:bg-primary'}`} />
                      </div>

                      <div className="flex items-center gap-2 pt-2">
                        <Button variant="outline" size="sm" className="flex-1 text-xs h-8">
                          Edit
                        </Button>
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="h-8 w-8 text-destructive border-destructive/20 hover:bg-destructive/10"
                          onClick={() => handleDelete(product.id!)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        <Button size="icon" className="h-8 w-8 bg-primary">
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function InventoryStat({ icon: Icon, label, value, color }: any) {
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
