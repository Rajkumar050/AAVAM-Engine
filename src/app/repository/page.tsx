
"use client";

import { useState, useEffect } from "react";
import { Database, FolderOpen, FileText, Search, Plus, Filter, ArrowRight, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

const collections = [
  { name: "users", count: 1284, type: "Core" },
  { name: "orders", count: 4529, type: "Business" },
  { name: "products", count: 450, type: "Inventory" },
  { name: "transactions", count: 12490, type: "Financial" },
  { name: "analytics", count: 85000, type: "Log" },
];

const documents = [
  { id: "ORD_XJ921", date: "2024-05-20", customer: "user_882", total: "$124.00" },
  { id: "ORD_PQ212", date: "2024-05-19", customer: "user_119", total: "$45.99" },
  { id: "ORD_ZZ551", date: "2024-05-19", customer: "user_404", total: "$230.15" },
];

export default function RepositoryExplorer() {
  const [selectedCol, setSelectedCol] = useState("orders");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-full flex flex-col gap-6 animate-pulse opacity-50">
        <div className="h-20 bg-secondary/20 rounded-lg" />
        <div className="grid grid-cols-4 gap-6 flex-1">
          <div className="bg-secondary/20 rounded-lg" />
          <div className="col-span-3 bg-secondary/20 rounded-lg" />
        </div>
      </div>
    );
  }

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
            <CardTitle className="text-sm uppercase tracking-widest text-muted-foreground">Collections</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-0">
            <ScrollArea className="h-full max-h-[600px]">
              <div className="p-4 space-y-1">
                {collections.map((col) => (
                  <button
                    key={col.name}
                    onClick={() => setSelectedCol(col.name)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg transition-all group ${
                      selectedCol === col.name 
                        ? "bg-primary/10 text-primary border border-primary/20" 
                        : "hover:bg-secondary/50 text-muted-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <FolderOpen className={`w-4 h-4 ${selectedCol === col.name ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`} />
                      <span className={`text-sm font-medium ${selectedCol === col.name ? 'text-primary' : 'group-hover:text-foreground'}`}>
                        {col.name}
                      </span>
                    </div>
                    <Badge variant="outline" className="text-[10px] opacity-70 border-border group-hover:border-primary/30">
                      {col.count}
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
                  <Input placeholder="Filter by ID or property..." className="pl-9 h-9 bg-secondary/30 border-none" />
                </div>
              </div>
              <Button variant="ghost" size="sm" className="text-xs">
                <Filter className="w-3 h-3 mr-2" />
                Sort: Newest
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0 flex-1 min-h-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
              {documents.map((doc) => (
                <Card key={doc.id} className="bg-secondary/20 border-border hover:border-primary/40 transition-all cursor-pointer group">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs font-code font-bold">{doc.id}</span>
                      </div>
                      <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-1">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Properties</p>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <span className="text-muted-foreground">Date:</span>
                        <span className="text-right truncate">{doc.date}</span>
                        <span className="text-muted-foreground">Customer:</span>
                        <span className="text-right truncate">{doc.customer}</span>
                        <span className="text-muted-foreground">Total:</span>
                        <span className="text-right font-bold text-accent">{doc.total}</span>
                      </div>
                    </div>
                    <div className="h-px bg-border w-full" />
                    <Button variant="link" size="sm" className="w-full h-auto p-0 text-primary hover:text-primary/80 group/btn">
                      View full document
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
