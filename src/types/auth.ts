
export interface IUser {
  uid: string;
  phone: string;
  role: 'customer' | 'admin' | 'retailer';
  isActive: boolean;
  fcmTokens?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IWallet {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
