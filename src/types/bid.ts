
import { IOrderItem } from './order';

export type BidStatus = 'OPEN' | 'RESPONDED' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED' | 'COUNTERED';

export interface IBid {
  id?: string;
  customerId: string;
  responderId?: string; // Shop owner ID who responded
  status: BidStatus;
  items: IOrderItem[];
  initialPrice: number;
  currentPrice: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateBidInput {
  customerId: string;
  items: IOrderItem[];
  initialPrice: number;
  latitude: number;
  longitude: number;
}

export interface RespondBidInput {
  bidId: string;
  responderId: string;
  price: number;
}
