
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
  onSnapshot,
  Timestamp
} from 'firebase/firestore';
import { IPowerBuy, PowerBuyStatus } from '@/types/power-buy';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export class PowerBuyRepository {
  constructor(private db: Firestore) {}

  async create(powerBuy: Omit<IPowerBuy, 'id'>): Promise<string> {
    const newDocRef = doc(collection(this.db, 'powerbuys'));
    const data = {
      ...powerBuy,
      id: newDocRef.id,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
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

  async getById(id: string): Promise<IPowerBuy | null> {
    const docRef = doc(this.db, 'powerbuys', id);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return this.mapDoc(snap.data());
  }

  async update(id: string, data: Partial<IPowerBuy>) {
    const docRef = doc(this.db, 'powerbuys', id);
    const updateData = { ...data, updatedAt: serverTimestamp() };
    
    updateDoc(docRef, updateData).catch(async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: docRef.path,
        operation: 'update',
        requestResourceData: updateData,
      }));
    });
  }

  subscribeToOpenPowerBuys(callback: (deals: IPowerBuy[]) => void) {
    const q = query(
      collection(this.db, 'powerbuys'),
      where('status', '==', 'OPEN'),
      orderBy('expiresAt', 'asc')
    );

    return onSnapshot(q, (snap) => {
      const deals = snap.docs.map(d => this.mapDoc(d.data()));
      callback(deals);
    }, async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: collection(this.db, 'powerbuys').path,
        operation: 'list',
      }));
    });
  }

  private mapDoc(data: any): IPowerBuy {
    return {
      ...data,
      expiresAt: data.expiresAt instanceof Timestamp ? data.expiresAt.toDate() : new Date(data.expiresAt),
      createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(data.createdAt),
      updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : new Date(data.updatedAt),
      participants: (data.participants || []).map((p: any) => ({
        ...p,
        joinedAt: p.joinedAt instanceof Timestamp ? p.joinedAt.toDate() : new Date(p.joinedAt)
      }))
    } as IPowerBuy;
  }
}
