# APK olish — 2 yo'l

## 1-yo'l: GitHub (kompyutersiz, telefondan ham bo'ladi, bepul)

1. github.com da hisob oching va yangi **private** repo yarating (masalan `vitara`).
2. "uploading an existing file" havolasi orqali `vitara` papkasidagi barcha fayllarni yuklang. `.github` papkasi ham yuklanishi shart. Telefondan papka yuklash qiyin bo'lsa, GitHub Desktop yoki kompyuter qulayroq.
3. (Ixtiyoriy) Settings → Secrets and variables → Actions → **New repository secret**:
   - `EXPO_PUBLIC_AI_URL` — AI server manzili
   - `EXPO_PUBLIC_APP_TOKEN` — serverdagi `APP_TOKEN`
4. **Actions** → **Build Android APK** → **Run workflow**.
5. 15–25 daqiqadan keyin ish sahifasining pastidagi **Artifacts → vitara-apk** ni yuklab oling (zip ichida `app-release.apk`).
6. APK'ni telefonga o'tkazing va o'rnating ("Noma'lum manbalardan o'rnatish"ga ruxsat bering).

Bu APK sinov uchun: debug kalit bilan imzolangan. Play Market'ga yuklab bo'lmaydi.

## 2-yo'l: EAS (Expo serveri, kompyuter kerak)

```bash
npm install -g eas-cli
eas login                                  # expo.dev da bepul hisob
eas build -p android --profile preview     # APK
eas build -p android --profile production  # Play Market uchun AAB
```

EAS imzo kalitini o'zi yaratadi va saqlaydi. Bepul tarifda navbat bo'lishi mumkin.
