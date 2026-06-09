
export interface IProduct {
  id?: string;
  shopId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IInventory {
  productId: string;
  shopId: string;
  quantity: number;
  lowStockThreshold: number;
  updatedAt: Date;
}

export interface CreateProductInput {
  shopId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  initialQuantity: number;
  lowStockThreshold?: number;
}

export interface InventoryUpdateInput {
  productId: string;
  quantity: number;
}
