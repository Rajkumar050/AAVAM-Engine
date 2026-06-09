"use client";

import { useState, useEffect } from "react";
import { Database, FolderOpen, FileText, Search, Plus, Filter, ArrowRight, ExternalLink, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useFirestore, useUser } from "@/firebase";
import { collection, onSnapshot, query, limit } from "firebase/firestore";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

// Valid collection names derived from backend.json
const CORE_COLLECTIONS = [
  { name: "users", type: "Core" },
  { name: "shops", type: "Business" },
  { name: "products", type: "Inventory" },
  { name: "orders", type: "Business" },
  { name: "wallets", type: "Financial" },
  { name: "transactions", type: "Financial" },
  { name: "bids", type: "Negotiation" },
  { name: "powerbuys", type: "Group Buy" },
  { name: "notifications", type: "Alerts" },
];

export default function RepositoryExplorer() {
  const db = useFirestore();
  const { user } = useUser();
  const [selectedCol, setSelectedCol] = useState("users");
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!db || !mounted || !user) return;

    setLoading(true);
    const colRef = collection(db, selectedCol);
    const q = query(colRef, limit(24));
    const unsubscribe = onSnapshot(q, (snap) => {
      setDocuments(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    }, async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: colRef.path,
        operation: 'list',
      } satisfies SecurityRuleContext));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [db, selectedCol, mounted, user]);

  if (!mounted) return null;

  const filteredDocs = documents.filter(doc => 
    doc.id.toLowerCase().includes(search.toLowerCase()) || 
    JSON.stringify(doc).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-headline font-bold">Firestore Explorer</h1>
          <p className="text-muted-foreground">Advanced visualization of your production data repositories.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="border-primary/20 bg-primary/5 text-primary">
            <Database className="w-4 h-4 mr-2" />
            Backup Collection
          </Button>
          <Button className="bg-primary hover:bg-primary/80">
            <Plus className="w-4 h-4 mr-2" />
            New Document
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-0">
        <Card className="lg:col-span-1 border-border bg-card/50 flex flex-col">
          <CardHeader className="pb-2 border-b border-border">
            <CardTitle className="text-sm uppercase tracking-widest text-muted-foreground font-bold">Collections</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-0">
            <ScrollArea className="h-full max-h-[700px]">
              <div className="p-4 space-y-1">
                {CORE_COLLECTIONS.map((col) => (
                  <button
                    key={col.name}
                    onClick={() => setSelectedCol(col.name)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg transition-all group ${
                      selectedCol === col.name 
                        ? "bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(var(--primary),0.1)]" 
                        : "hover:bg-secondary/50 text-muted-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <FolderOpen className={`w-4 h-4 ${selectedCol === col.name ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`} />
                      <span className={`text-sm font-medium uppercase tracking-tight ${selectedCol === col.name ? 'text-primary' : 'group-hover:text-foreground'}`}>
                        {col.name}
                      </span>
                    </div>
                    <Badge variant="outline" className="text-[9px] uppercase font-bold opacity-70 border-border group-hover:border-primary/30">
                      {col.type}
                    </Badge>
                  </button>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 border-border bg-card/50 flex flex-col">
          <CardHeader className="border-b border-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Badge className="bg-primary text-primary-foreground font-headline px-3 py-1">/{selectedCol}</Badge>
                <div className="relative w-64">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="Filter records..." 
                    className="pl-9 h-9 bg-secondary/30 border-none" 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>
              <Button variant="ghost" size="sm" className="text-xs">
                <Filter className="w-3 h-3 mr-2" />
                Sort: Newest
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0 flex-1 min-h-0">
            {!user ? (
              <div className="py-20 text-center text-muted-foreground italic">Auth required to explore partition data...</div>
            ) : loading ? (
              <div className="py-20 text-center animate-pulse text-muted-foreground">
                <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 opacity-20" />
                Scanning cluster partition...
              </div>
            ) : filteredDocs.length === 0 ? (
              <div className="py-20 text-center text-muted-foreground flex flex-col items-center gap-4">
                <FileText className="w-12 h-12 opacity-10" />
                <p>No documents found in this collection.</p>
                <Button variant="outline" size="sm">Create First Record</Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
                {filteredDocs.map((doc) => (
                  <Card key={doc.id} className="bg-secondary/20 border-border hover:border-primary/40 transition-all cursor-pointer group">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-muted-foreground" />
                          <span className="text-[10px] font-code font-bold uppercase text-primary">{doc.id.slice(0, 12)}</span>
                        </div>
                        <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-1">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Document Sample</p>
                        <div className="bg-black/20 p-2 rounded text-[10px] font-code overflow-hidden whitespace-pre-wrap line-clamp-4">
                          {JSON.stringify(doc, null, 2)}
                        </div>
                      </div>
                      <div className="h-px bg-border w-full" />
                      <Button variant="link" size="sm" className="w-full h-auto p-0 text-primary hover:text-primary/80 group/btn">
                        View details
                        <ArrowRight className="w-3 h-3 ml-1 transition-transform group-hover/btn:translate-x-1" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
                <button className="border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center gap-2 p-6 hover:bg-secondary/20 transition-colors group">
                  <Plus className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
                  <span className="text-sm font-headline text-muted-foreground">Create Entry</span>
                </button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}