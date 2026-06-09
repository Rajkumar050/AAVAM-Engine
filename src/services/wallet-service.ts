
'use client';

import { 
  Firestore, 
  doc, 
  runTransaction, 
  collection, 
  serverTimestamp 
} from 'firebase/firestore';
import { WalletRepository } from '@/firebase/firestore/wallet-repository';
import { IWallet } from '@/types/auth';
import { ITransaction, WalletTopUpInput, TransactionType } from '@/types/wallet';

export class WalletService {
  private repo: WalletRepository;

  constructor(private db: Firestore) {
    this.repo = new WalletRepository(db);
  }

  async topUpWallet(input: WalletTopUpInput) {
    if (input.amount <= 0) throw new Error('Top up amount must be positive');

    const transactionId = doc(collection(this.db, 'transactions')).id;

    await runTransaction(this.db, async (transaction) => {
      const walletRef = doc(this.db, 'wallets', input.userId);
      const walletSnap = await transaction.get(walletRef);
      
      if (!walletSnap.exists()) {
        throw new Error('Wallet not found');
      }

      const currentBalance = (walletSnap.data() as IWallet).balance;
      const newBalance = currentBalance + input.amount;

      // Update Balance
      transaction.update(walletRef, {
        balance: newBalance,
        updatedAt: serverTimestamp()
      });

      // Log Transaction
      const transRef = doc(this.db, 'transactions', transactionId);
      const transData: ITransaction = {
        userId: input.userId,
        amount: input.amount,
        type: 'WALLET_TOPUP',
        status: 'COMPLETED',
        description: input.description || 'Wallet Top Up',
        createdAt: new Date()
      };

      transaction.set(transRef, {
        ...transData,
        createdAt: serverTimestamp()
      });
    });

    return transactionId;
  }

  /**
   * Internal method to credit wallet within an existing transaction
   */
  async creditWallet(
    transaction: any, // Firestore Transaction object
    userId: string, 
    amount: number, 
    type: TransactionType, 
    description: string,
    referenceId?: string
  ) {
    const walletRef = doc(this.db, 'wallets', userId);
    const walletSnap = await transaction.get(walletRef);
    if (!walletSnap.exists()) throw new Error('Wallet not found');

    const wallet = walletSnap.data() as IWallet;
    const newBalance = wallet.balance + amount;

    transaction.update(walletRef, {
      balance: newBalance,
      updatedAt: serverTimestamp()
    });

    const transRef = doc(collection(this.db, 'transactions'));
    transaction.set(transRef, {
      userId,
      amount,
      type,
      status: 'COMPLETED',
      description,
      referenceId,
      createdAt: serverTimestamp()
    });
  }

  /**
   * Internal method to debit wallet within an existing transaction
   */
  async debitWallet(
    transaction: any, // Firestore Transaction object
    userId: string, 
    amount: number, 
    type: TransactionType, 
    description: string,
    referenceId?: string
  ) {
    const walletRef = doc(this.db, 'wallets', userId);
    const walletSnap = await transaction.get(walletRef);
    if (!walletSnap.exists()) throw new Error('Wallet not found');

    const wallet = walletSnap.data() as IWallet;
    if (wallet.balance < amount) throw new Error('Insufficient wallet balance');

    const newBalance = wallet.balance - amount;

    transaction.update(walletRef, {
      balance: newBalance,
      updatedAt: serverTimestamp()
    });

    const transRef = doc(collection(this.db, 'transactions'));
    transaction.set(transRef, {
      userId,
      amount: -amount, // Record as negative for debit
      type,
      status: 'COMPLETED',
      description,
      referenceId,
      createdAt: serverTimestamp()
    });
  }
}
