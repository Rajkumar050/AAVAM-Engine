'use client';

import { 
  Firestore, 
  doc, 
  getDoc, 
  collection, 
  query, 
  where, 
  getDocs, 
  orderBy, 
  limit,
  onSnapshot,
  Timestamp 
} from 'firebase/firestore';
import { IWallet } from '@/types/auth';
import { ITransaction } from '@/types/wallet';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export class WalletRepository {
  constructor(private db: Firestore) {}

  subscribeToBalance(userId: string, callback: (balance: number) => void) {
    const docRef = doc(this.db, 'wallets', userId);
    return onSnapshot(docRef, (snap) => {
      if (snap.exists()) {
        callback((snap.data() as IWallet).balance);
      } else {
        callback(0);
      }
    }, (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: docRef.path,
        operation: 'get',
      }));
    });
  }

  subscribeToTransactions(userId: string, callback: (txs: ITransaction[]) => void, limitCount: number = 20) {
    const q = query(
      collection(this.db, 'transactions'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    
    return onSnapshot(q, (snap) => {
      const txs = snap.docs.map(d => {
        const data = d.data();
        return {
          ...data,
          id: d.id,
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : data.createdAt
        } as ITransaction;
      });
      callback(txs);
    });
  }

  async getBalance(userId: string): Promise<number> {
    const docRef = doc(this.db, 'wallets', userId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return 0;
    return (snap.data() as IWallet).balance;
  }
}
