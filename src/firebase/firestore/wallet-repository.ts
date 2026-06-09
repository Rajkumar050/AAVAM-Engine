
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
  Timestamp 
} from 'firebase/firestore';
import { IWallet } from '@/types/auth';
import { ITransaction } from '@/types/wallet';

export class WalletRepository {
  constructor(private db: Firestore) {}

  async getBalance(userId: string): Promise<number> {
    const docRef = doc(this.db, 'wallets', userId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return 0;
    return (snap.data() as IWallet).balance;
  }

  async getTransactionHistory(userId: string, limitCount: number = 20): Promise<ITransaction[]> {
    const q = query(
      collection(this.db, 'transactions'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    
    const snap = await getDocs(q);
    return snap.docs.map(d => {
      const data = d.data();
      return {
        ...data,
        id: d.id,
        createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : data.createdAt
      } as ITransaction;
    });
  }
}
