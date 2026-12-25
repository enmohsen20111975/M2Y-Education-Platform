# 05 - سجل المدير المعماري والذاكرة الحية (`ARCHITECT-LOG.md`)

> ملف الذاكرة الدائمة للمنسق المعماري (Coordinator/Architect). يُحدَّث بعد كل Wave أو قرار معماري لضمان عدم نسيان أي تفصيلة مهما كبر السياق.

**آخر تحديث:** 2026-12-25  
**المستودع الموحّد:** `https://github.com/enmohsen20111975/M2Y-Education-Platform`  
**آخر Commit على `main`:** `f10091c`

---

## 1. الحالة اللحظية للموجات (Waves Status)

| Wave | النطاق | الحالة | الـ Commit / الفرع | ملاحظات المراجعة |
|---|---|---|---|---|
| **W1** | Baseline Next.js + بيئة جذرية واحدة + Shared UI الأساسية + `verify-constitution.mjs` | ✅ مدمج على `main` | `ea439a5` | `verify:constitution` ناجح |
| **W2** | Prisma Schema الموحد + DAL (`src/core/db/*`) + Auth + Server-side RBAC + 6 suites tests | ✅ مدمج على `main` | `70af295` | ممتاز: عزل كامل لـ Prisma، `requireSuperAdmin` يعيد فحص DB، كل ملف ≤ 261 سطر |
| **Docs 03 & 04** | خريطة الـ 48 مستودعاً + استراتيجية المصادر المفتوحة العالمية | ✅ مدمج على `main` | `598cb43`, `f10091c` | ملزمة لكل المبرمجين من W5 فصاعداً |
| **W3+W4** | Shared Design System + Auth UI + Dashboard + منتج CMRP الربحي كامل + تفعيل الدفع الإداري | 🔄 قيد التنفيذ (مبرمج سحابي) | `wave/w3-w4-ui-and-cmrp` | ننتظر `done` للمراجعة والدمج |
| **W5** | Engineering Core + حاسبات بـ `mathjs` + KaTeX + حفظ/تصدير Pro (بدون `wirerope`/`LCT_Maintenance`) | ⏳ التالي بعد W3+W4 | — | يستخدم `CalculatorRunner` من W3 |
| **W6** | School (الثانوية العامة: رياضيات وفيزياء) + KaTeX + `mafs` + `matter-js` | ⏳ مجدول | — | استخراج وتفكيك `education` + `Math` |
| **W7** | Free Lead-Magnet Suite (`/free-tools/*`: PDF بـ `pdf-lib`/`pdfjs-dist` + Diagram بـ `@excalidraw/excalidraw` + CSV بـ `papaparse`) | ⏳ مجدول | — | كل أداة تنتهي بـ Conversion CTA |
| **W8** | Simulators (`@xyflow/react`) + Admin Course Builder (`@tiptap/react`) + ContentStudio API + Hardening & Launch | ⏳ مجدول | — | مراجعة أمنية + E2E + نشر واحد |

---

## 2. حالة مجلدات الجهاز (`M2Y-Education-Workspace`)

- `M2Y-Education-Platform/` — المستودع الوحيد الذي يحتوي على Git والكود الموحّد.
- `_sources/` — **نظيف (24 مصدراً نشطاً فقط)** لاستخراج المعرفة والمعادلات والمحتوى.
- `_archived_sources/` — **26 مستودعاً مستبعداً** (محفوظة بلا حذف في: `flutter/`, `out-of-scope/`, `redundant-legacy/`, `empty-and-scrapers/`).

---

## 3. قائمة الكنوز المعرفية المطلوب استخراجها لاحقاً (لا تُنسى!)

1. **بنك معرفة CMRP الكامل (بعد دمج W3+W4):**
   - استخراج وتنقية ملفات CMRP الخمسة من `_sources/eng_Educations/src/lib/ref-content/cmrp-*.ts` + الأسئلة الفريدة فقط من `_sources/EngiSuite-Analytics` و`_sources/port-prime-cmrp` إلى JSON مهيكل داخل `content/certifications/cmrp/` عبر سكربت استيراد (بدون نسخ الـ 23 ملفاً المكررة).
   - حفظ ملفات `pmp`, `cre`, `cama`, `six-sigma` للمراحل التوسعية بعد إثبات مبيعات CMRP.
2. **مكتبة المعادلات الهندسية (لـ W5):**
   - استخراج المعادلات والثوابت الفعلية من `_sources/eng_Educations/src/lib/equations/*.ts` (11 ملفاً) + `_sources/electrical-calculations/constants/` + `_sources/mechanical-calculator/data/` وتشغيلها فوق **`mathjs`**.
3. **مناهج الثانوية العامة (لـ W6):**
   - تفكيك `_sources/education/src/data/lessons.ts` (5,697 سطراً) إلى ملفات JSON صغيرة في `content/school/math/` و`content/school/physics/` + معادلات بـ **`KaTeX`**.

---

## 4. قواعد المراجعة الصارمة (قائمة الفحص قبل دمج أي Wave)

- [ ] **قراءة `Agent.md`:** لا أكتب كوداً كبيراً بنفسي — المبرمجون السحابيون ينفذون، وأنا أخطط وأراجع وأدمج.
- [ ] **ملفات محظورة:** لم يُلمَس أي ملف خارج `Allowed files` ولم يُضَف أي `package.json` أو `node_modules` فرعي.
- [ ] **الدستور §5:** `node scripts/verify-constitution.mjs` ناجح (≤300 سطر للـ UI، ≤400 سطر للـ core/routes).
- [ ] **الأمان والـ DAL:** صفر استدعاءات `PrismaClient` خارج `src/core/db/`، وحماية server-side لكل مسار مدفوع أو إداري.
- [ ] **جودة السوق:** استخدام المكتبات المفتوحة المصدر العالمية المعتمدة في `04-OSS-UPGRADE-AND-IP-MAP.md` بدلاً من نسخ الكود الضعيف.
- [ ] **التحقق الفعلي:** أدلة `npm run verify` (`constitution + typecheck + lint + test + build`) ناجحة بلا استثناءات صامتة.

---

## 5. سجل القرارات والملاحظات المفتوحة

- **2026-12-25:** اعتماد SQLite مع Prisma محلياً في المراحل الأولى ثم الترقية إلى PostgreSQL قبل الإطلاق الإنتاجي.
- **2026-12-25:** استبعاد Flutter و`LCT_Maintenance` و`wirerope` و`GLMinvestment` نهائياً من منصة الويب ونقلها لـ `_archived_sources/`.
- **2026-12-25:** اعتماد استراتيجية **Lead Magnets** تحت `/free-tools/*` لسحب العملاء عبر SEO وتحويلهم لاشتراكات CMRP وEngineering Pro والثانوية.
- **ملاحظة للمراجعة القادمة (عند وصول W3+W4):** التأكد من أن `seed-cmrp.ts` يعمل بشكل idempotent، وأن مسارات الدفع تطبق `PENDING -> VERIFIED` يدوياً بواسطة `SUPER_ADMIN` بدون Mock إنتاج، وأن `CalculatorRunner` جاهز فعلياً لاستقبال حاسبات W5.
