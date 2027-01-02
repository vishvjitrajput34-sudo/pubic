# GyanDeep (ज्ञानदीप) — Android Studio (Capacitor) Guide

This project is now ready for **Android Studio** using **Capacitor** (real native APK / AAB with Splash Screen, Status Bar colors, Hardware Back button, Haptics, and offline daily Alarm Notifications).

## 1. Pull latest code on your PC
```bash
git pull
npm install
```

## 2. Build & create the `android/` project (first time only)
```bash
npm run build
npx cap add android
```

## 3. Sync changes & open in Android Studio
```bash
npm run cap:android
```
*(Same as `npm run build && npx cap sync android && npx cap open android`)*

## 4. What you can customize inside Android Studio
- **App Icon & Splash Screen:** `android/app/src/main/res/` (right-click `res` → **New → Image Asset** to set your custom launcher icon).
- **App Name:** `android/app/src/main/res/values/strings.xml` (`app_name`).
- **Package ID:** `capacitor.config.ts` (`app.lanternleaf.storybook`).
- **Status Bar / Splash Colors:** `capacitor.config.ts` and `android/app/src/main/res/values/styles.xml`.
- **AdMob / Native SDKs:** Add directly inside `android/app/build.gradle` if desired later.

## 5. Export APK or AAB for Play Store / Uptodown
1. Wait for **Gradle Sync** to finish in Android Studio.
2. Click **Build → Generate Signed App Bundle / APK**.
3. Choose **APK** (direct phone install / Uptodown) or **Android App Bundle (.aab)** (Google Play Store).
4. Select your `.jks` keystore (or click **Create new**), choose **release**, and click **Create**.

## 6. Note on AI Hast Rekha inside APK
Because a standalone APK has no local backend server, `src/lib/nativeBridge.ts` automatically routes `/api/hast-rekha` calls to **`https://pubic-omega.vercel.app`**. All stories, Gita, Chalisa, Panchang, Kundli, Rashifal, and PDF exports work **100% offline** inside the APK.
