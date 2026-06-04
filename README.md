# SuperApp — منصة سياحية وتوصيل شاملة

منصة Super App تربط العملاء بمزودي الخدمات. تبدأ بـ **الطعام والمنتجات** وتتوسّع لاحقاً للفنادق والرحلات والسيارات.

## البنية (Monorepo)

```
superapp/
├── apps/
│   ├── backend/      # Medusa v2 — محرك التجارة (منتجات، طلبات، دفع) + لوحة الأدمن
│   ├── customer/     # تطبيق العميل (Expo / React Native)
│   ├── merchant/     # تطبيق المزود (Expo / React Native)
│   └── driver/       # تطبيق السائق (Expo / React Native)
└── packages/
    ├── types/        # أنواع TypeScript مشتركة
    ├── api/          # عميل API للاتصال بـ Medusa
    └── ui/           # مكونات واجهة مشتركة + الهوية البصرية
```

## التقنيات

| الطبقة | التقنية |
|--------|---------|
| Backend | Medusa v2 (Node.js / TypeScript) — مفتوح المصدر MIT |
| قاعدة البيانات | PostgreSQL |
| التطبيقات | React Native + Expo |
| المونوريبو | pnpm workspaces + Turborepo |
| التتبع المباشر | (لاحقاً) Realtime + Google Maps |

## التشغيل

```bash
pnpm install
pnpm backend:dev     # تشغيل Medusa + لوحة الأدمن
pnpm customer        # تطبيق العميل
pnpm merchant        # تطبيق المزود
pnpm driver          # تطبيق السائق
```
