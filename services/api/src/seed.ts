import { DEMO_PRODUCTS, DEMO_SHOPS } from '@mirbozor/shared';
import { connectDatabase, disconnectDatabase } from './db.js';
import { ProductModel } from './models/Product.js';
import { ShopModel } from './models/Shop.js';

/**
 * Demo katalogni MongoDB'ga yuklaydi. Idempotent: slug bo'yicha upsert qiladi,
 * shuning uchun bir necha marta ishga tushirish xavfsiz. Mavjud buyurtmalar
 * va foydalanuvchilar o'chirilmaydi.
 */
async function seed(): Promise<void> {
  await connectDatabase();

  let shops = 0;
  for (const shop of DEMO_SHOPS) {
    await ShopModel.updateOne(
      { slug: shop.id },
      {
        $set: {
          name: shop.name,
          category: shop.category,
          sellerName: shop.sellerName,
          district: shop.district,
          position: shop.position,
          rating: shop.rating,
          open: shop.open,
        },
        $setOnInsert: { slug: shop.id },
      },
      { upsert: true },
    );
    shops += 1;
  }

  let products = 0;
  for (const product of DEMO_PRODUCTS) {
    await ProductModel.updateOne(
      { slug: product.id },
      {
        $set: {
          shopId: product.shopId,
          name: product.name,
          category: product.category,
          price: product.price,
          image: product.image,
          description: product.description,
          seller: product.seller,
          stock: product.stock,
          district: product.district,
        },
        $setOnInsert: { slug: product.id },
      },
      { upsert: true },
    );
    products += 1;
  }

  console.log(`[seed] ${shops} ta do'kon va ${products} ta mahsulot yozildi`);
}

seed()
  .catch((error: unknown) => {
    console.error('[seed] xato:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => disconnectDatabase());
