# MIRBOZOR istehkomlari

`CityFortification` komponentini 2000 × 2000 metrli world scene ichida koordinata siljishisiz joylashtiring. Devor markaz chizig'ining uchlari radiusi 800 metr bo'lgan 64 qirrali halqada joylashgan. Devor cho'qqisi tishlar bilan birga 14 metr. Janubiy yo'lak 18 × 8 metr, qolganlari 16 × 8 metr. Har bir ark markazida 8 metrdan yuqoriga ko'tariladi.

## Integratsiya topshirig'i berilgach

1. `WorldFoundation` va `CityFortification` ni bitta world scene ichida joylashtiring. Asosiy ko'chalarni eksport qilingan `GATES` markazlariga tutashtiring.
2. `useColliders` qaytaradigan mavjud statik va qurilgan obyektlar ro'yxatiga `...FORTIFICATION_COLLIDERS` ni qo'shing. U `@mirbozor/game-core` dagi `BoxCollider` bilan ishlaydi. Qiya devorlarning qutilari devor yuzasidan biroz chiqadi. Arkning tepa qismi collision qutilariga kiritilmagan, chunki mavjud tizim qutini yer sathidan boshlab hisoblaydi.
3. Player va game-core ichidagi `PLAZA.halfSize` bilan bog'langan harakat chegaralarini tekshiring. Hozirgi +50 metr chegarani foundation chegaralariga moslang. Boshlash uchun `{ x: 0, z: 825 }` va shimolga qaragan `initialYaw = 0` mos keladi, foundation bilan tutashuvni tekshiring.
4. Mavjud kamera `far: 320` qiymatidan foydalanadi. Butun shahar ko'rinishi talab qilingan nuqtalarda uni moslang. Barcha to'rt darvozani ichkari va tashqaridan sinab ko'ring hamda devor bo'g'inlari va minoralarga urilishni tekshiring.

Devor va minoralar instanslar orqali chiziladi. Darvoza koshinlarining mayda bezaklari 140 metrdan keyin yashiriladi. `shadows` parametri yoqilganda darvozalarning asosiy geometriyasi soyada qatnashadi.
