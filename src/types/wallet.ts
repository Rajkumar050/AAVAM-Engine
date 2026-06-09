
export type TransactionType = 
  | 'CREDIT' 
  | 'DEBIT' 
  | 'REFUND' 
  | 'REWARD' 
  | 'ORDER_PAYMENT' 
  | 'WALLET_TOPUP';

export type TransactionStatus = 'COMPLETED' | 'FAILED' | 'PENDING';

export interface ITransaction {
  id?: string;
  userId: string;
  amount: number;
  type: TransactionType;
  status: TransactionStatus;
  description: string;
  referenceId?: string;
  createdAt: Date;
}

export interface WalletTopUpInput {
  userId: string;
  amount: number;
  description?: string;
}
