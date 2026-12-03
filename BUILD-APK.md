# 📦 بناء APK للأندرويد

## الطريقة الموصى بها: EAS Build (سحابي)

تحتاج فقط **حساب Expo مجاني** (لا حاجة لـ Android SDK محلياً).

```bash
# مرة واحدة
npm install -g eas-cli
eas login                       # سجّل بحساب Expo

cd apps/customer
eas init                        # ينشئ projectId ويحدّث app.json تلقائياً
eas build -p android --profile preview
```

بعد ~10–15 دقيقة يعطيك **رابط تحميل APK** جاهز للتثبيت على أي جهاز أندرويد.

> الملف `eas.json` مُعدّ مسبقاً: بروفايل `preview` = APK، و`production` = AAB للنشر على Google Play.

---

## قبل البناء — مهم ⚠️

### ١) عنوان الباك إند
على جهاز حقيقي **localhost لن يعمل**. وجّه التطبيق لباك إند يصل إليه الجهاز:
```bash
# في eas.json داخل preview.env أو كمتغيّر بناء
EXPO_PUBLIC_MEDUSA_URL=https://your-vps-domain      # أو IP الشبكة المحلية
EXPO_PUBLIC_MEDUSA_PK=pk_xxx                         # المفتاح من seed على VPS
```

### ٢) الخرائط (Google Maps)
استبدل `PUT_GOOGLE_MAPS_ANDROID_API_KEY_HERE` في `app.json` بمفتاح Google Maps Android حقيقي،
وإلا ستظهر الخريطة فارغة (باقي التطبيق يعمل طبيعياً).

---

## البديل: بناء محلي
يتطلب Android Studio / SDK + Java:
```bash
cd apps/customer
npx expo prebuild -p android
npx expo run:android --variant release
# الـ APK في: android/app/build/outputs/apk/release/
```

---

## للتطبيقات الثلاثة
كرّر نفس الخطوات في `apps/merchant` و`apps/driver` (لكل منها `package` و`eas.json` خاص).
- العميل: `com.afaqai.superapp.customer`
- المزود: `com.afaqai.superapp.merchant`
- السائق: `com.afaqai.superapp.driver`
