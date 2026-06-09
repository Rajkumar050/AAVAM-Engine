
'use client';

import { Firestore } from 'firebase/firestore';
import { ShopRepository } from '@/firebase/firestore/shop-repository';
import { CreateShopInput, IShop, GeoLocation } from '@/types/shop';

export class ShopService {
  private repo: ShopRepository;

  constructor(db: Firestore) {
    this.repo = new ShopRepository(db);
  }

  async createShop(input: CreateShopInput) {
    const shop: Omit<IShop, 'id'> = {
      ...input,
      status: 'PENDING',
      isOpen: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return this.repo.create(shop);
  }

  async approveShop(shopId: string) {
    return this.repo.updateStatus(shopId, 'APPROVED');
  }

  async rejectShop(shopId: string) {
    return this.repo.updateStatus(shopId, 'REJECTED');
  }

  async toggleShopOpen(shopId: string, isOpen: boolean) {
    return this.repo.toggleOpen(shopId, isOpen);
  }

  /**
   * getNearbyShops - Returns shops within a given radius (approximate using bounding box)
   * @param center Current user location
   * @param radiusKm Radius in kilometers
   */
  async getNearbyShops(center: GeoLocation, radiusKm: number = 5) {
    const kmInDegreeLat = 111.32;
    const kmInDegreeLng = 111.32 * Math.cos(center.latitude * (Math.PI / 180));

    const latDelta = radiusKm / kmInDegreeLat;
    const lngDelta = radiusKm / kmInDegreeLng;

    const minLat = center.latitude - latDelta;
    const maxLat = center.latitude + latDelta;
    const minLng = center.longitude - lngDelta;
    const maxLng = center.longitude + lngDelta;

    return this.repo.getNearbyShops(minLat, maxLat, minLng, maxLng);
  }
}
