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
import { IBid, BidStatus } from '@/types/bid';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

export class BidRepository {
  constructor(private db: Firestore) {}

  async create(bid: Omit<IBid, 'id'>): Promise<string> {
    const newDocRef = doc(collection(this.db, 'bids'));
    const data = {
      ...bid,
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

  async getById(id: string): Promise<IBid | null> {
    const docRef = doc(this.db, 'bids', id);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return this.mapDoc(snap.data());
  }

  async updateStatus(id: string, status: BidStatus, additionalData: Partial<IBid> = {}) {
    const docRef = doc(this.db, 'bids', id);
    const data = { ...additionalData, status, updatedAt: serverTimestamp() };
    
    updateDoc(docRef, data).catch(async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: docRef.path,
        operation: 'update',
        requestResourceData: data,
      }));
    });
  }

  subscribeToCustomerBids(customerId: string, callback: (bids: IBid[]) => void) {
    const collectionRef = collection(this.db, 'bids');
    const q = query(
      collectionRef,
      where('customerId', '==', customerId),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, (snap) => {
      const bids = snap.docs.map(d => this.mapDoc(d.data()));
      callback(bids);
    }, async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: collectionRef.path,
        operation: 'list',
      } satisfies SecurityRuleContext));
    });
  }

  subscribeToActiveBidsForRetailers(callback: (bids: IBid[]) => void) {
    const collectionRef = collection(this.db, 'bids');
    const q = query(
      collectionRef,
      where('status', 'in', ['OPEN', 'COUNTERED']),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, (snap) => {
      const bids = snap.docs.map(d => this.mapDoc(d.data()));
      callback(bids);
    }, async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: collectionRef.path,
        operation: 'list',
      } satisfies SecurityRuleContext));
    });
  }

  private mapDoc(data: any): IBid {
    return {
      ...data,
      expiresAt: data.expiresAt instanceof Timestamp ? data.expiresAt.toDate() : (data.expiresAt ? new Date(data.expiresAt) : new Date()),
      createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : (data.createdAt ? new Date(data.createdAt) : new Date()),
      updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : (data.updatedAt ? new Date(data.updatedAt) : new Date()),
    } as IBid;
  }
}