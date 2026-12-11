import { Router } from 'express';
import { z } from 'zod';
import type { Role } from '@mirbozor/shared';
import { asyncHandler, HttpError, parseBody } from '../lib/http.js';
import { currentUser, requireAuth, requireRole } from '../auth.js';
import { ProductModel, toProduct } from '../models/Product.js';
import { ShopModel } from '../models/Shop.js';

const router = Router();

const categorySchema = z.enum([
  'non',
  'gosht',
  'meva-sabzavot',
  'kiyim',
  'texnika',
  'uy-rozgor',
  'oziq-ovqat',
]);

const productCreateSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/, "Slug faqat kichik lotin harflari, raqam va '-' bo'lishi mumkin"),
  shopId: z.string().trim().min(2),
  name: z.string().trim().min(2).max(100),
  category: categorySchema,
  price: z.number().int("Narx butun son bo'lishi kerak").min(0),
  image: z.string().trim().max(500).optional(),
  description: z.string().trim().max(500).optional(),
  stock: z.number().int().min(0),
});

const productUpdateSchema = productCreateSchema.partial().omit({ slug: true });

/** Seller faqat o'z do'koniga, admin istalgan do'konga mahsulot qo'shadi. */
async function assertShopAccess(role: Role, userId: string, shopId: string): Promise<void> {
  const shop = await ShopModel.findOne({ slug: shopId });
  if (!shop) throw new HttpError(404, "Do'kon topilmadi");
  if (role !== 'admin' && String(shop.sellerId ?? '') !== userId) {
    throw new HttpError(403, "Bu do'kon sizga tegishli emas");
  }
}

router.get(
  '/products',
  asyncHandler(async (req, res) => {
    const { shopId, category, q } = req.query;
    const filter: Record<string, unknown> = {};
    if (typeof shopId === 'string' && shopId) filter.shopId = shopId;
    if (typeof category === 'string' && category) filter.category = category;
    if (typeof q === 'string' && q.trim()) {
      filter.name = { $regex: q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    }

    const products = await ProductModel.find(filter).sort({ name: 1 }).lean();
    res.json({ products: products.map(toProduct) });
  }),
);

router.get(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const product = await ProductModel.findOne({ slug: req.params.id }).lean();
    if (!product) {
      res.status(404).json({ error: 'Mahsulot topilmadi' });
      return;
    }
    res.json({ product: toProduct(product) });
  }),
);

router.post(
  '/products',
  requireAuth,
  requireRole('seller', 'admin'),
  asyncHandler(async (req, res) => {
    const user = currentUser(req);
    const data = parseBody(productCreateSchema, req.body);
    await assertShopAccess(user.role, user.id, data.shopId);

    const duplicate = await ProductModel.findOne({ slug: data.slug });
    if (duplicate) throw new HttpError(409, 'Bu slug bilan mahsulot mavjud');

    const shop = await ShopModel.findOne({ slug: data.shopId }).lean();
    const product = await ProductModel.create({
      ...data,
      image: data.image ?? '',
      description: data.description ?? '',
      seller: shop?.sellerName ?? user.name,
      district: shop?.district ?? 'Markaziy maydon',
    });

    res.status(201).json({ product: toProduct(product) });
  }),
);

router.patch(
  '/products/:id',
  requireAuth,
  requireRole('seller', 'admin'),
  asyncHandler(async (req, res) => {
    const user = currentUser(req);
    const data = parseBody(productUpdateSchema, req.body);

    const product = await ProductModel.findOne({ slug: req.params.id });
    if (!product) throw new HttpError(404, 'Mahsulot topilmadi');
    await assertShopAccess(user.role, user.id, product.shopId);
    if (data.shopId && data.shopId !== product.shopId) {
      await assertShopAccess(user.role, user.id, data.shopId);
    }

    Object.assign(product, data);
    await product.save();
    res.json({ product: toProduct(product) });
  }),
);

router.delete(
  '/products/:id',
  requireAuth,
  requireRole('seller', 'admin'),
  asyncHandler(async (req, res) => {
    const user = currentUser(req);
    const product = await ProductModel.findOne({ slug: req.params.id });
    if (!product) throw new HttpError(404, 'Mahsulot topilmadi');
    await assertShopAccess(user.role, user.id, product.shopId);

    await product.deleteOne();
    res.status(204).end();
  }),
);

export default router;
