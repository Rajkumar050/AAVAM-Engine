'use client';

import { 
  Firestore, 
  doc, 
  getDoc, 
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp,
  orderBy,
  onSnapshot,
  Timestamp
} from 'firebase/firestore';
import { IOrder, OrderStatus } from '@/types/order';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export class OrderRepository {
  constructor(private db: Firestore) {}

  async getById(id: string): Promise<IOrder | null> {
    const docRef = doc(this.db, 'orders', id);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return this.mapDoc(snap.data());
  }

  subscribeToOrdersByCustomer(customerId: string, callback: (orders: IOrder[]) => void) {
    const q = query(
      collection(this.db, 'orders'),
      where('customerId', '==', customerId),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, (snap) => {
      const orders = snap.docs.map(d => this.mapDoc(d.data()));
      callback(orders);
    }, (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: 'orders',
        operation: 'list',
      }));
    });
  }

  subscribeToOrdersByShop(shopId: string, callback: (orders: IOrder[]) => void) {
    const q = query(
      collection(this.db, 'orders'),
      where('shopId', '==', shopId),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, (snap) => {
      const orders = snap.docs.map(d => this.mapDoc(d.data()));
      callback(orders);
    });
  }

  async updateStatus(orderId: string, status: OrderStatus) {
    const docRef = doc(this.db, 'orders', orderId);
    const data = { status, updatedAt: serverTimestamp() };
    
    updateDoc(docRef, data).catch(async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: docRef.path,
        operation: 'update',
        requestResourceData: data,
      }));
    });
  }

  async addRating(orderId: string, rating: number, review?: string) {
    const docRef = doc(this.db, 'orders', orderId);
    const data = { rating, review, updatedAt: serverTimestamp() };
    
    updateDoc(docRef, data).catch(async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: docRef.path,
        operation: 'update',
        requestResourceData: data,
      }));
    });
  }

  private mapDoc(data: any): IOrder {
    return {
      ...data,
      createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : data.createdAt,
      updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : data.updatedAt,
    } as IOrder;
  }
}
