
"use client";

import { ShieldAlert, Terminal, Clock, Server, AlertTriangle, Bug, XCircle, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const errorLogs = [
  { id: "LOG-9921", type: "Critical", service: "Auth", message: "JWT Signature Mismatch", timestamp: "2m ago" },
  { id: "LOG-9922", type: "Warning", service: "Firestore", message: "Exceeded Query Depth Limit", timestamp: "15m ago" },
  { id: "LOG-9923", type: "Error", service: "Functions", message: "Connection Timeout: Stripe API", timestamp: "45m ago" },
  { id: "LOG-9924", type: "Error", service: "Storage", message: "Access Denied: static/assets/logo.png", timestamp: "1h ago" },
  { id: "LOG-9925", type: "Warning", service: "FCM", message: "Topic 'announcements' payload too large", timestamp: "3h ago" },
];

export default function ErrorConsole() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-headline font-bold">Centralized Error Console</h1>
          <p className="text-muted-foreground">Live monitor for global project exceptions and middleware failures.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="text-destructive border-destructive/20 hover:bg-destructive/10">
            <Trash2 className="w-4 h-4 mr-2" />
            Clear Logs
          </Button>
          <Button className="bg-primary hover:bg-primary/80">
            <ShieldAlert className="w-4 h-4 mr-2" />
            System Health: Stable
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <ErrorStat icon={Bug} label="Open Issues" value="14" color="text-red-500" />
        <ErrorStat icon={AlertTriangle} label="Avg Triage Time" value="22m" color="text-yellow-500" />
        <ErrorStat icon={Server} label="Uptime Score" value="99.99%" color="text-green-500" />
        <ErrorStat icon={Terminal} label="Log Volume" value="4k/hr" color="text-primary" />
      </div>

      <Card className="border-destructive/20 bg-card/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-headline flex items-center gap-2">
              <Terminal className="w-5 h-5 text-destructive" />
              Runtime Trace Logs
            </CardTitle>
            <Badge variant="outline" className="border-destructive/20 text-destructive bg-destructive/5">LIVE FEED</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead>Log ID</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead className="w-[40%]">Message</TableHead>
                <TableHead>Time</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {errorLogs.map((log) => (
                <TableRow key={log.id} className="border-border group hover:bg-secondary/20 transition-colors">
                  <TableCell className="font-code text-xs text-muted-foreground">{log.id}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] uppercase font-bold border-border">{log.service}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${
                        log.type === 'Critical' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 
                        log.type === 'Error' ? 'bg-orange-500' : 'bg-yellow-500'
                      }`} />
                      <span className="text-xs font-semibold">{log.type}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-xs font-code text-foreground">{log.message}</p>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {log.timestamp}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="text-xs hover:text-primary transition-colors">
                      Investigate
                    </Button>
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

function ErrorStat({ icon: Icon, label, value, color }: any) {
  return (
    <Card className="bg-secondary/10 border-border">
      <CardContent className="pt-6">
        <div className="flex items-center gap-4">
          <div className={`p-2 rounded-lg bg-secondary/30 ${color}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">{label}</p>
            <p className="text-xl font-headline font-bold">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
