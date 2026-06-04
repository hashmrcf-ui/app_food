# دليل التشغيل — SuperApp

## المتطلبات
- Node.js ≥ 20
- Docker (لتشغيل PostgreSQL)
- pnpm (`npm i -g pnpm`)

---

## 1) قاعدة البيانات (PostgreSQL عبر Docker)

تعمل حاوية Postgres على المنفذ **55432** (تجنّباً للتعارض مع خدمات أخرى على الجهاز):

```bash
docker start superapp-postgres
# أو الإنشاء لأول مرة:
docker run -d --name superapp-postgres \
  -e POSTGRES_USER=medusa -e POSTGRES_PASSWORD=medusa -e POSTGRES_DB=superapp \
  -p 55432:5432 postgres:16-alpine
```

سلسلة الاتصال: `postgres://medusa:medusa@localhost:55432/superapp`

---

## 2) الباك إند (Medusa v2) — `apps/medusa`

```bash
cd apps/medusa
npm install
npx medusa db:migrate          # تطبيق الهجرات
npx medusa user -e admin@superapp.local -p supersecret   # إنشاء مستخدم أدمن
npm run seed                   # (اختياري) بيانات تجريبية
npm run dev                    # تشغيل API + لوحة الأدمن على http://localhost:9000/app
```

- **API المتجر:** `http://localhost:9000/store`
- **لوحة الأدمن:** `http://localhost:9000/app`

---

## 3) التطبيقات الثلاثة (Expo)

من جذر المشروع:

```bash
pnpm install        # تثبيت كل حزم المونوريبو

pnpm customer       # تطبيق العميل
pnpm merchant       # تطبيق المزود
pnpm driver         # تطبيق السائق
```

كل تطبيق يفتح Expo — امسح QR بتطبيق Expo Go، أو اضغط `w` للويب.

> التطبيقات حالياً تعمل ببيانات تجريبية (`@superapp/api` → mock) لتراها فوراً.
> ربطها بـ Medusa الحقيقي هو الخطوة التالية (انظر ROADMAP.md).

---

## الهوية البصرية الموحّدة
كل الألوان والمكونات في `packages/ui` — تُعدّل مرة وتنعكس على التطبيقات الثلاثة.
- العميل: فيروزي `#0EA5A4`
- المزود: بنفسجي `#7C3AED`
- السائق: أزرق `#2563EB`
