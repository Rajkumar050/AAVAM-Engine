
'use client';

import { 
  Firestore, 
  runTransaction, 
  doc, 
  serverTimestamp,
  collection,
  getDoc
} from 'firebase/firestore';
import { PowerBuyRepository } from '@/firebase/firestore/power-buy-repository';
import { CreatePowerBuyInput, JoinPowerBuyInput, IPowerBuy } from '@/types/power-buy';
import { WalletService } from './wallet-service';
import { OrderService } from './order-service';
import { NotificationService } from './notification-service';

export class PowerBuyService {
  private repo: PowerBuyRepository;
  private walletService: WalletService;
  private orderService: OrderService;
  private notificationService: NotificationService;

  constructor(private db: Firestore) {
    this.repo = new PowerBuyRepository(db);
    this.walletService = new WalletService(db);
    this.orderService = new OrderService(db);
    this.notificationService = new NotificationService(db);
  }

  async createPowerBuy(input: CreatePowerBuyInput): Promise<string> {
    const data: Omit<IPowerBuy, 'id'> = {
      productId: input.productId,
      shopId: input.shopId,
      targetQuantity: input.targetQuantity,
      currentQuantity: 0,
      price: input.price,
      status: 'OPEN',
      participants: [],
      expiresAt: input.expiresAt,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const id = await this.repo.create(data);
    return id;
  }

  async joinPowerBuy(input: JoinPowerBuyInput) {
    await runTransaction(this.db, async (transaction) => {
      const pbRef = doc(this.db, 'powerbuys', input.powerBuyId);
      const pbSnap = await transaction.get(pbRef);
      if (!pbSnap.exists()) throw new Error('Power Buy not found');

      const pb = pbSnap.data() as IPowerBuy;
      if (pb.status !== 'OPEN') throw new Error('Power Buy is no longer open');
      if (new Date() > (pb.expiresAt instanceof Object ? (pb.expiresAt as any).toDate() : new Date(pb.expiresAt))) {
        throw new Error('Power Buy has expired');
      }

      // Check if user already joined
      if (pb.participants.some(p => p.userId === input.userId)) {
        throw new Error('You have already joined this Power Buy');
      }

      const updatedParticipants = [
        ...pb.participants,
        {
          userId: input.userId,
          quantity: input.quantity,
          joinedAt: new Date()
        }
      ];

      const newQuantity = pb.currentQuantity + input.quantity;

      transaction.update(pbRef, {
        participants: updatedParticipants,
        currentQuantity: newQuantity,
        updatedAt: serverTimestamp()
      });

      // If threshold met, maybe mark as ready (optional state change)
    });
  }

  async triggerPowerBuy(powerBuyId: string) {
    await runTransaction(this.db, async (transaction) => {
      const pbRef = doc(this.db, 'powerbuys', powerBuyId);
      const pbSnap = await transaction.get(pbRef);
      if (!pbSnap.exists()) throw new Error('Power Buy not found');

      const pb = pbSnap.data() as IPowerBuy;
      if (pb.status !== 'OPEN') throw new Error('Only open deals can be triggered');
      if (pb.currentQuantity < pb.targetQuantity) {
        throw new Error('Target quantity threshold not met');
      }

      transaction.update(pbRef, {
        status: 'PROCESSING',
        updatedAt: serverTimestamp()
      });
    });

    // Post-trigger completion (normally would be a cloud function but here we call complete)
    await this.completePowerBuy(powerBuyId);
  }

  async completePowerBuy(powerBuyId: string) {
    const pb = await this.repo.getById(powerBuyId);
    if (!pb || pb.status !== 'PROCESSING') return;

    const productRef = doc(this.db, 'products', pb.productId);
    const prodSnap = await getDoc(productRef);
    const productName = prodSnap.exists() ? prodSnap.data()?.name : 'Product';

    for (const p of pb.participants) {
      try {
        const total = pb.price * p.quantity;
        
        // Use a separate transaction for each participant deduction/order to avoid massive transaction contention
        await runTransaction(this.db, async (tx) => {
          // Wallet deduction
          await this.walletService.debitWallet(
            tx,
            p.userId,
            total,
            'ORDER_PAYMENT',
            `Power Buy Payment: ${productName}`,
            pb.id
          );

          // Order generation
          const orderId = doc(collection(this.db, 'orders')).id;
          const trackingId = `PB-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
          const orderRef = doc(this.db, 'orders', orderId);

          tx.set(orderRef, {
            id: orderId,
            customerId: p.userId,
            shopId: pb.shopId,
            totalAmount: total,
            status: 'PLACED',
            trackingId,
            items: [{
              productId: pb.productId,
              name: productName,
              price: pb.price,
              quantity: p.quantity
            }],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          });
        });

        // Notify
        this.notificationService.sendNotification({
          userId: p.userId,
          title: 'Power Buy Successful!',
          body: `The deal for ${productName} has been triggered. Your order is placed.`,
          type: 'SUCCESS',
          metadata: { powerBuyId: pb.id }
        });

      } catch (e) {
        console.error(`Failed to process participant ${p.userId}:`, e);
        // In a real app, handle partial failures (refunds etc)
      }
    }

    await this.repo.update(powerBuyId, { status: 'COMPLETED' });
  }
}
