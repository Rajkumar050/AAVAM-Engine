
'use client';

import { Firestore, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { NotificationRepository } from '@/firebase/firestore/notification-repository';
import { SendNotificationInput, INotification } from '@/types/notification';
import { getFirebaseApp } from '@/firebase';

export class NotificationService {
  private repo: NotificationRepository;

  constructor(private db: Firestore) {
    this.repo = new NotificationRepository(db);
  }

  async requestPermissionAndGetToken(userId: string): Promise<string | null> {
    if (typeof window === 'undefined') return null;

    try {
      const messaging = getMessaging(getFirebaseApp());
      const permission = await Notification.requestPermission();
      
      if (permission === 'granted') {
        const token = await getToken(messaging, {
          vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY // Ensure this is set in .env
        });

        if (token) {
          // Register token in user profile
          const userRef = doc(this.db, 'users', userId);
          await updateDoc(userRef, {
            fcmTokens: arrayUnion(token)
          });
          return token;
        }
      }
    } catch (error) {
      console.error('FCM registration failed:', error);
    }
    return null;
  }

  async sendNotification(input: SendNotificationInput) {
    const notification: Omit<INotification, 'id'> = {
      userId: input.userId,
      title: input.title,
      body: input.body,
      type: input.type,
      isRead: false,
      metadata: input.metadata,
      createdAt: new Date(),
    };

    return this.repo.create(notification);
  }

  async getNotifications(userId: string) {
    return this.repo.getNotifications(userId);
  }

  async markAsRead(notificationId: string) {
    return this.repo.markAsRead(notificationId);
  }

  async markAllAsRead(userId: string) {
    return this.repo.markAllAsRead(userId);
  }

  onForegroundMessage(callback: (payload: any) => void) {
    if (typeof window === 'undefined') return () => {};
    const messaging = getMessaging(getFirebaseApp());
    return onMessage(messaging, callback);
  }
}
