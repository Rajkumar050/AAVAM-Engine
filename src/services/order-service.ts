
'use client';

import { 
  Firestore, 
  doc, 
  runTransaction, 
  collection, 
  serverTimestamp 
} from 'firebase/firestore';
import { IOrder, PlaceOrderInput, OrderStatus } from '@/types/order';
import { IWallet } from '@/types/auth';
import { IInventory } from '@/types/product';
import { OrderRepository } from '@/firebase/firestore/order-repository';

export class OrderService {
  private orderRepo: OrderRepository;

  constructor(private db: Firestore) {
    this.orderRepo = new OrderRepository(db);
  }

  async placeOrder(input: PlaceOrderInput): Promise<string> {
    const totalAmount = input.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const minOrderAmount = 100; // Example validation

    if (totalAmount < minOrderAmount) {
      throw new Error(`Minimum order amount is ₹${minOrderAmount}`);
    }

    const orderId = doc(collection(this.db, 'orders')).id;
    const trackingId = `AVM-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

    await runTransaction(this.db, async (transaction) => {
      // 1. Validate Wallet
      const walletRef = doc(this.db, 'wallets', input.customerId);
      const walletSnap = await transaction.get(walletRef);
      if (!walletSnap.exists()) throw new Error('Wallet not found');
      
      const walletData = walletSnap.data() as IWallet;
      if (walletData.balance < totalAmount) {
        throw new Error('Insufficient wallet balance');
      }

      // 2. Validate and Update Inventory
      for (const item of input.items) {
        const inventoryRef = doc(this.db, 'inventory', item.productId);
        const invSnap = await transaction.get(inventoryRef);
        if (!invSnap.exists()) throw new Error(`Inventory not found for ${item.name}`);
        
        const invData = invSnap.data() as IInventory;
        if (invData.quantity < item.quantity) {
          throw new Error(`Insufficient stock for ${item.name}`);
        }

        // Deduct stock
        transaction.update(inventoryRef, {
          quantity: invData.quantity - item.quantity,
          updatedAt: serverTimestamp()
        });
      }

      // 3. Deduct Wallet Balance
      transaction.update(walletRef, {
        balance: walletData.balance - totalAmount,
        updatedAt: serverTimestamp()
      });

      // 4. Create Order
      const orderRef = doc(this.db, 'orders', orderId);
      const orderData: IOrder = {
        id: orderId,
        customerId: input.customerId,
        shopId: input.shopId,
        totalAmount,
        status: 'PLACED',
        trackingId,
        items: input.items,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Use serverTimestamp for the actual write
      transaction.set(orderRef, {
        ...orderData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    });

    return orderId;
  }

  async cancelOrder(orderId: string, customerId: string) {
    await runTransaction(this.db, async (transaction) => {
      const orderRef = doc(this.db, 'orders', orderId);
      const orderSnap = await transaction.get(orderRef);
      if (!orderSnap.exists()) throw new Error('Order not found');
      
      const order = orderSnap.data() as IOrder;
      if (order.status !== 'PLACED') {
        throw new Error('Only PLACED orders can be cancelled');
      }

      // Refund Wallet
      const walletRef = doc(this.db, 'wallets', customerId);
      const walletSnap = await transaction.get(walletRef);
      if (walletSnap.exists()) {
        const wallet = walletSnap.data() as IWallet;
        transaction.update(walletRef, {
          balance: wallet.balance + order.totalAmount,
          updatedAt: serverTimestamp()
        });
      }

      // Refund Stock
      for (const item of order.items) {
        const inventoryRef = doc(this.db, 'inventory', item.productId);
        const invSnap = await transaction.get(inventoryRef);
        if (invSnap.exists()) {
          const inv = invSnap.data() as IInventory;
          transaction.update(inventoryRef, {
            quantity: inv.quantity + item.quantity,
            updatedAt: serverTimestamp()
          });
        }
      }

      // Update Order Status
      transaction.update(orderRef, {
        status: 'CANCELLED',
        updatedAt: serverTimestamp()
      });
    });
  }

  async updateStatus(orderId: string, status: OrderStatus) {
    return this.orderRepo.updateStatus(orderId, status);
  }

  async rateOrder(orderId: string, rating: number, review?: string) {
    return this.orderRepo.addRating(orderId, rating, review);
  }
}
