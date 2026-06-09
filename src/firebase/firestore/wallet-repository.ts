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
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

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
    }, async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: docRef.path,
        operation: 'get',
      } satisfies SecurityRuleContext));
    });
  }

  subscribeToTransactions(userId: string, callback: (txs: ITransaction[]) => void, limitCount: number = 20) {
    const collectionRef = collection(this.db, 'transactions');
    const q = query(
      collectionRef,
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
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : (data.createdAt ? new Date(data.createdAt) : new Date())
        } as ITransaction;
      });
      callback(txs);
    }, async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: collectionRef.path,
        operation: 'list',
      } satisfies SecurityRuleContext));
    });
  }

  async getBalance(userId: string): Promise<number> {
    const docRef = doc(this.db, 'wallets', userId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return 0;
    return (snap.data() as IWallet).balance;
  }
}