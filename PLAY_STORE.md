# Google Play'ga chiqarish ro'yxati

Play Console'dagi shakllarni to'ldirishda yordam beradigan qisqa qo'llanma. Yakuniy javoblar uchun Play Console'dagi rasmiy ko'rsatmalarga tayaning — talablar o'zgarib turadi.

## 1. Chiqarishdan oldin
- [ ] `src/privacy.js` va `PRIVACY.md` dagi `support@example.com` ni o'z e-pochtangizga almashtiring.
- [ ] `PRIVACY.md` ni ochiq havolaga joylang va havolani Play Console → *App content → Privacy policy* ga kiriting.
- [ ] AI serverni hostingga joylang, `.env` da `EXPO_PUBLIC_AI_URL` va `EXPO_PUBLIC_APP_TOKEN` ni to'ldiring.
- [ ] `src/content.js` dagi ishonch telefoni raqamlarini (103, 1003, 1146, 1246) rasmiy manbada yana bir bor tekshiring.
- [ ] Retseptlardagi kaloriya va oqsil qiymatlarini dietolog bilan tekshiring.

## 2. App content bo'limi
- **Health apps declaration:** ilova toifasi — ovqatlanish/diet, fitnes, ruhiy salomatlik (wellness). Ilova tibbiy qurilma emas, tashxis qo'ymaydi.
- **Data safety:**
  - Telefonda saqlanadigan ma'lumotlar serverga yuborilmaydi (profil, kayfiyat, belgilar).
  - AI savollari: *App activity → Other user-generated content* (xabar matni) va *Health and fitness → Fitness info* (yosh, bo'y, vazn, maqsad) — AI funksiyasi uchun uzatiladi, saqlanmaydi, sotilmaydi.
  - Shifrlash: HTTPS majburiy (server manzili `https://` bilan boshlansin).
  - Foydalanuvchi ma'lumotlarni ilova ichida o'chira oladi: ha.
- **Target audience:** 14+ (yoki ehtiyot uchun 16+/18+). Bolalarga mo'ljallanmagan.
- **Ads:** yo'q.

## 3. Texnik
- Expo SDK 58 ishlatiladi; `npx expo install --fix` paketlarni moslaydi.
- `eas build -p android --profile production` → AAB fayl.
- Har yangi versiyada `app.json` dagi `version` va `android.versionCode` ni oshiring.
