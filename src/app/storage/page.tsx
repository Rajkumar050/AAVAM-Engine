
"use client";

import { useState, useEffect } from "react";
import { HardDrive, File, Image as ImageIcon, Video, FileText, MoreVertical, Upload, Grid, List, Search, Download, Trash2, Link as LinkIcon, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useFirestore } from "@/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";

export default function StorageNavigator() {
  const db = useFirestore();
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [files, setFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!db) return;

    // Track file metadata in Firestore for real-time listing parity
    const q = query(collection(db, 'storage_metadata'), orderBy('updatedAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snap) => {
      setFiles(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [db]);

  const filteredFiles = files.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-headline font-bold">Object Storage</h1>
          <p className="text-muted-foreground">Project bucket explorer for production media and assets.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">Create Folder</Button>
          <Button className="bg-primary hover:bg-primary/80">
            <Upload className="w-4 h-4 mr-2" />
            Upload Assets
          </Button>
        </div>
      </div>

      <Card className="border-border bg-card/50">
        <CardHeader className="border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 flex-1">
              <div className="relative w-full max-w-md">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search files in bucket..." 
                  className="pl-9 bg-secondary/30 border-none"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="flex items-center gap-1 bg-secondary/30 p-1 rounded-lg">
              <Button 
                variant={view === 'grid' ? 'secondary' : 'ghost'} 
                size="icon" 
                className="h-8 w-8"
                onClick={() => setView('grid')}
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button 
                variant={view === 'list' ? 'secondary' : 'ghost'} 
                size="icon" 
                className="h-8 w-8"
                onClick={() => setView('list')}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {loading ? (
            <div className="py-20 text-center animate-pulse text-muted-foreground">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 opacity-20" />
              Mounting object repository...
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center gap-4 opacity-30">
              <HardDrive className="w-16 h-16" />
              <p className="text-lg">Project bucket is empty.</p>
              <Button variant="outline" size="sm">Explore Samples</Button>
            </div>
          ) : (
            <div className={view === 'grid' ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6" : "space-y-2"}>
              {filteredFiles.map((file) => (
                <FileItem key={file.id} file={file} view={view} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function FileItem({ file, view }: any) {
  const Icon = file.type === 'image' ? ImageIcon : file.type === 'video' ? Video : file.type === 'doc' ? FileText : File;
  
  if (view === 'list') {
    return (
      <div className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary/30 transition-colors border border-transparent hover:border-border group">
        <div className="flex items-center gap-4">
          <Icon className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm font-medium">{file.name}</span>
        </div>
        <div className="flex items-center gap-6">
          <span className="text-xs text-muted-foreground w-16 text-right">{file.size}</span>
          <span className="text-xs text-muted-foreground w-24 text-right">
            {new Date(file.updatedAt?.toDate ? file.updatedAt.toDate() : file.updatedAt).toLocaleDateString()}
          </span>
          <FileActions />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col group gap-2">
      <div className="aspect-square rounded-xl bg-secondary/20 border border-border flex items-center justify-center group-hover:border-primary/40 transition-all relative overflow-hidden">
        {file.type === 'image' ? (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent" />
        ) : null}
        {file.imageUrl ? (
          <img src={file.imageUrl} alt={file.name} className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-110 transition-transform" />
        ) : (
          <Icon className="w-10 h-10 text-muted-foreground group-hover:text-primary transition-colors relative z-10" />
        )}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 z-20">
          <Button size="icon" variant="ghost" className="h-8 w-8 text-white hover:text-primary"><Download className="w-4 h-4" /></Button>
          <Button size="icon" variant="ghost" className="h-8 w-8 text-white hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
        </div>
      </div>
      <div className="flex items-start justify-between">
        <div className="flex flex-col min-w-0">
          <span className="text-xs font-medium truncate leading-none">{file.name}</span>
          <span className="text-[10px] text-muted-foreground mt-1 uppercase tracking-widest">{file.size} • {file.type}</span>
        </div>
        <FileActions />
      </div>
    </div>
  );
}

function FileActions() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity">
          <MoreVertical className="w-3 h-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>File Operations</DropdownMenuLabel>
        <DropdownMenuItem className="flex items-center gap-2">
          <LinkIcon className="w-4 h-4" /> Copy public URL
        </DropdownMenuItem>
        <DropdownMenuItem className="flex items-center gap-2">
          <Download className="w-4 h-4" /> Download
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="flex items-center gap-2 text-destructive">
          <Trash2 className="w-4 h-4" /> Delete Permanently
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
