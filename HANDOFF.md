# 🤝 تسليم مشروع SuperApp إلى Mohandis (وكيل المهندس)

> هذا الملف موجّه لوكيل **Mohandis** (`afaqai-mohandis`) لاستلام المشروع ومتابعة تطويره/نشره.

---

## ١. ما هو المشروع
منصة **Super App** للتوصيل والسياحة (تبدأ بالطعام والمنتجات). ثلاثة تطبيقات + باك إند:
- **العميل** (`apps/customer`) — تصفّح، طلب، تتبّع مباشر، إشعارات
- **المزود** (`apps/merchant`) — استقبال الطلبات وإدارة الحالة
- **السائق** (`apps/driver`) — استلام التوصيلات + بثّ الموقع على الخريطة
- **الباك إند** (`apps/medusa`) — Medusa v2 (مفتوح المصدر MIT)

الحالة الحالية: **يعمل بالكامل ببيانات حقيقية**، تقييم ذاتي ~9.1/10. التصميم بأسلوب Uber Eats.

---

## ٢. المعمارية والتقنيات
- **Monorepo:** pnpm workspaces + Turborepo
- **الباك إند:** Medusa v2.15.3 (Node/TS) + PostgreSQL
- **التطبيقات:** React Native + Expo SDK 52 + expo-router
- **الخرائط:** react-native-maps (native) + احتياطي ويب
- **الحزم المشتركة:** `packages/{types,ui,api}`

```
superapp/
├── apps/{medusa,customer,merchant,driver}
├── packages/{types,ui,api}
├── SETUP.md       ← خطوات التشغيل
├── ROADMAP.md     ← المنجز والمتبقّي
└── HANDOFF.md     ← هذا الملف
```

---

## ٣. التشغيل على VPS (Linux)

### قاعدة البيانات (Docker)
```bash
docker run -d --name superapp-postgres \
  -e POSTGRES_USER=medusa -e POSTGRES_PASSWORD=medusa -e POSTGRES_DB=superapp \
  -p 55432:5432 postgres:16-alpine
```
> المنفذ **55432** (تجنّباً للتعارض). على VPS يمكن استخدام 5432 إن كان متاحاً — حدّث `DATABASE_URL` حينها.

### الباك إند
```bash
cd apps/medusa
cp .env .env.local   # راجع المتغيّرات أدناه
npm install
npx medusa db:migrate
npx medusa user -e admin@superapp.local -p supersecret
npm run seed
npm run dev          # http://localhost:9000/app
```

### التطبيقات
```bash
pnpm install
pnpm customer   # / pnpm merchant / pnpm driver
```

---

## ٤. متغيّرات البيئة والاعتمادات (للتطوير فقط — غيّرها للإنتاج)
- `apps/medusa/.env`: `DATABASE_URL=postgres://medusa:medusa@localhost:55432/superapp`، `JWT_SECRET`/`COOKIE_SECRET` (قيم تطوير)
- أدمن Medusa: `admin@superapp.local` / `supersecret`
- Publishable key (في `packages/api/src/config.ts`): يُعاد توليده بعد seed على VPS — **حدّثه** عبر:
  ```bash
  docker exec superapp-postgres psql -U medusa -d superapp -t \
    -c "SELECT token FROM api_key WHERE type='publishable' LIMIT 1;"
  ```
  أو عبر `EXPO_PUBLIC_MEDUSA_PK` كمتغيّر بيئة.
- عنوان الباك إند للتطبيقات: `EXPO_PUBLIC_MEDUSA_URL` (افتراضي `http://localhost:9000`).

---

## ٥. ملاحظات تقنية مهمة (تعلّمناها بصعوبة)
1. **pnpm + Expo:** ملف `.npmrc` يحتوي `node-linker=hoisted` — **إلزامي** وإلا ينكسر حلّ `@babel/runtime` في Metro.
2. **create-medusa-app يتعطّل** في البيئات غير التفاعلية — استُخدم `git clone` للقالب الرسمي بدلاً منه.
3. إذا ظهر خطأ `@expo/cli: Cannot find module './utils/env'` → `pnpm install --force`.
4. خرائط Android في الإنتاج تحتاج **Google Maps API key** في `app.json`.
5. كل تطبيق فيه `metro.config.js` يدعم المونوريبو (watchFolders + nodeModulesPaths).

---

## ٦. المتبقّي (ROADMAP) — أولويات للمهندس
- [ ] 💳 بوابة دفع حقيقية (Stripe / HyperPay / Tap) — مؤجّلة بطلب المالك
- [ ] 🏪 وحدة "المزوّدين" كـ Medusa Module مخصّص (تجميع المنتجات حسب المطعم)
- [ ] 🔐 فصل أدوار المزود/السائق عن حساب الأدمن الكامل (أمني)
- [ ] 📲 بناء EAS + نشر على App Store / Google Play
- [ ] 🔔 إشعارات Push عن بُعد (FCM/APNs) — حالياً محلية فقط
- [ ] 🤖 تعيين السائق تلقائياً للطلبات الجاهزة
- [ ] 🌍 توسعة للخدمات الأخرى (فنادق/سيارات/رحلات) عبر وحدات حجز

---

## ٧. نقاط تحتاج قرار المالك
- اختيار بوابة الدفع (HyperPay شائعة سعودياً، Stripe عالمياً).
- نطاق/دومين الإنتاج + شهادة SSL (يمكن عبر Cloudflare tunnel كما في RUBRIC).
- حسابات App Store / Google Play للنشر.

— أُعدّ بواسطة الجلسة المحلية، جاهز للاستلام. راجع `SETUP.md` و`ROADMAP.md` للتفاصيل.
