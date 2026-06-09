
export type PowerBuyStatus = 'OPEN' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';

export interface IPowerBuyParticipant {
  userId: string;
  quantity: number;
  joinedAt: Date;
}

export interface IPowerBuy {
  id?: string;
  productId: string;
  shopId: string;
  targetQuantity: number;
  currentQuantity: number;
  price: number;
  status: PowerBuyStatus;
  participants: IPowerBuyParticipant[];
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePowerBuyInput {
  productId: string;
  shopId: string;
  targetQuantity: number;
  price: number;
  expiresAt: Date;
}

export interface JoinPowerBuyInput {
  powerBuyId: string;
  userId: string;
  quantity: number;
}
