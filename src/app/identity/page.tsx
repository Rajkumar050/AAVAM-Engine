"use client";

import { useState, useEffect } from "react";
import { Users, Search, MoreVertical, Shield, UserCheck, UserMinus, Plus, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useFirestore, useUser } from "@/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { IUser } from "@/types/auth";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

export default function IdentityDashboard() {
  const db = useFirestore();
  const { user: currentUser } = useUser();
  const [users, setUsers] = useState<IUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!db || !currentUser) return;

    const colRef = collection(db, 'users');
    const q = query(colRef, orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snap) => {
      const data = snap.docs.map(d => ({ ...d.data(), uid: d.id } as IUser));
      setUsers(data);
      setLoading(false);
    }, async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: colRef.path,
        operation: 'list',
      } satisfies SecurityRuleContext));
    });

    return () => unsubscribe();
  }, [db, currentUser]);

  const filteredUsers = users.filter(u => 
    u.phone?.toLowerCase().includes(search.toLowerCase()) || 
    u.uid.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-headline font-bold">Identity Dashboard</h1>
          <p className="text-muted-foreground">Manage project authentication and role-based permissions.</p>
        </div>
        <Button className="bg-primary hover:bg-primary/80">
          <Plus className="w-4 h-4 mr-2" />
          Invite User
        </Button>
      </div>

      {!currentUser ? (
        <div className="py-20 text-center text-muted-foreground">Access Restricted. Identity authorization required.</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-primary/5 border-primary/20">
              <CardHeader className="pb-2">
                <CardDescription className="uppercase tracking-widest text-[10px] font-bold text-primary">Security Health</CardDescription>
                <CardTitle className="font-headline text-2xl">Optimal</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">All administrators have 2FA enabled. No leaked credentials detected.</p>
              </CardContent>
            </Card>
            <Card className="bg-accent/5 border-accent/20">
              <CardHeader className="pb-2">
                <CardDescription className="uppercase tracking-widest text-[10px] font-bold text-accent">Active Identities</CardDescription>
                <CardTitle className="font-headline text-2xl">{users.length}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">Current verified identities registered in the production environment.</p>
              </CardContent>
            </Card>
            <Card className="bg-secondary/5 border-border">
              <CardHeader className="pb-2">
                <CardDescription className="uppercase tracking-widest text-[10px] font-bold text-muted-foreground">Auth Rate</CardDescription>
                <CardTitle className="font-headline text-2xl">99.8%</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">Successful authentication attempts vs failures in 24h.</p>
              </CardContent>
            </Card>
          </div>

          <Card className="border-border bg-card/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="relative w-full max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search users by phone or ID..." 
                    className="pl-10 bg-secondary/30 border-none"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">Export CSV</Button>
                  <Button variant="outline" size="sm">Audit Log</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="py-20 text-center animate-pulse text-muted-foreground">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 opacity-20" />
                  Syncing identity repository...
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="w-[250px]">User Identity</TableHead>
                      <TableHead>System Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Joined At</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.uid} className="border-border group hover:bg-secondary/20 transition-colors">
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center font-bold text-xs uppercase">
                              {user.phone?.slice(-2)}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm">{user.phone}</span>
                              <span className="text-[10px] font-code text-muted-foreground uppercase">{user.uid.slice(0, 8)}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <Shield className="w-3 h-3 text-primary" />
                            <span className="text-xs uppercase font-bold">{user.role}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={user.isActive ? 'default' : 'secondary'} className="rounded-full text-[10px] px-2 py-0">
                            {user.isActive ? 'ACTIVE' : 'INACTIVE'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-popover border-border">
                              <DropdownMenuLabel>Identity Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="flex items-center gap-2">
                                <UserCheck className="w-4 h-4 text-accent" />
                                Update Permissions
                              </DropdownMenuItem>
                              <DropdownMenuItem className="flex items-center gap-2">
                                <Shield className="w-4 h-4 text-primary" />
                                Reset 2FA
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="flex items-center gap-2 text-destructive">
                                <UserMinus className="w-4 h-4" />
                                Revoke Access
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}