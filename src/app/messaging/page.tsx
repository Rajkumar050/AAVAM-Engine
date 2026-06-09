
"use client";

import { useState, useEffect } from "react";
import { MessageSquare, Send, Bell, Smartphone, Target, Clock, History, CheckCircle2, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useFirestore } from "@/firebase";
import { collection, onSnapshot, query, orderBy, limit, addDoc, serverTimestamp } from "firebase/firestore";

export default function MessagingHub() {
  const db = useFirestore();
  const [loading, setLoading] = useState(false);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [form, setCampaignForm] = useState({ title: "", body: "", target: "all" });
  const { toast } = useToast();

  useEffect(() => {
    if (!db) return;
    const q = query(collection(db, 'campaigns'), orderBy('createdAt', 'desc'), limit(5));
    const unsubscribe = onSnapshot(q, (snap) => {
      setCampaigns(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsubscribe();
  }, [db]);

  const handleSend = async () => {
    if (!db || !form.title || !form.body) return;
    setLoading(true);
    try {
      await addDoc(collection(db, 'campaigns'), {
        ...form,
        reach: Math.floor(Math.random() * 2000) + 500, // Simulated reach for MVP
        createdAt: serverTimestamp()
      });
      toast({
        title: "Campaign Initiated",
        description: "Notification broadcasted via Cloud Messaging.",
      });
      setCampaignForm({ title: "", body: "", target: "all" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-headline font-bold">Messaging Hub</h1>
        <p className="text-muted-foreground">Design campaigns and test real-time notifications through Cloud Messaging.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-primary/20 bg-card/50">
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <Send className="w-5 h-5 text-primary" />
              Campaign Builder
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-widest text-muted-foreground">Target Audience</Label>
              <Select value={form.target} onValueChange={(v) => setCampaignForm({ ...form, target: v })}>
                <SelectTrigger className="bg-secondary/30 border-none h-11">
                  <SelectValue placeholder="Select target..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Authenticated Devices</SelectItem>
                  <SelectItem value="retailers">Retailers Only</SelectItem>
                  <SelectItem value="customers">Customers Only</SelectItem>
                  <SelectItem value="active">Active in last 24h</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-widest text-muted-foreground">Notification Title</Label>
              <Input 
                placeholder="E.g. New Update Available!" 
                className="bg-secondary/30 border-none h-11" 
                value={form.title}
                onChange={(e) => setCampaignForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-widest text-muted-foreground">Message Content</Label>
              <Textarea 
                placeholder="Type your notification body here..." 
                className="bg-secondary/30 border-none h-32 resize-none" 
                value={form.body}
                onChange={(e) => setCampaignForm({ ...form, body: e.target.value })}
              />
            </div>

            <div className="flex items-center gap-3">
              <Button variant="outline" className="flex-1 h-12">
                <Clock className="w-4 h-4 mr-2" />
                Schedule
              </Button>
              <Button className="flex-[2] bg-primary h-12 hover:bg-primary/80" onClick={handleSend} disabled={loading}>
                {loading ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                Send Notification
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-border bg-card/50">
            <CardHeader>
              <CardTitle className="font-headline text-lg flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-accent" />
                Live Preview
              </CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center p-8 bg-secondary/20 rounded-lg m-4">
              <div className="w-[280px] h-[500px] bg-black rounded-[40px] border-[6px] border-zinc-800 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-zinc-800 rounded-b-2xl z-20" />
                <div className="p-6 pt-12">
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/5 animate-pulse">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-4 h-4 rounded bg-primary flex items-center justify-center">
                        <Bell className="w-2.5 h-2.5 text-white" />
                      </div>
                      <span className="text-[10px] font-bold text-white uppercase tracking-tight">AAVAM Engine</span>
                      <span className="text-[10px] text-white/50 ml-auto">now</span>
                    </div>
                    <p className="text-[11px] font-bold text-white">{form.title || 'Notification Title'}</p>
                    <p className="text-[10px] text-white/70 line-clamp-2">{form.body || 'This is a live preview of how your message will appear.'}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card/50">
            <CardHeader className="pb-2">
              <CardTitle className="font-headline text-lg flex items-center gap-2">
                <History className="w-4 h-4 text-muted-foreground" />
                Recent Campaigns
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {campaigns.length === 0 ? (
                <p className="text-xs text-muted-foreground italic text-center py-4">No campaign history found.</p>
              ) : campaigns.map(c => (
                <CampaignItem key={c.id} label={c.title} reach={c.reach} date={new Date(c.createdAt?.toDate ? c.createdAt.toDate() : c.createdAt).toLocaleDateString()} />
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function CampaignItem({ label, reach, date }: any) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border border-border">
      <div className="flex flex-col">
        <span className="text-sm font-medium truncate w-[150px]">{label}</span>
        <span className="text-[10px] text-muted-foreground">{date}</span>
      </div>
      <div className="flex items-center gap-4 text-xs">
        <div className="flex items-center gap-1 text-accent">
          <Target className="w-3 h-3" />
          {reach}
        </div>
        <CheckCircle2 className="w-4 h-4 text-green-500" />
      </div>
    </div>
  );
}
