# Vitara — sog'lom hayot ilovasi (Android) · v1.1

Expo SDK 58 (React Native) + expo-router. 3 til: o'zbek, rus, ingliz.

Bo'limlar: til va profil tanlash, asosiy ekran, Dietolog (shaxsiy kaloriya), Psixolog (kayfiyat, nafas, 3 ta seans, ishonch telefonlari), Shaxsiy trener (3 daraja, taymerli mashq pleyeri), 200 ta retsept (qidiruv, sevimlilar, vegetarian filtri, xarid ro'yxati), AI Mutaxassis, Profil (zaxira nusxa, ma'lumotlarni o'chirish), Maxfiylik siyosati.

## 1. Ilovani ishga tushirish

Kompyuterda Node.js 20+ bo'lsin. Telefonga Play Market'dan **Expo Go** ni o'rnating.

```bash
cd vitara
npm install
npx expo install --fix     # barcha paketlarni Expo SDK 58 ga moslaydi (MUHIM)
cp .env.example .env       # AI server manzili va tokenni yozing
npx expo start
```

QR kodni Expo Go bilan skanerlang.

## 2. AI serverni ishga tushirish

```bash
cd server
npm install
cp .env.example .env       # ANTHROPIC_API_KEY va APP_TOKEN ni yozing
node --env-file=.env index.mjs
```

Himoya:
- `APP_TOKEN` — ilova va server o'rtasidagi kalit. Ilovadagi `EXPO_PUBLIC_APP_TOKEN` bilan bir xil bo'lsin. Diqqat: ilova ichidagi har qanday kalitni tajribali odam ajratib olishi mumkin, shuning uchun asosiy himoya — limitlar.
- `PER_MINUTE` va `IP_DAILY_LIMIT` (bir IP dan; mobil operatorlarda ko'p odam bitta IP'da bo'lgani uchun standart qiymat 1000), `DAILY_LIMIT` (bir qurilmadan), `GLOBAL_DAILY_LIMIT` (butun server kuniga) — xarajatni cheklaydi.
- `TRUST_PROXY`: hosting proksisi orqasida 1, to'g'ridan-to'g'ri ulanishda 0. Noto'g'ri qo'yilsa, IP limiti ishlamaydi.
- Xabar uzunligi 1000 belgi, so'rov hajmi 32 KB bilan cheklangan.
- Keyingi qadam (ko'p foydalanuvchi bo'lganda): Google Play Integrity yoki Firebase App Check, limitlar uchun Redis.

Serverni HTTPS bilan hostingga joylang (Render, Railway, Fly.io va h.k.).

## 3. Play Market

`PLAY_STORE.md` dagi ro'yxatni bajaring, keyin:

```bash
npm install -g eas-cli
eas login
eas build -p android --profile production
```

## Tuzilma

```
app/index.jsx            til tanlash → tanishtiruv → profil
app/(tabs)/home.jsx      asosiy ekran, kunlik maqsad
app/(tabs)/recipes.jsx   200 retsept, filtrlar
app/(tabs)/ai.jsx        AI chat (saqlanadi)
app/(tabs)/trainer.jsx   trener
app/workout.jsx          taymerli mashq pleyeri
app/dietolog.jsx         kaloriya, ratsion, suv (kunlik)
app/psixolog.jsx         kayfiyat, nafas, seanslar, ishonch telefonlari
app/session/[id].jsx     yo'naltirilgan seans
app/recipe/[id].jsx      retsept, sevimli, xarid ro'yxatiga qo'shish
app/shopping.jsx         xarid ro'yxati
app/profile.jsx          profil, til, zaxira nusxa, o'chirish
app/privacy.jsx          maxfiylik siyosati
src/store.js             barcha ma'lumotlar (AsyncStorage, bitta JSON)
src/i18n.js              3 tildagi matnlar
src/nutrition.js         kaloriya hisobi (Mifflin–St Jeor)
src/content.js           mashqlar, seanslar, ishonch telefonlari
server/index.mjs         himoyalangan AI server
```

## Ma'lum cheklovlar
- Retseptlar matni o'zbek va rus tilida; ingliz interfeysida retseptlar o'zbekcha chiqadi (shu haqda eslatma bor).
- Retseptlarda uglevod va yog' miqdori yo'q; kaloriya va oqsil taxminiy — dietolog tekshiruvi tavsiya etiladi.
- Suratlar Unsplash'dan (bepul litsenziya), 200 ta retseptga 52 ta surat; internet bo'lmasa ikonka ko'rinadi.
- Hisob qaydnomasi va bulutga sinxronlash yo'q; buning o'rniga Profil → Zaxira nusxa.
- Pullik obuna yoki reklama qo'shilmagan.
