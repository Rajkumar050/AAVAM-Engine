
"use client";

import { useState } from "react";
import { Users, Search, MoreVertical, Shield, UserCheck, UserMinus, Plus } from "lucide-react";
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

const initialUsers = [
  { id: "1", name: "Alex Engineer", email: "alex@aavam.io", role: "Owner", status: "active", lastLogin: "10m ago" },
  { id: "2", name: "Sarah Architect", email: "sarah@aavam.io", role: "Admin", status: "active", lastLogin: "2h ago" },
  { id: "3", name: "Mike Dev", email: "mike@aavam.io", role: "Editor", status: "inactive", lastLogin: "3d ago" },
  { id: "4", name: "Emma Security", email: "emma@aavam.io", role: "Viewer", status: "active", lastLogin: "1h ago" },
];

export default function IdentityDashboard() {
  const [users, setUsers] = useState(initialUsers);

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
            <CardDescription className="uppercase tracking-widest text-[10px] font-bold text-accent">Active Sessions</CardDescription>
            <CardTitle className="font-headline text-2xl">42</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Current concurrent authentication tokens active globally.</p>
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
              <Input placeholder="Search users by email or ID..." className="pl-10 bg-secondary/30 border-none" />
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">Export CSV</Button>
              <Button variant="outline" size="sm">Audit Log</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="w-[250px]">User Identity</TableHead>
                <TableHead>System Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Activity</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id} className="border-border group hover:bg-secondary/20 transition-colors">
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center font-bold text-xs uppercase">
                        {user.name.charAt(0)}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm">{user.name}</span>
                        <span className="text-xs text-muted-foreground">{user.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <Shield className="w-3 h-3 text-primary" />
                      <span className="text-xs">{user.role}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={user.status === 'active' ? 'default' : 'secondary'} className="rounded-full text-[10px] px-2 py-0">
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{user.lastLogin}</TableCell>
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
        </CardContent>
      </Card>
    </div>
  );
}
