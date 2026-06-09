
'use client';

import { 
  Firestore, 
  doc, 
  setDoc, 
  getDoc, 
  serverTimestamp, 
  Timestamp 
} from 'firebase/firestore';
import { IUser, IWallet } from '@/types/auth';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export class UserRepository {
  constructor(private db: Firestore) {}

  async create(user: IUser) {
    const docRef = doc(this.db, 'users', user.uid);
    const data = {
      ...user,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    
    setDoc(docRef, data)
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'create',
          requestResourceData: data,
        }));
      });
  }

  async getById(uid: string): Promise<IUser | null> {
    const docRef = doc(this.db, 'users', uid);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return snap.data() as IUser;
  }
}

export class WalletRepository {
  constructor(private db: Firestore) {}

  async create(wallet: IWallet) {
    const docRef = doc(this.db, 'wallets', wallet.userId);
    const data = {
      ...wallet,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    setDoc(docRef, data)
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'create',
          requestResourceData: data,
        }));
      });
  }
}
