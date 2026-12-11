import type { Product, Shop } from './index';

/**
 * Demo/seed katalogi — frontend API ulanmagan holatda shu ma'lumotlardan
 * foydalanadi, backend seed skripti esa xuddi shu yozuvlarni MongoDB'ga
 * yuklaydi. Shu sababli bir manbada saqlanadi.
 *
 * `id` qiymatlari barqaror (slug) — API ham shu id'larni qaytaradi.
 */
export const DEMO_SHOPS: Shop[] = [
  {
    id: 'shop-non',
    name: 'Non mahsulotlari',
    category: 'non',
    sellerName: 'Otabek nonvoy',
    district: 'Markaziy maydon',
    position: { x: -16, z: -10 },
    rating: 4.8,
    open: true,
  },
  {
    id: 'shop-gosht',
    name: "Go'sht bozori",
    category: 'gosht',
    sellerName: 'Sardor aka',
    district: 'Markaziy maydon',
    position: { x: -16, z: 5 },
    rating: 4.7,
    open: true,
  },
  {
    id: 'shop-oziq',
    name: 'Oziq-ovqat',
    category: 'oziq-ovqat',
    sellerName: 'Dilnoza opa',
    district: 'Markaziy maydon',
    position: { x: -16, z: 20 },
    rating: 4.6,
    open: true,
  },
  {
    id: 'shop-meva',
    name: 'Meva-sabzavot',
    category: 'meva-sabzavot',
    sellerName: 'Jasur dehqon',
    district: 'Markaziy maydon',
    position: { x: 16, z: -10 },
    rating: 4.9,
    open: true,
  },
  {
    id: 'shop-kiyim',
    name: 'Kiyim-kechak',
    category: 'kiyim',
    sellerName: 'Nilufar boutique',
    district: 'Markaziy maydon',
    position: { x: 16, z: 5 },
    rating: 4.5,
    open: true,
  },
  {
    id: 'shop-uy',
    name: "Uy-ro'zg'or",
    category: 'uy-rozgor',
    sellerName: 'Bekzod savdo',
    district: 'Markaziy maydon',
    position: { x: 16, z: 20 },
    rating: 4.4,
    open: true,
  },
  {
    id: 'shop-texnika',
    name: 'Texnika',
    category: 'texnika',
    sellerName: 'TechnoPlus',
    district: 'Markaziy maydon',
    position: { x: 0, z: 27 },
    rating: 4.6,
    open: true,
  },
];

const product = (
  id: string,
  shopId: string,
  name: string,
  category: Product['category'],
  price: number,
  description: string,
  seller: string,
  stock: number,
): Product => ({
  id,
  shopId,
  name,
  category,
  price,
  image: '',
  description,
  seller,
  stock,
  district: 'Markaziy maydon',
});

export const DEMO_PRODUCTS: Product[] = [
  product('p-non-1', 'shop-non', 'Obi non', 'non', 4000, "Tandirda pishirilgan issiq obi non, 400 g", 'Otabek nonvoy', 120),
  product('p-non-2', 'shop-non', 'Patir non', 'non', 7000, "Qatlamli patir, kunjut sepilgan, 600 g", 'Otabek nonvoy', 60),
  product('p-non-3', 'shop-non', 'Buxanka', 'non', 5000, "Yumshoq sutli buxanka, 350 g", 'Otabek nonvoy', 80),
  product('p-gosht-1', 'shop-gosht', "Mol go'shti (son)", 'gosht', 118000, "Yangi so'yilgan mol go'shti, 1 kg", 'Sardor aka', 25),
  product('p-gosht-2', 'shop-gosht', "Qo'y go'shti", 'gosht', 132000, "Tandir uchun mos qo'y go'shti, 1 kg", 'Sardor aka', 18),
  product('p-gosht-3', 'shop-gosht', 'Tovuq filesi', 'gosht', 46000, "Sovutilgan tovuq filesi, 1 kg", 'Sardor aka', 40),
  product('p-meva-1', 'shop-meva', 'Olma (Golden)', 'meva-sabzavot', 18000, "Farg'ona olmasi, 1 kg", 'Jasur dehqon', 200),
  product('p-meva-2', 'shop-meva', 'Pomidor', 'meva-sabzavot', 14000, "Issiqxonada yetishtirilgan pomidor, 1 kg", 'Jasur dehqon', 150),
  product('p-meva-3', 'shop-meva', 'Uzum (Husayni)', 'meva-sabzavot', 26000, "Shirin husayni uzum, 1 kg", 'Jasur dehqon', 70),
  product('p-meva-4', 'shop-meva', 'Kartoshka', 'meva-sabzavot', 9000, "Yangi hosil kartoshka, 1 kg", 'Jasur dehqon', 300),
  product('p-kiyim-1', 'shop-kiyim', "Erkaklar ko'ylagi", 'kiyim', 189000, "Paxta matodan tikilgan klassik ko'ylak", 'Nilufar boutique', 30),
  product('p-kiyim-2', 'shop-kiyim', "Ayollar ro'moli", 'kiyim', 145000, "Ipak aralash mato, atlas naqsh", 'Nilufar boutique', 45),
  product('p-kiyim-3', 'shop-kiyim', 'Charm kamar', 'kiyim', 120000, "Tabiiy charm, universal o'lcham", 'Nilufar boutique', 25),
  product('p-uy-1', 'shop-uy', 'Choy damlagich', 'uy-rozgor', 165000, "2,5 litr, zanglamas po'lat", 'Bekzod savdo', 22),
  product('p-uy-2', 'shop-uy', 'Paxta choyshab', 'uy-rozgor', 240000, "Ikki kishilik to'plam, 100% paxta", 'Bekzod savdo', 15),
  product('p-uy-3', 'shop-uy', 'Oshxona pichoq to‘plami', 'uy-rozgor', 320000, "6 dona, yog'och taglik bilan", 'Bekzod savdo', 10),
  product('p-tex-1', 'shop-texnika', 'Simsiz quloqchin', 'texnika', 890000, "Bluetooth 5.3, 30 soat batareya", 'TechnoPlus', 12),
  product('p-tex-2', 'shop-texnika', 'Blender', 'texnika', 1450000, "1200 W, 5 tezlik rejimi", 'TechnoPlus', 8),
  product('p-tex-3', 'shop-texnika', 'Smart soat', 'texnika', 2250000, "AMOLED ekran, yurak urish sensori", 'TechnoPlus', 6),
  product('p-oziq-1', 'shop-oziq', 'Quruq choy', 'oziq-ovqat', 32000, "O'zbek choyi, 500 g", 'Dilnoza opa', 90),
  product('p-oziq-2', 'shop-oziq', "O'simlik yog'i", 'oziq-ovqat', 28000, "Paxta yog'i, 1 litr", 'Dilnoza opa', 110),
  product('p-oziq-3', 'shop-oziq', 'Guruch (Lazer)', 'oziq-ovqat', 26000, "Oq guruch, 1 kg", 'Dilnoza opa', 140),
  product('p-oziq-4', 'shop-oziq', 'Asal', 'oziq-ovqat', 85000, "Tog' asali, 1 kg", 'Dilnoza opa', 35),
];
