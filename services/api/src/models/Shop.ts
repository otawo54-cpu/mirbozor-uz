import { Schema, model } from 'mongoose';
import type { ProductCategory, Shop } from '@mirbozor/shared';

const shopSchema = new Schema(
  {
    /** tashqi barqaror identifikator (demo katalogdagi id bilan bir xil) */
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    category: {
      type: String,
      required: true,
      enum: ['non', 'gosht', 'meva-sabzavot', 'kiyim', 'texnika', 'uy-rozgor', 'oziq-ovqat'],
    },
    sellerName: { type: String, required: true, trim: true, maxlength: 60 },
    sellerId: { type: Schema.Types.ObjectId, ref: 'User' },
    district: { type: String, required: true, trim: true },
    position: {
      x: { type: Number, required: true },
      z: { type: Number, required: true },
    },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    open: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const ShopModel = model('Shop', shopSchema);

export interface ShopSource {
  slug: string;
  name: string;
  category: string;
  sellerName: string;
  district: string;
  position?: { x: number; z: number } | null;
  rating: number;
  open: boolean;
}

export function toShop(shop: ShopSource): Shop {
  return {
    id: shop.slug,
    name: shop.name,
    category: shop.category as ProductCategory,
    sellerName: shop.sellerName,
    district: shop.district,
    position: { x: shop.position?.x ?? 0, z: shop.position?.z ?? 0 },
    rating: shop.rating,
    open: shop.open,
  };
}
