
export type ShopStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface IShop {
  id?: string;
  ownerId: string;
  name: string;
  status: ShopStatus;
  isOpen: boolean;
  latitude: number;
  longitude: number;
  address: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateShopInput {
  ownerId: string;
  name: string;
  latitude: number;
  longitude: number;
  address: string;
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
}
