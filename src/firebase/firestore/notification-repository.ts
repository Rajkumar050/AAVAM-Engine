
'use client';

import { 
  Firestore, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp,
  orderBy,
  limit,
  onSnapshot
} from 'firebase/firestore';
import { INotification } from '@/types/notification';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export class NotificationRepository {
  constructor(private db: Firestore) {}

  async create(notification: Omit<INotification, 'id'>): Promise<string> {
    const newDocRef = doc(collection(this.db, 'notifications'));
    const data = {
      ...notification,
      id: newDocRef.id,
      createdAt: serverTimestamp(),
    };

    setDoc(newDocRef, data).catch(async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: newDocRef.path,
        operation: 'create',
        requestResourceData: data,
      }));
    });

    return newDocRef.id;
  }

  async markAsRead(id: string) {
    const docRef = doc(this.db, 'notifications', id);
    const data = { isRead: true };

    updateDoc(docRef, data).catch(async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: docRef.path,
        operation: 'update',
        requestResourceData: data,
      }));
    });
  }

  async markAllAsRead(userId: string) {
    const q = query(
      collection(this.db, 'notifications'),
      where('userId', '==', userId),
      where('isRead', '==', false)
    );
    const snap = await getDocs(q);
    
    // In a real app, use a batch write here
    for (const d of snap.docs) {
      this.markAsRead(d.id);
    }
  }

  async getNotifications(userId: string, limitCount: number = 20): Promise<INotification[]> {
    const q = query(
      collection(this.db, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ ...d.data(), id: d.id } as INotification));
  }

  subscribeToNotifications(userId: string, callback: (notifications: INotification[]) => void) {
    const q = query(
      collection(this.db, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    return onSnapshot(q, (snap) => {
      const notifications = snap.docs.map(d => ({ ...d.data(), id: d.id } as INotification));
      callback(notifications);
    }, async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: collection(this.db, 'notifications').path,
        operation: 'list',
      }));
    });
  }
}
