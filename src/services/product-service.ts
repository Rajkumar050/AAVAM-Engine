
'use client';

import { Firestore, DocumentSnapshot } from 'firebase/firestore';
import { ProductRepository } from '@/firebase/firestore/product-repository';
import { CreateProductInput, IProduct, IInventory } from '@/types/product';

export class ProductService {
  private repo: ProductRepository;

  constructor(db: Firestore) {
    this.repo = new ProductRepository(db);
  }

  async addProduct(input: CreateProductInput) {
    const product: Omit<IProduct, 'id'> = {
      shopId: input.shopId,
      name: input.name,
      description: input.description,
      price: input.price,
      category: input.category,
      imageUrl: input.imageUrl,
      isDeleted: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const inventory: IInventory = {
      productId: '', // Set by repository
      shopId: input.shopId,
      quantity: input.initialQuantity,
      lowStockThreshold: input.lowStockThreshold || 5,
      updatedAt: new Date(),
    };

    return this.repo.createWithInventory(product, inventory);
  }

  async getShopInventory(shopId: string, pageSize: number = 10, lastDoc?: DocumentSnapshot) {
    const { products, lastDoc: nextLastDoc } = await this.repo.getShopProducts(shopId, pageSize, lastDoc);
    
    const inventoryPromises = products.map(p => this.repo.getInventory(p.id!));
    const inventoryResults = await Promise.all(inventoryPromises);

    const merged = products.map((p, i) => ({
      product: p,
      inventory: inventoryResults[i]
    }));

    return {
      items: merged,
      lastDoc: nextLastDoc
    };
  }

  async updateStock(productId: string, quantity: number) {
    return this.repo.updateInventory(productId, quantity);
  }

  async deleteProduct(productId: string) {
    return this.repo.softDelete(productId);
  }
}
