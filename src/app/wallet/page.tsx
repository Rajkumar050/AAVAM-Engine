
'use client';

import { useState, useEffect } from 'react';
import { 
  Wallet as WalletIcon, 
  History, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Plus, 
  RefreshCw,
  CreditCard,
  Coins,
  CheckCircle2
} from 'lucide-react';
import { useFirestore, useUser } from '@/firebase';
import { WalletRepository } from '@/firebase/firestore/wallet-repository';
import { WalletService } from '@/services/wallet-service';
import { ITransaction } from '@/types/wallet';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";

export default function WalletPage() {
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  
  const [balance, setBalance] = useState<number>(0);
  const [transactions, setTransactions] = useState<ITransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [topUpAmount, setTopUpAmount] = useState<string>('');
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (!db || !user) return;
    loadWalletData();
  }, [db, user]);

  const loadWalletData = async () => {
    setLoading(true);
    try {
      const repo = new WalletRepository(db!);
      const [bal, history] = await Promise.all([
        repo.getBalance(user!.uid),
        repo.getTransactionHistory(user!.uid)
      ]);
      setBalance(bal);
      setTransactions(history);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to load wallet data.' });
    } finally {
      setLoading(false);
    }
  };

  const handleTopUp = async () => {
    const amount = parseFloat(topUpAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({ variant: 'destructive', title: 'Invalid Amount', description: 'Please enter a valid amount.' });
      return;
    }

    setActionLoading(true);
    try {
      const service = new WalletService(db!);
      await service.topUpWallet({
        userId: user!.uid,
        amount,
        description: 'Self Top-up'
      });
      toast({ title: 'Success', description: `₹${amount} added to your wallet.` });
      setIsTopUpOpen(false);
      setTopUpAmount('');
      loadWalletData();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Top-up Failed', description: error.message });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-headline font-bold">AAVAM Wallet</h1>
          <p className="text-muted-foreground">Manage your digital funds and track expenditures.</p>
        </div>
        <Button variant="outline" onClick={loadWalletData}>
          <RefreshCw className="w-4 h-4 mr-2" /> Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 border-primary/20 bg-primary/5">
          <CardHeader>
            <CardDescription className="uppercase tracking-widest text-[10px] font-bold text-primary">Available Balance</CardDescription>
            <CardTitle className="text-4xl font-headline font-bold">₹{balance.toLocaleString()}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              Fully functional & Verified
            </div>
            <Dialog open={isTopUpOpen} onOpenChange={setIsTopUpOpen}>
              <DialogTrigger asChild>
                <Button className="w-full bg-primary hover:bg-primary/80 h-12">
                  <Plus className="w-4 h-4 mr-2" /> Top Up Wallet
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border">
                <DialogHeader>
                  <DialogTitle>Add Funds</DialogTitle>
                  <DialogDescription>Enter the amount you wish to add to your AAVAM wallet.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Amount (INR)</label>
                    <div className="relative">
                      <Coins className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input 
                        placeholder="500" 
                        className="pl-10 bg-secondary/30" 
                        type="number"
                        value={topUpAmount}
                        onChange={(e) => setTopUpAmount(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[100, 500, 1000].map(amt => (
                      <Button 
                        key={amt} 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setTopUpAmount(amt.toString())}
                        className="h-10"
                      >
                        + ₹{amt}
                      </Button>
                    ))}
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="ghost" onClick={() => setIsTopUpOpen(false)}>Cancel</Button>
                  <Button onClick={handleTopUp} disabled={actionLoading}>
                    {actionLoading ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : <CreditCard className="w-4 h-4 mr-2" />}
                    Confirm Top Up
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 border-border bg-card/50">
          <CardHeader>
            <CardTitle className="font-headline text-xl flex items-center gap-2">
              <History className="w-5 h-5 text-accent" />
              Transaction History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="py-20 text-center animate-pulse text-muted-foreground">Syncing ledger...</div>
            ) : transactions.length === 0 ? (
              <div className="py-20 text-center flex flex-col items-center gap-4">
                <History className="w-12 h-12 opacity-10" />
                <p className="text-muted-foreground">No transactions recorded yet.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {transactions.map((tx) => {
                  const isCredit = tx.amount > 0;
                  return (
                    <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/20 border border-transparent hover:border-border group transition-all">
                      <div className="flex items-center gap-4">
                        <div className={`p-2 rounded-lg ${isCredit ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                          {isCredit ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{tx.description}</p>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{tx.type} • {tx.createdAt.toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold ${isCredit ? 'text-green-500' : 'text-red-500'}`}>
                          {isCredit ? '+' : ''}{tx.amount.toLocaleString()}
                        </p>
                        <Badge variant="outline" className="text-[9px] h-4 py-0 border-border opacity-50">{tx.status}</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
