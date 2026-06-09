
'use client';

import { 
  Firestore, 
  runTransaction, 
  doc, 
  serverTimestamp 
} from 'firebase/firestore';
import { BidRepository } from '@/firebase/firestore/bid-repository';
import { CreateBidInput, IBid, RespondBidInput } from '@/types/bid';
import { ShopService } from './shop-service';
import { NotificationService } from './notification-service';
import { OrderService } from './order-service';

export class BidService {
  private repo: BidRepository;
  private shopService: ShopService;
  private notificationService: NotificationService;
  private orderService: OrderService;

  constructor(private db: Firestore) {
    this.repo = new BidRepository(db);
    this.shopService = new ShopService(db);
    this.notificationService = new NotificationService(db);
    this.orderService = new OrderService(db);
  }

  async initiateBidding(input: CreateBidInput): Promise<string> {
    const nearbyShops = await this.shopService.getNearbyShops({
      latitude: input.latitude,
      longitude: input.longitude
    }, 5);

    if (nearbyShops.length === 0) {
      throw new Error('No active shops found nearby.');
    }

    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + 120);

    const bidData: Omit<IBid, 'id'> = {
      customerId: input.customerId,
      status: 'OPEN',
      items: input.items,
      initialPrice: input.initialPrice,
      currentPrice: input.initialPrice,
      expiresAt,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const bidId = await this.repo.create(bidData);

    for (const shop of nearbyShops) {
      this.notificationService.sendNotification({
        userId: shop.ownerId,
        title: 'New Bid Received!',
        body: `A customer is looking for ${input.items.length} items. Initial price: ₹${input.initialPrice}`,
        type: 'INFO',
        metadata: { bidId }
      });
    }

    return bidId;
  }

  async respondToBid(input: RespondBidInput) {
    const bid = await this.repo.getById(input.bidId);
    if (!bid || bid.status !== 'OPEN') throw new Error('Bid is no longer active');

    await this.repo.updateStatus(input.bidId, 'RESPONDED', {
      responderId: input.responderId,
      currentPrice: input.price
    });

    this.notificationService.sendNotification({
      userId: bid.customerId,
      title: 'Counter Offer Received',
      body: `A retailer has responded to your bid with ₹${input.price}`,
      type: 'INFO',
      metadata: { bidId: input.bidId }
    });
  }

  async acceptBid(bidId: string, shopId: string) {
    await runTransaction(this.db, async (transaction) => {
      const bidRef = doc(this.db, 'bids', bidId);
      const bidSnap = await transaction.get(bidRef);
      if (!bidSnap.exists()) throw new Error('Bid not found');

      const bid = bidSnap.data() as IBid;
      if (bid.status !== 'RESPONDED' && bid.status !== 'COUNTERED') {
        throw new Error('Bid cannot be accepted in its current state');
      }

      // Update Bid Status
      transaction.update(bidRef, {
        status: 'ACCEPTED',
        updatedAt: serverTimestamp()
      });

      // Atomic order creation using the existing transaction to avoid nesting
      await this.orderService.placeOrderWithTransaction(transaction, {
        customerId: bid.customerId,
        shopId: shopId,
        items: bid.items
      });
    });
  }

  async checkExpiration(bidId: string) {
    const bid = await this.repo.getById(bidId);
    if (bid && bid.status === 'OPEN' && new Date() > bid.expiresAt) {
      await this.repo.updateStatus(bidId, 'EXPIRED');
    }
  }
}
