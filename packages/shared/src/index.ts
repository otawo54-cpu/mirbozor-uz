/**
 * @mirbozor/shared — frontend, backend va kelajakdagi desktop/mobile
 * ilovalar o'rtasida umumiy bo'lgan tiplar va domеn qoidalar.
 * Bu papkada UI yoki Node'ga xos kod bo'lmasligi kerak.
 */

export type Role = 'admin' | 'seller' | 'buyer';

export type OrderStatus = 'yangi' | 'tasdiqlangan' | 'tayyorlanmoqda' | 'yetkazilmoqda' | 'yakunlangan' | 'bekor_qilingan';

export type ProductCategory =
  | 'non'
  | 'gosht'
  | 'meva-sabzavot'
  | 'kiyim'
  | 'texnika'
  | 'uy-rozgor'
  | 'oziq-ovqat';

export interface Shop {
  id: string;
  name: string;
  category: ProductCategory;
  sellerName: string;
  district: string;
  /** 3D sahnadagi joylashuv (metr) */
  position: { x: number; z: number };
  rating: number;
  open: boolean;
}

export interface Product {
  id: string;
  shopId: string;
  name: string;
  category: ProductCategory;
  /** Narx faqat so'mda, butun son. Serverda qayta tekshiriladi. */
  price: number;
  image: string;
  description: string;
  seller: string;
  stock: number;
  district: string;
}

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  buyerId: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  /** Test buyurtma ekanini bildiradi — haqiqiy pul yechilmaydi. */
  test: boolean;
  createdAt: string;
}

export interface UserPublic {
  id: string;
  name: string;
  email: string;
  role: Role;
  level: number;
  xp: number;
  coins: number;
  createdAt: string;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  yangi: 'Yangi',
  tasdiqlangan: 'Tasdiqlangan',
  tayyorlanmoqda: 'Tayyorlanmoqda',
  yetkazilmoqda: 'Yetkazilmoqda',
  yakunlangan: 'Yakunlangan',
  bekor_qilingan: 'Bekor qilingan',
};

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  non: 'Non mahsulotlari',
  gosht: "Go'sht bozori",
  'meva-sabzavot': 'Meva-sabzavot',
  kiyim: 'Kiyim-kechak',
  texnika: 'Texnika',
  'uy-rozgor': "Uy-ro'zg'or",
  'oziq-ovqat': 'Oziq-ovqat',
};

/** Narxni so'm formatida ko'rsatish (barcha platformalarda bir xil). */
export function formatSum(value: number): string {
  return new Intl.NumberFormat('uz-UZ').format(Math.round(value)) + " so'm";
}

/** Demo/seed katalogi — frontend fallback va backend seed uchun bir manba. */
export * from './catalog';

/** Savat summasi — narxlar serverdan kelgan qiymatlar asosida hisoblanadi. */
export function cartTotal(lines: CartLine[], products: Pick<Product, 'id' | 'price'>[]): number {
  return lines.reduce((sum, line) => {
    const product = products.find((p) => p.id === line.productId);
    return product ? sum + product.price * line.quantity : sum;
  }, 0);
}
