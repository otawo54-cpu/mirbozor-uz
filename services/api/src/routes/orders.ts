import { Router } from 'express';
import { z } from 'zod';
import type { Order, OrderStatus } from '@mirbozor/shared';
import { asyncHandler, HttpError, parseBody } from '../lib/http.js';
import { currentUser, requireAuth, requireRole } from '../auth.js';
import { OrderModel, STATUS_FLOW, toOrder } from '../models/Order.js';
import { ProductModel } from '../models/Product.js';
import { ShopModel } from '../models/Shop.js';

const router = Router();

const orderCreateSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        quantity: z.number().int('Miqdor butun son').min(1).max(999),
      }),
    )
    .min(1, "Kamida bitta mahsulot kerak"),
});

const statusSchema = z.object({
  status: z.enum(['yangi', 'tasdiqlangan', 'tayyorlanmoqda', 'yetkazilmoqda', 'yakunlangan', 'bekor_qilingan']),
});

/** Seller faqat o'z do'konidagi mahsulotlarga tegishli buyurtmalarni boshqaradi. */
async function sellerOwnsOrder(userId: string, items: Order['items']): Promise<boolean> {
  const shops = await ShopModel.find({ sellerId: userId }).select('slug').lean();
  const slugs = shops.map((shop) => shop.slug);
  if (slugs.length === 0) return false;
  const products = await ProductModel.find({ slug: { $in: items.map((item) => item.productId) } })
    .select('shopId')
    .lean();
  return (
    products.length === items.length && products.every((product) => slugs.includes(product.shopId))
  );
}

router.post(
  '/orders',
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = currentUser(req);
    const data = parseBody(orderCreateSchema, req.body);

    // Narxlar va qoldiq faqat bazadan olinadi — client yuborgan summaga ishonilmaydi.
    const products = await ProductModel.find({ slug: { $in: data.items.map((item) => item.productId) } }).lean();
    if (products.length !== data.items.length) {
      throw new HttpError(400, "Ba'zi mahsulotlar topilmadi");
    }

    const items = data.items.map((line) => {
      const product = products.find((entry) => entry.slug === line.productId);
      if (!product) throw new HttpError(400, 'Mahsulot topilmadi');
      if (product.stock < line.quantity) {
        throw new HttpError(400, `«${product.name}» uchun qoldiq yetarli emas (${product.stock} ta)`);
      }
      return {
        productId: product.slug,
        name: product.name,
        price: product.price,
        quantity: line.quantity,
      };
    });

    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const order = await OrderModel.create({
      buyerId: user.id,
      items,
      total,
      status: 'yangi',
      // To'lov provayderi ulanmagan — buyurtma test rejimida.
      test: true,
    });

    res.status(201).json({ order: toOrder(order) });
  }),
);

router.get(
  '/orders',
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = currentUser(req);
    let orders;

    if (user.role === 'admin') {
      orders = await OrderModel.find().sort({ createdAt: -1 }).limit(100).lean();
    } else if (user.role === 'seller') {
      const shops = await ShopModel.find({ sellerId: user.id }).select('slug').lean();
      const products = await ProductModel.find({ shopId: { $in: shops.map((shop) => shop.slug) } })
        .select('slug')
        .lean();
      orders = await OrderModel.find({ 'items.productId': { $in: products.map((product) => product.slug) } })
        .sort({ createdAt: -1 })
        .limit(100)
        .lean();
    } else {
      orders = await OrderModel.find({ buyerId: user.id }).sort({ createdAt: -1 }).limit(100).lean();
    }

    res.json({ orders: orders.map(toOrder) });
  }),
);

router.get(
  '/orders/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = currentUser(req);
    const order = await OrderModel.findById(req.params.id).lean();
    if (!order) throw new HttpError(404, 'Buyurtma topilmadi');

    const isBuyer = String(order.buyerId) === user.id;
    const isAdmin = user.role === 'admin';
    const isSeller = user.role === 'seller' && (await sellerOwnsOrder(user.id, toOrder(order).items));
    if (!isBuyer && !isAdmin && !isSeller) throw new HttpError(403, "Bu buyurtmani ko'rish mumkin emas");

    res.json({ order: toOrder(order) });
  }),
);

router.patch(
  '/orders/:id/status',
  requireAuth,
  requireRole('seller', 'admin'),
  asyncHandler(async (req, res) => {
    const user = currentUser(req);
    const { status } = parseBody(statusSchema, req.body) as { status: OrderStatus };

    const order = await OrderModel.findById(req.params.id);
    if (!order) throw new HttpError(404, 'Buyurtma topilmadi');

    if (user.role === 'seller' && !(await sellerOwnsOrder(user.id, toOrder(order).items))) {
      throw new HttpError(403, "Bu buyurtma sizning do'koningizga tegishli emas");
    }

    const current = order.status as OrderStatus;
    if (!STATUS_FLOW[current].includes(status)) {
      throw new HttpError(400, `«${current}» holatidan «${status}» ga o'tish mumkin emas`);
    }

    order.status = status;
    await order.save();
    res.json({ order: toOrder(order) });
  }),
);

export default router;
