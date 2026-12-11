# MIRBOZOR ko‘chalari

O‘yin va «Shaharni ko‘zdan kechirish» bir xil `CityScene` va `WorldFoundation` orqali chiziladi. Tekshiruvdagi qurilish chegaralari shu sahna ustidagi ixtiyoriy qatlamdir.

- `worldConfig.ts` darvozalar, maydon, nominal yo‘l o‘lchamlari va `getGroundHeightAt` relyef profilini saqlaydi. Shahar devori radiusi 800 m. Markaziy maydon va istehkom poydevorlari yaqinida relyef tekislanadi.
- `streetLayout.ts` savdo ko‘chalari siljishlarini, halqalarning burchak va radius nuqtalarini, ichki bog‘lanishlarni hamda mahalla yo‘laklari va hovlilarini saqlaydi. Ko‘cha o‘qi Catmull–Rom egri chizig‘idan taxminan 5 metrlik oraliqlarda olinadi. Ichki yo‘llar halqalardagi namunalardan o‘tadi. Mahalla yo‘laklari ichki yo‘l namunasidan boshlanadi.
- `RoadNetwork.tsx` har qoplama uchun bitta geometriya yaratadi. Savdo ko‘chalarining ikki piyoda cheti bitta qo‘shimcha geometriyada chiziladi. Chorrahalarda qatlam balandligi qoplamaning ustuvorligini belgilaydi.
- `DistrictLayout.ts` savdo, ustaxona va turar joy uchastkalarini ko‘cha yoqalaridan hisoblaydi. Uchastkalar ko‘cha, hovli, boshqa uchastka yoki devor zonasiga kirsa, chiqarib tashlanadi.
- `Player.tsx` va `Npc.tsx` relyef profilidan foydalanadi. Rasta va istehkom kollayderlari mavjud harakat tizimida qoladi.

Build uchun loyiha ildizida `npm run build` ni ishga tushiring. Chrome bilan to‘liq brauzer tekshiruvi va skrinshotlar uchun `node tmp/street-check.mjs` ni ishlating. Skript 5182 va 9242 portlaridan foydalanadi.

