import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, HttpError, parseBody } from '../lib/http.js';
import { currentUser, requireAuth, requireRole } from '../auth.js';
import { ProductModel, toProduct } from '../models/Product.js';
import { ShopModel, toShop } from '../models/Shop.js';

const router = Router();

/** Frontend `store/catalog.ts` kutgan shakl: { shops, products }. */
router.get(
  '/catalog',
  asyncHandler(async (_req, res) => {
    const [shops, products] = await Promise.all([
      ShopModel.find({ open: true }).sort({ name: 1 }).lean(),
      ProductModel.find().sort({ name: 1 }).lean(),
    ]);

    res.json({
      shops: shops.map(toShop),
      products: products.map(toProduct),
    });
  }),
);

router.get(
  '/shops',
  asyncHandler(async (_req, res) => {
    const shops = await ShopModel.find().sort({ name: 1 }).lean();
    res.json({ shops: shops.map(toShop) });
  }),
);

const shopCreateSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/, "Slug faqat kichik lotin harflari, raqam va '-' bo'lishi mumkin"),
  name: z.string().trim().min(2).max(80),
  category: z.enum(['non', 'gosht', 'meva-sabzavot', 'kiyim', 'texnika', 'uy-rozgor', 'oziq-ovqat']),
  district: z.string().trim().min(2).max(60).default('Markaziy maydon'),
  position: z.object({ x: z.number(), z: z.number() }).default({ x: 0, z: 0 }),
});

/** Sotuvchi o'z do'konini yaratadi (admin istalgan sotuvchi nomidan). */
router.post(
  '/shops',
  requireAuth,
  requireRole('seller', 'admin'),
  asyncHandler(async (req, res) => {
    const user = currentUser(req);
    const data = parseBody(shopCreateSchema, req.body);

    const existing = await ShopModel.findOne({ slug: data.slug });
    if (existing) throw new HttpError(409, 'Bu slug bilan do\'kon mavjud');

    const shop = await ShopModel.create({
      ...data,
      sellerId: user.id,
      sellerName: user.name,
      rating: 0,
      open: true,
    });

    res.status(201).json({ shop: toShop(shop) });
  }),
);

router.get(
  '/shops/:id',
  asyncHandler(async (req, res) => {
    const shop = await ShopModel.findOne({ slug: req.params.id }).lean();
    if (!shop) {
      res.status(404).json({ error: "Do'kon topilmadi" });
      return;
    }
    const products = await ProductModel.find({ shopId: shop.slug }).sort({ name: 1 }).lean();
    res.json({ shop: toShop(shop), products: products.map(toProduct) });
  }),
);

export default router;
