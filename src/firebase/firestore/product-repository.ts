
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
  writeBatch
} from 'firebase/firestore';
import { IProduct, IInventory } from '@/types/product';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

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

  async getShopProducts(shopId: string, pageSize: number = 10, lastDoc?: DocumentSnapshot) {
    let q = query(
      collection(this.db, 'products'),
      where('shopId', '==', shopId),
      where('isDeleted', '==', false),
      orderBy('createdAt', 'desc'),
      limit(pageSize)
    );

    if (lastDoc) {
      q = query(q, startAfter(lastDoc));
    }

    const snap = await getDocs(q);
    const products = snap.docs.map(d => d.data() as IProduct);
    
    return {
      products,
      lastDoc: snap.docs[snap.docs.length - 1]
    };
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
