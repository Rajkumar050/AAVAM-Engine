
export type OrderStatus = 
  | 'PLACED' 
  | 'CONFIRMED' 
  | 'PACKING' 
  | 'READY' 
  | 'OUT_FOR_DELIVERY' 
  | 'DELIVERED' 
  | 'CANCELLED';

export interface IOrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface IOrder {
  id?: string;
  customerId: string;
  shopId: string;
  totalAmount: number;
  status: OrderStatus;
  trackingId: string;
  items: IOrderItem[];
  rating?: number;
  review?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PlaceOrderInput {
  customerId: string;
  shopId: string;
  items: IOrderItem[];
}
