import { Schema, model } from 'mongoose';
import type { Product, ProductCategory } from '@mirbozor/shared';

const productSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    /** do'kon slug'i */
    shopId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    category: {
      type: String,
      required: true,
      enum: ['non', 'gosht', 'meva-sabzavot', 'kiyim', 'texnika', 'uy-rozgor', 'oziq-ovqat'],
    },
    /** so'mda, butun son */
    price: { type: Number, required: true, min: 0 },
    image: { type: String, default: '' },
    description: { type: String, default: '', maxlength: 500 },
    seller: { type: String, required: true, trim: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    district: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

export const ProductModel = model('Product', productSchema);

export interface ProductSource {
  slug: string;
  shopId: string;
  name: string;
  category: string;
  price: number;
  image: string;
  description: string;
  seller: string;
  stock: number;
  district: string;
}

export function toProduct(product: ProductSource): Product {
  return {
    id: product.slug,
    shopId: product.shopId,
    name: product.name,
    category: product.category as ProductCategory,
    price: product.price,
    image: product.image,
    description: product.description,
    seller: product.seller,
    stock: product.stock,
    district: product.district,
  };
}
