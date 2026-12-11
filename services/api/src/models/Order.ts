import { Schema, model } from 'mongoose';
import type { Order, OrderStatus } from '@mirbozor/shared';

export const ORDER_STATUSES: OrderStatus[] = [
  'yangi',
  'tasdiqlangan',
  'tayyorlanmoqda',
  'yetkazilmoqda',
  'yakunlangan',
  'bekor_qilingan',
];

/** Buyurtma holatining ruxsat etilgan o'tishlari. */
export const STATUS_FLOW: Record<OrderStatus, OrderStatus[]> = {
  yangi: ['tasdiqlangan', 'bekor_qilingan'],
  tasdiqlangan: ['tayyorlanmoqda', 'bekor_qilingan'],
  tayyorlanmoqda: ['yetkazilmoqda', 'bekor_qilingan'],
  yetkazilmoqda: ['yakunlangan'],
  yakunlangan: [],
  bekor_qilingan: [],
};

const orderItemSchema = new Schema(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    buyerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: { type: [orderItemSchema], required: true, validate: (items: unknown[]) => items.length > 0 },
    total: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ORDER_STATUSES, default: 'yangi', index: true },
    /** Haqiqiy pul yechilmaydi — barcha buyurtmalar test rejimida. */
    test: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const OrderModel = model('Order', orderSchema);

export interface OrderSource {
  _id: unknown;
  buyerId: unknown;
  items: Array<{ productId: string; name: string; price: number; quantity: number }>;
  total: number;
  status: string;
  test: boolean;
  createdAt: Date;
}

export function toOrder(order: OrderSource): Order {
  return {
    id: String(order._id),
    buyerId: String(order.buyerId),
    items: order.items.map((item) => ({
      productId: item.productId,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    })),
    total: order.total,
    status: order.status as OrderStatus,
    test: order.test,
    createdAt: order.createdAt.toISOString(),
  };
}
