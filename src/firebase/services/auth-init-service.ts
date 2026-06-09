
'use client';

import { Firestore } from 'firebase/firestore';
import { UserRepository, WalletRepository } from '@/firebase/firestore/repositories';
import { IUser, IWallet } from '@/types/auth';

export class AuthInitService {
  private userRepo: UserRepository;
  private walletRepo: WalletRepository;

  constructor(db: Firestore) {
    this.userRepo = new UserRepository(db);
    this.walletRepo = new WalletRepository(db);
  }

  /**
   * Initializes a new user profile and wallet if they don't exist.
   * This acts as the client-side equivalent of an 'onUserCreated' trigger.
   */
  async initializeNewUser(uid: string, phone: string) {
    const existingUser = await this.userRepo.getById(uid);
    
    if (!existingUser) {
      const newUser: IUser = {
        uid,
        phone,
        role: 'customer',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const newWallet: IWallet = {
        id: uid, // Using UID as wallet ID for simplicity in 1:1 mapping
        userId: uid,
        balance: 0,
        currency: 'INR',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Perform creations
      this.userRepo.create(newUser);
      this.walletRepo.create(newWallet);
    }
  }
}
