# @mirbozor/api

MIRBOZOR backend API: JWT auth, katalog, sotuvchi mahsulot boshqaruvi va test buyurtmalar.

## Ishga tushirish

```bash
# repo ildizidan
cp services/api/.env.example services/api/.env   # MONGODB_URI ni to'ldiring
npm install
npm run seed      # demo do'kon va mahsulotlarni MongoDB'ga yuklaydi (idempotent)
npm run dev:api   # http://localhost:4000
```

Frontend `VITE_API_URL=http://localhost:4000` bo'lsa katalogni serverdan oladi;
API javob bermasa demo katalog bilan ishlashda davom etadi.

MongoDB ulanmagan bo'lsa ham server ishlaydi: `/api/health` javob beradi, qolgan
endpointlar `503` qaytaradi.

## Endpointlar

| Metod | Yo'l | Ruxsat | Izoh |
| --- | --- | --- | --- |
| GET | `/api/health` | — | Servis va DB holati |
| GET | `/api/catalog` | — | `{ shops, products }` — frontend kutgan shakl |
| GET | `/api/shops`, `/api/shops/:id` | — | Do'konlar va uning mahsulotlari |
| POST | `/api/shops` | seller, admin | Yangi do'kon (slug majburiy) |
| GET | `/api/products?shopId=&category=&q=` | — | Mahsulot qidirish |
| GET | `/api/products/:id` | — | Bitta mahsulot (slug) |
| POST/PATCH/DELETE | `/api/products...` | seller, admin | Sotuvchi faqat o'z do'konida |
| POST | `/api/auth/register` | — | `{ name, email, password, role? }` → token |
| POST | `/api/auth/login` | — | `{ email, password }` → token |
| GET | `/api/auth/me` | token | Joriy foydalanuvchi |
| POST | `/api/orders` | token | `{ items: [{ productId, quantity }] }` |
| GET | `/api/orders`, `/api/orders/:id` | token | Xaridor — o'ziniki, sotuvchi — o'z do'koni, admin — hammasi |
| PATCH | `/api/orders/:id/status` | seller, admin | Holat oqimi tekshiriladi |

Barcha buyurtmalar `test: true` bilan yaratiladi va narxlar serverda qayta
hisoblanadi — client yuborgan summaga ishonilmaydi.
