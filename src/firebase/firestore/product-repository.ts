'use client';

import { 
  Firestore, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp,
  orderBy,
  limit,
  startAfter,
  DocumentSnapshot,
  writeBatch,
  onSnapshot
} from 'firebase/firestore';
import { IProduct, IInventory } from '@/types/product';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

export class ProductRepository {
  constructor(private db: Firestore) {}

  async createWithInventory(product: Omit<IProduct, 'id'>, inventory: IInventory): Promise<string> {
    const productRef = doc(collection(this.db, 'products'));
    const inventoryRef = doc(this.db, 'inventory', productRef.id);
    
    const productData = {
      ...product,
      id: productRef.id,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const inventoryData = {
      ...inventory,
      productId: productRef.id,
      updatedAt: serverTimestamp(),
    };

    const batch = writeBatch(this.db);
    batch.set(productRef, productData);
    batch.set(inventoryRef, inventoryData);

    batch.commit().catch(async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: productRef.path,
        operation: 'create',
        requestResourceData: productData,
      }));
    });

    return productRef.id;
  }

  subscribeToInventory(shopId: string, callback: (items: any[]) => void) {
    const collectionRef = collection(this.db, 'inventory');
    const q = query(
      collectionRef,
      where('shopId', '==', shopId)
    );

    return onSnapshot(q, (snap) => {
      const items = snap.docs.map(d => ({ ...d.data(), id: d.id }));
      callback(items);
    }, async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: collectionRef.path,
        operation: 'list',
      } satisfies SecurityRuleContext));
    });
  }

  async getInventory(productId: string): Promise<IInventory | null> {
    const docRef = doc(this.db, 'inventory', productId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return snap.data() as IInventory;
  }

  async updateInventory(productId: string, quantity: number) {
    const docRef = doc(this.db, 'inventory', productId);
    const data = { quantity, updatedAt: serverTimestamp() };
    
    updateDoc(docRef, data).catch(async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: docRef.path,
        operation: 'update',
        requestResourceData: data,
      }));
    });
  }

  async softDelete(productId: string) {
    const docRef = doc(this.db, 'products', productId);
    const data = { isDeleted: true, updatedAt: serverTimestamp() };

    updateDoc(docRef, data).catch(async (error) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: docRef.path,
        operation: 'update',
        requestResourceData: data,
      }));
    });
  }
}