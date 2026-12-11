# MIRBOZOR — Loyiha holati hisoboti

**Sana:** 2026-yil 25-noyabr
**Tekshirilgan:** kod tuzilmasi, oxirgi o'zgarish vaqtlari, `typecheck` natijalari (git tarixi mavjud emas)

---

## 1. Qisqa xulosa

Loyiha — `mirbozor/` monorepo: **web** (React + Three.js), **api** (Express + MongoDB), **shared** (tiplar/katalog), **game-core** (o'yin logikasi).

Ish **backend API qatlamini tugatish bilan to'xtagan** (23-noyabr, 17:33–17:36). Backend kodi yozilgan, lekin **hali ishga tushirilmagan va frontendga ulanmagan**. Frontendning oxirgi ishlari 22-noyabr (3D sahna, savat, vazifalar, profil).

---

## 2. Qayerda to'xtaganmiz (aniq)

Eng oxirgi o'zgargan fayllar:

| Vaqt | Fayl | Izoh |
| --- | --- | --- |
| 23-noy 17:36 | `services/api/README.md` | Ishga tushirish hujjati |
| 23-noy 17:36 | `.env.example` | Backend + frontend env namunalari |
| 23-noy 17:33 | `services/api/src/seed.ts` | Demo katalogni MongoDB'ga idempotent yuklash |
| 23-noy 17:33 | `services/api/src/routes/orders.ts` | Buyurtma endpointlari |
| 23-noy 17:33 | `services/api/src/routes/products.ts` | Mahsulot CRUD |
| 23-noy 17:33 | `services/api/src/routes/catalog.ts` | Katalog endpointi |
| 23-noy 17:32 | `services/api/src/models/*` | Order, Product, Shop modellari |
| 23-noy 17:17 | `services/api/src/auth.ts`, `routes/auth.ts` | JWT autentifikatsiya |
| 23-noy 17:13 | `packages/shared/*` | Umumiy tiplar va demo katalog |

**Xulosa:** backend (auth, katalog, mahsulot, buyurtma) yozib bo'lingan — keyingi qadam uni ishga tushirish va web bilan bog'lash.

---

## 3. Nima tayyor va ishlaydi

### Arxitektura
- Monorepo (npm workspaces): `apps/*`, `services/*`, `packages/*`
- `apps/web` — React 18, Three.js / react-three-fiber, zustand, react-router, Tailwind
- `services/api` — Express 4, Mongoose, JWT, bcrypt, zod
- `packages/shared` — umumiy tiplar, demo katalog (frontend va seed uchun bir manba)
- `packages/game-core` — harakat, collision, XP/daraja, kunlik vazifalar

### 3D bozor
- Markaziy maydon: 7 rasta, darvoza, favvora, dam olish hududi, NPC'lar
- Personaj va third-person kamera: WASD, Shift, sichqoncha, pointer lock
- Collision, do'kon peshtaxtasi paneli, pauza menyusi, HUD
- Three.js faqat o'yin sahifasida yuklanadi (lazy + code splitting)

### UI sahifalari
Bosh menyu, bozor xaritasi (2D SVG), do'konlar, savat, buyurtmalar, profil, sozlamalar, vazifalar, bildirishnomalar, jamoa.

### Lokal mexanikalar (brauzerda saqlanadi)
- Savat — `mirbozor.cart`
- Buyurtmalar (test rejimi, status oqimi) — `mirbozor.orders`
- Profil: ism, avatar, XP, daraja, coin, so'm balansi, tashriflar, vazifa mukofotlari — `mirbozor.profile`
- Bildirishnomalar, sozlamalar
- Kunlik vazifalar (avtomatik yangilanmaydi)

### Backend API (kod tayyor)
| Metod | Yo'l | Ruxsat |
| --- | --- | --- |
| GET | `/api/health` | — |
| GET | `/api/catalog` | — |
| GET | `/api/shops`, `/api/shops/:id` | — |
| POST | `/api/shops` | seller, admin |
| GET | `/api/products` | — |
| GET | `/api/products/:id` | — |
| POST/PATCH/DELETE | `/api/products...` | seller, admin |
| POST | `/api/auth/register`, `/api/auth/login` | — |
| GET | `/api/auth/me` | token |
| POST | `/api/orders` | token |
| GET | `/api/orders`, `/api/orders/:id` | token |
| PATCH | `/api/orders/:id/status` | seller, admin |

Buyurtmalar `test: true` bilan yaratiladi, narxlar serverda qayta hisoblanadi (client summasiga ishonilmaydi). DB yo'q bo'lsa, `/api/health` ishlaydi, qolgan endpointlar `503` qaytaradi.

### Tekshiruv
- `npm run typecheck` (web) — **xatosiz o'tdi**
- `npm run typecheck -w @mirbozor/api` — **xatosiz o'tdi**

---

## 4. Hozirgi to'siqlar

1. **`services/api/.env` yo'q** — faqat `.env.example` mavjud. MongoDB ishga tushirilmagan, shuning uchun API amalda faqat `/api/health` beradi, qolgani `503`.
2. **Frontend API'ni faqat katalog uchun ishlatadi** (`store/catalog.ts` → `/api/catalog`). Buyurtmalar, auth, profil, vazifalar hali ham localStorage'da:
   - login/register UI yo'q
   - token saqlash va `Authorization` header yo'q
   - `/api/orders` chaqirilmagan
3. **`apps/web/dist` eskirgan** — build 22-noyabr holatida, manbalar 23-noyabr. Qayta `npm run build` kerak.
4. **Git repozitoriysi yo'q** — `.gitignore` bor, lekin `git init` qilinmagan. Versiya nazorati va orqaga qaytish imkoni yo'q.
5. **Testlar yo'q** — loyihada birorta test fayli topilmadi.

---

## 5. Rejadagi qolgan bosqichlar

`apps/web/src/screens/Team.tsx` dagi roadmap bo'yicha:

| Bosqich | Haqiqiy holat |
| --- | --- |
| Monorepo arxitektura | ✅ Bajarilgan |
| Bosh menyu va dizayn tizimi | ✅ Bajarilgan |
| 3D bozor hududi | ✅ Bajarilgan |
| Personaj va kamera | ✅ Bajarilgan |
| Savat va test buyurtmalar | ✅ Bajarilgan (lokal) |
| Backend API + MongoDB | ⚠️ Kod tayyor, DB ulanmagan |
| Admin / sotuvchi panellari | ❌ Faqat model va o'rin bosuvchi matnlar |
| Multiplayer (Socket.IO) | ❌ `socket.io` na `package.json` da, na kodda bor — roadmap matni noto'g'ri |
| Desktop (Tauri) va mobil | ❌ `game/adapters.ts` faqat klaviatura adapteri; touch adapter yo'q |

**Qo'shimcha:** kunlik vazifalar serverga ko'chirilmagan (avtomatik yangilanish/daily reset yo'q).

---

## 6. Keyingi qadamlar (tavsiya tartibi)

1. **Git init + boshlang'ich commit** — keyingi ishlar uchun xavfsizlik to'ri.
2. **Backendni ishga tushirish**: `.env` yaratish → MongoDB (lokal yoki hosted) → `npm run seed` → `/api/health` tekshirish.
3. **Frontendni API'ga ulash** (eng katta bo'shliq): auth (login/register UI + token), `/api/orders` bilan buyurtma yaratish, buyurtmalar tarixini serverdan olish.
4. **Sotuvchi paneli**: do'kon/mahsulot boshqaruvi, buyurtma qabul qilish (API endpointlari allaqachon tayyor).
5. **Mobil touch adapter** va **multiplayer** — undan keyingi bosqichlar.

---

## 7. Ishga tushirish eslatmasi

```bash
# repo ildizidan (mirbozor/)
npm install

# backend
cp services/api/.env.example services/api/.env   # MONGODB_URI ni to'ldiring
npm run seed
npm run dev:api      # http://localhost:4000

# frontend
npm run dev          # http://localhost:5173
```

`VITE_API_URL` bo'sh bo'lsa yoki API javob bermasa, ilova demo katalog bilan ishlashda davom etadi.
