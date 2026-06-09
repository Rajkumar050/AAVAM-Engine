
export type NotificationType = 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'ORDER_UPDATE' | 'WALLET_UPDATE';

export interface INotification {
  id?: string;
  userId: string;
  title: string;
  body: string;
  type: NotificationType;
  isRead: boolean;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export interface SendNotificationInput {
  userId: string;
  title: string;
  body: string;
  type: NotificationType;
  metadata?: Record<string, any>;
}
