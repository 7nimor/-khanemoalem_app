# خانه معلم

<div align="center">

<img src="assets/icon.png" alt="خانه معلم" width="120" />

**فهرست مراکز اقامتی فرهنگیان سراسر کشور**

اپلیکیشن موبایل برای پیدا کردن سریع خانه معلم‌ها — بر اساس استان، جستجو و تماس مستقیم.

[![Expo](https://img.shields.io/badge/Expo-58-000?logo=expo)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-ready-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![Platform](https://img.shields.io/badge/Android-APK-3DDC84?logo=android)](./khanemoallem-release.apk)

</div>

---

## چی هست؟

فرهنگیان برای سفر و مأموریت نیاز دارند سریع بفهمند کجا اقامت دارند.  
**خانه معلم** فهرست مراکز اقامتی را آفلاین، مرتب و قابل جستجو روی گوشی می‌آورد.

| | |
|---|---|
| **۵۰۹** مرکز اقامتی | دادهٔ آماده در SQLite |
| **۳۳** استان | مرور بر اساس استان |
| **آفلاین** | بدون نیاز به اینترنت برای جستجو |
| **تماس یک‌ضربه** | شماره‌ها مستقیم از جزئیات |

---

## امکانات

- مرور استان‌ها و لیست خانه‌های هر استان
- جستجوی سراسری روی نام، آدرس و استان
- صفحهٔ جزئیات با آدرس و تماس تلفنی
- رابط راست‌چین با فونت **Vazirmatn**
- بنر تبلیغاتی Tapsell
- بیلد آمادهٔ اندروید (`khanemoallem-release.apk`)

---

## اسکرین‌ها

```
استان‌ها  →  خانه‌های استان  →  جزئیات + تماس
     ↘ جستجوی سراسری ↗
```

---

## اجرا

پیش‌نیاز: Node.js و برای بیلد نیتیو اندروید، Android SDK / JDK.

```bash
npm install
npm start
```

روی دستگاه یا شبیه‌ساز اندروید:

```bash
npm run android
```

ساخت APK ریلیز:

```bash
npm run prebuild
npm run apk
```

اسکریپت‌های داده:

```bash
npm run scrape
npm run merge:blogsky
```

---

## ساختار

```
src/
  components/     UI مشترک
  db/             SQLite و کوئری‌ها
  navigation/     استک ناوبری
  screens/        استان‌ها، لیست، جزئیات
  theme/          رنگ و تایپوگرافی
  types/          مدل House
  utils/          نمایش نام و شماره
assets/
  data/           houses.json
  fonts/          Vazirmatn
```

---

## استک

- **Expo SDK 58** + React Native
- **React Navigation** (native stack)
- **expo-sqlite** برای دیتابیس محلی
- **expo-font** / **expo-linear-gradient** / **expo-splash-screen**
- **Tapsell Mediation** برای تبلیغات

---

## پکیج

| | |
|---|---|
| نام نمایشی | خانه معلم |
| Package | `ir.khanemoallem.app` |
| نسخه | `1.0.0` |

---

<div align="center">

ساخته‌شده برای فرهنگیان سراسر ایران

</div>
