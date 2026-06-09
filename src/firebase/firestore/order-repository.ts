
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
  runTransaction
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
    return snap.data() as IOrder;
  }

  async getOrdersByCustomer(customerId: string): Promise<IOrder[]> {
    const q = query(
      collection(this.db, 'orders'),
      where('customerId', '==', customerId),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ ...d.data(), id: d.id } as IOrder));
  }

  async getOrdersByShop(shopId: string): Promise<IOrder[]> {
    const q = query(
      collection(this.db, 'orders'),
      where('shopId', '==', shopId),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ ...d.data(), id: d.id } as IOrder));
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
}
