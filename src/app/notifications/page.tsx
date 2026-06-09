
'use client';

import { useState, useEffect } from 'react';
import { 
  Bell, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  XCircle, 
  MessageSquare,
  Clock,
  CheckCheck,
  Trash2,
  RefreshCw,
  Search
} from 'lucide-react';
import { useFirestore, useUser } from '@/firebase';
import { NotificationRepository } from '@/firebase/firestore/notification-repository';
import { NotificationService } from '@/services/notification-service';
import { INotification, NotificationType } from '@/types/notification';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const TYPE_CONFIG: Record<NotificationType, { icon: any, color: string, bg: string }> = {
  INFO: { icon: Info, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  SUCCESS: { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10' },
  WARNING: { icon: AlertTriangle, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  ERROR: { icon: XCircle, color: 'text-red-500', bg: 'bg-red-500/10' },
  ORDER_UPDATE: { icon: RefreshCw, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  WALLET_UPDATE: { icon: RefreshCw, color: 'text-cyan-500', bg: 'bg-cyan-500/10' },
};

export default function NotificationsPage() {
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<INotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'ALL' | 'UNREAD'>('ALL');

  useEffect(() => {
    if (!db || !user) return;

    const repo = new NotificationRepository(db);
    const unsubscribe = repo.subscribeToNotifications(user.uid, (data) => {
      setNotifications(data);
      setLoading(false);
    });

    // Request FCM permission on mount
    const service = new NotificationService(db);
    service.requestPermissionAndGetToken(user.uid);

    return () => unsubscribe();
  }, [db, user]);

  const handleMarkAsRead = async (id: string) => {
    try {
      const service = new NotificationService(db!);
      await service.markAsRead(id);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to update notification.' });
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const service = new NotificationService(db!);
      await service.markAllAsRead(user!.uid);
      toast({ title: 'Success', description: 'All notifications marked as read.' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Action failed.' });
    }
  };

  const filteredNotifications = activeTab === 'UNREAD' 
    ? notifications.filter(n => !n.isRead) 
    : notifications;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-headline font-bold">Notifications</h1>
          <p className="text-muted-foreground">Stay updated with order status, wallet activity, and system alerts.</p>
        </div>
        <Button variant="outline" onClick={handleMarkAllAsRead} disabled={notifications.every(n => n.isRead)}>
          <CheckCheck className="w-4 h-4 mr-2" /> Mark all as read
        </Button>
      </div>

      <Tabs defaultValue="ALL" onValueChange={(v) => setActiveTab(v as any)}>
        <TabsList className="bg-secondary/50 p-1 h-12 w-full lg:w-[300px]">
          <TabsTrigger value="ALL" className="flex-1">All Activity</TabsTrigger>
          <TabsTrigger value="UNREAD" className="flex-1">
            Unread
            {notifications.filter(n => !n.isRead).length > 0 && (
              <Badge className="ml-2 h-5 w-5 p-0 flex items-center justify-center bg-primary">
                {notifications.filter(n => !n.isRead).length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <Card className="mt-6 border-border bg-card/50">
          <CardHeader className="pb-4">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search notifications..." className="pl-10 bg-secondary/30 border-none" />
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="py-20 text-center animate-pulse text-muted-foreground flex flex-col items-center gap-4">
                <RefreshCw className="w-8 h-8 animate-spin opacity-20" />
                Retrieving your alerts...
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="py-20 text-center flex flex-col items-center gap-4">
                <div className="p-4 bg-secondary/50 rounded-full">
                  <Bell className="w-8 h-8 opacity-10" />
                </div>
                <p className="text-muted-foreground">No notifications found.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredNotifications.map((notif) => {
                  const Config = TYPE_CONFIG[notif.type] || TYPE_CONFIG.INFO;
                  const Icon = Config.icon;

                  return (
                    <div 
                      key={notif.id} 
                      className={`flex items-start justify-between p-4 rounded-xl border transition-all group ${
                        notif.isRead 
                          ? 'bg-secondary/10 border-transparent hover:border-border' 
                          : 'bg-primary/5 border-primary/20 hover:bg-primary/10'
                      }`}
                    >
                      <div className="flex items-start gap-4 flex-1">
                        <div className={`p-2.5 rounded-lg ${Config.bg} ${Config.color}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className={`font-bold text-sm ${notif.isRead ? 'text-muted-foreground' : 'text-foreground'}`}>
                              {notif.title}
                            </h3>
                            {!notif.isRead && <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />}
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                            {notif.body}
                          </p>
                          <div className="flex items-center gap-3 text-[10px] text-muted-foreground uppercase tracking-widest pt-1">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {notif.createdAt instanceof Date ? notif.createdAt.toLocaleTimeString() : 'Just now'}
                            </span>
                            <span>•</span>
                            <span className="font-bold">{notif.type.replace('_', ' ')}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {!notif.isRead && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 text-xs text-primary hover:bg-primary/10"
                            onClick={() => handleMarkAsRead(notif.id!)}
                          >
                            Mark as read
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </Tabs>
    </div>
  );
}
