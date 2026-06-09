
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
  orderBy
} from 'firebase/firestore';
import { IShop, ShopStatus } from '@/types/shop';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export class ShopRepository {
  constructor(private db: Firestore) {}

  async create(shop: Omit<IShop, 'id'>): Promise<string> {
    const newDocRef = doc(collection(this.db, 'shops'));
    const data = {
      ...shop,
      id: newDocRef.id,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    setDoc(newDocRef, data)
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: newDocRef.path,
          operation: 'create',
          requestResourceData: data,
        }));
      });
    
    return newDocRef.id;
  }

  async getById(id: string): Promise<IShop | null> {
    const docRef = doc(this.db, 'shops', id);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return snap.data() as IShop;
  }

  async updateStatus(id: string, status: ShopStatus) {
    const docRef = doc(this.db, 'shops', id);
    const data = { status, updatedAt: serverTimestamp() };
    
    updateDoc(docRef, data)
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data,
        }));
      });
  }

  async toggleOpen(id: string, isOpen: boolean) {
    const docRef = doc(this.db, 'shops', id);
    const data = { isOpen, updatedAt: serverTimestamp() };

    updateDoc(docRef, data)
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data,
        }));
      });
  }

  async getShopsByStatus(status: ShopStatus): Promise<IShop[]> {
    const q = query(
      collection(this.db, 'shops'), 
      where('status', '==', status),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ ...d.data(), id: d.id } as IShop));
  }

  async getNearbyShops(minLat: number, maxLat: number, minLng: number, maxLng: number): Promise<IShop[]> {
    const q = query(
      collection(this.db, 'shops'),
      where('status', '==', 'APPROVED'),
      where('latitude', '>=', minLat),
      where('latitude', '<=', maxLat)
    );
    
    const snap = await getDocs(q);
    // Client-side filtering for longitude as Firestore doesn't support multiple range inequalities
    return snap.docs
      .map(d => ({ ...d.data(), id: d.id } as IShop))
      .filter(shop => shop.longitude >= minLng && shop.longitude <= maxLng);
  }
}
