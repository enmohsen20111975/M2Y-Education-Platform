# 03 - خريطة التوحيد والفصل والنموذج الربحي لكل المصادر (`_sources/`)

> وثيقة توجيهية للمبرمجين السحابيين مكملة لـ `01-الدستور.md` و`02-MASTER-PLAN.md`.
> الهدف: تحويل 48 مستودعاً متفرقاً إلى منصة واحدة تجمع بين **المنتجات الربحية الأساسية** و**الخدمات المجانية الجانبية لسحب العملاء (Lead Magnets)**، مع استبعاد المشاريع غير المناسبة ومنع أي تكرار.

---

## 1. الهيكل التجاري للمنصة (الربحي vs المجاني vs الداخلي)

| الطبقة | المسار في المنصة | الهدف التجاري | أمثلة الخدمات |
|---|---|---|---|
| **1. المنتجات الربحية الأساسية (Core Paid)** | `/certifications`, `/engineering`, `/school` | المصدر الرئيسي للإيرادات والاشتراكات | CMRP (باقة مدفوعة) + حاسبات ومحاكيات Pro (حفظ/تقارير) + الثانوية العامة (رياضيات وفيزياء) |
| **2. الخدمات المجانية الجانبية (Free Lead Magnets)** | `/free-tools/*` | سحب رجل العميل عبر SEO والاستخدام اليومي ثم تحويله للاشتراكات المدفوعة | أدوات PDF (تعديل + استخراج جداول)، Diagram Studio، حاسبات هندسية سريعة، محلل بيانات CSV سريع |
| **3. أدوات داخلية للإدارة وصناعة المحتوى (Admin Only)** | `/admin/*` | تسريع إنتاج الكورسات والأسئلة والتقارير (محمية بـ `requireStaff`) | Course Builder الداخلي، استيراد المحتوى من `PDF-extractor`، لوحة التقارير |
| **4. مستبعد من المنصة (Excluded)** | خارج `M2Y-Education-Platform` | الحفاظ على نظافة المنصة وصغر حجمها | تطبيقات Flutter، `LCT_Maintenance`، `wirerope`، `GLMinvestment`، المستودعات الفارغة والتجارب القديمة |

---

## 2. مجموعات التشابه: ماذا نُوحّد وماذا نفصل؟

### أ. مجموعة التعلم والشهادات (CMRP & Learning Core)
- **المصادر المتداخلة:** `eng_Educations`, `EngiSuite-Analytics`, `port-prime-cmrp`
- **قرار التوحيد:**
  - المحرك الموحد (Learning/Exam/Auth/Billing) مبني بالفعل في `src/core/`.
  - استخراج محتوى وأسئلة CMRP الفريدة فقط إلى ملفات JSON مهيكلة في `content/certifications/cmrp/` (إلغاء الـ 23 ملفاً المكررة بين `eng_Educations` و`EngiSuite-Analytics`).
  - **لا نسخ** لأي ملف TypeScript ضخم من `src/lib/ref-content/*.ts`.

### ب. مجموعة الثانوية العامة (School — علمي رياضة)
- **المصادر المتداخلة:** `education`, `Math`, `new-studing`, `Gemini-education-version`
- **قرار التوحيد:**
  - **المصدر المرجعي الوحيد:** `education` (رياضيات وفيزياء فقط) + استخراج الأدوات الرياضية المفيدة فقط من `Math`.
  - **التفكيك الإلزامي:** تفكيك `lessons.ts` (5,697 سطراً) و`simulations.ts` (2,197 سطراً) إلى ملفات JSON/وحدات صغيرة في `content/school/` و`src/domains/school/`.
  - تجاهل `new-studing` (مكرر وقديم) واستخراج فقط فكرة توليد الأسئلة بالذكاء الاصطناعي من `Gemini-education-version` لاحقاً كأداة إدارية.

### ج. مجموعة الحاسبات الهندسية (5 مشاريع متشابهة → محرك واحد)
- **المصادر المتداخلة:** `electrical-calculations`, `mechanical-calculator`, `full-calculator`, `GLMEngSuite`, `Eng_suit`
- **قرار التوحيد:**
  - **محرك واحد فقط (`src/domains/engineering/core/`)** + واجهة واحدة (`CalculatorRunner`).
  - استخراج معادلات الكهرباء من `electrical-calculations`، ومعادلات الميكانيكا من `mechanical-calculator`، وأي معادلات فريدة غير مكررة من `full-calculator` / `GLMEngSuite` / `Eng_suit`.
  - **المجاني vs المدفوع:** التشغيل السريع مجاني (لسحب العملاء)، بينما حفظ المشاريع وتصدير تقارير PDF الاحترافية للمشتركين (`ENGINEERING` Pro).

### د. مجموعة المحاكيات الكهربائية (4 مشاريع متشابهة → محرك واحد)
- **المصادر المتداخلة:** `electrical-simulator-from-google-AI-studio` (React/TS)، `electrical-simulator_JS` (JS)، `electric-simulator` (JS+Python)، `Electric` (HTML/JS)
- **قرار التوحيد:**
  - **الفائز المعتمد:** `electrical-simulator-from-google-AI-studio` (لأنه React/TypeScript وجاهز للاندماج في Next.js دون Backend Python).
  - استخراج أمثلة الدوائر الفريدة فقط من `electrical-simulator_JS` و`Electric`.
  - **ممنوع** نسخ ملف `ComponentDefinitions.js` (5,561 سطراً) — يُفكك لتعريفات مكونات صغيرة حسب الفئة.

### هـ. مجموعة المحاكيات الهيدروليكية والموائع (3 مشاريع متشابهة → محرك واحد)
- **المصادر المتداخلة:** `fluid-simulator-from-google-AI-studio` (React/TS)، `Hydraulic-Simulator_JS` (JS)، `Hydraulic-Simulator-ready` (Python+JS)
- **قرار التوحيد:**
  - **الفائز المعتمد:** `fluid-simulator-from-google-AI-studio` (React/TypeScript) مع استخراج معادلات ومكونات الهيدروليك الفريدة فقط من `Hydraulic-Simulator_JS`.
  - **إلغاء** Backend Python في `Hydraulic-Simulator-ready` والنسخة المكررة من `ComponentDefinitions.js`.

### و. مجموعة الخدمات المجانية الجانبية (Free Lead-Magnet Suite — `/free-tools/*`)
- **أدوات PDF (`/free-tools/pdf`):**
  - استخراج وظائف التعديل الخفيفة من `pdf-editor` (Client-side) + استخراج الجداول من `pdf-scribe-tables` (React/TS) في واجهة موحدة تستخدم Shared UI.
  - `PDF-extractor` (Python) يبقى **أداة استيراد محتوى داخلية offline** في `scripts/` عند الحاجة ولا يدخل كخدمة تشغيلية للعملاء.
- **أداة الرسوم والمخططات (`/free-tools/diagram-studio`):**
  - تحويل النسخة المعيارية من `diagram-studio` (`modules/` + `shapes-library.js`) إلى وحدة React/Next.js خفيفة بدون `adsense.js` وبدون `diagram-studio-handler.php` (تحويل كامل من PHP/WordPress إلى Next.js).
- **أداة تحليل البيانات السريعة (`/free-tools/data-analyzer`):**
  - **لا يُنقل** مشروع `data-analysis` الضخم (33 ملف Python و5 ملفات Docker). بدلاً منه تُبنى أداة ويب خفيفة (CSV/Excel quick stats & charts) في Next.js لسحب المهندسين والطلاب، مع CTA للترقية.
- **منشئ التقارير (`/free-tools/reports` + ربطه بـ Engineering Pro):**
  - استخراج نظام القوالب والتصدير من `report-builder-web-application` كوحدة `src/core/reporting/` مشتركة لكل المنصة.

### ز. أدوات الإدارة الداخلية وتحويل مشاريع WordPress/الواجهات
- `course-builder-` (React/Vite/TS): يُدمج لاحقاً تحت `/admin/course-builder` كأداة داخلية للـ `CONTENT_EDITOR` و`SUPER_ADMIN` فقط.
- `Web-Apps`: يحتوي `diagram-studio-handler.php` ونسخاً مكررة وملفات `.zip` — **لا يُنقل كمجلد**؛ تم تحويل وظائف الرسم والمحاكاة لـ Next.js مباشرةً.
- `m2y.net landingpage`, `M2ydeveloper`, `Dashboard`: تُراجع فقط لاقتباس النصوص التسويقية أو أفكار التصميم في الصفحة الرئيسية `/` (لا نسخ لمجلدات أو WordPress).

---

## 3. القائمة النهائية للمشاريع المستبعدة تماماً (Excluded — لا تدخل المنصة)

> تُحفظ هذه المشاريع في مستودعاتها الأصلية بدون حذف، لكن يُمنع نقل أي كود منها إلى `M2Y-Education-Platform`.

| الفئة | المستودعات المستبعدة | السبب |
|---|---|---|
| **تطبيقات Flutter / Mobile** | `eng_calc_flutter`, `Easy-Engineers-calculator`, `pdf_editor_flutter` | منصة ويب Next.js فقط (تطبيقات الموبايل خارج النطاق حالياً) |
| **مشاريع تخصصية خارج نطاق المنصة** | `LCT_Maintenance`, `wirerope`, `electrical-projects-management`, `GLMinvestment` | أدوات/مشاريع خاصة لا تنتمي لمنصة التعليم والخدمات الموحدة |
| **مشاريع خارجية أو مكررة/قديمة** | `ContentStudio` (تكامل API خارجي فقط), `video-factory`, `django-webapp-backend`, `the-Gate`, `new-studing` | محركات قديمة أو مكررة أو مستقلة خارجياً |
| **تجارب Scraping ومستودعات فارغة** | `scraper-test`, `web_scrapping`, `CMRP-exam`, `course_app`, `Electric-Circuits`, `post-generator` (README فقط), `power-Data-analysis`, `SINAMICS-MasterClass` (README فقط) | لا يوجد كود قابل للتشغيل أو خارج نطاق المنصة |

---

## 4. خارطة Waves المحدثة للمبرمجين السحابيين بعد W3+W4

1. **W5 (Engineering Core & Calculators):** بناء عقد الحاسبات الموحد + حاسبات الكهرباء والميكانيكا والهيدروليك والاعتمادية (بدون `wirerope` وبدون `LCT_Maintenance`) + ربطها بواجهة `CalculatorRunner`.
2. **W6 (School Vertical — علمي رياضة):** استخراج وتفكيك محتوى الرياضيات والفيزياء من `education` + `Math` وربطه بالـ Learning/Exam Core.
3. **W7 (Free Lead-Magnet Tools Suite — `/free-tools/*`):** تحويل وتوحيد أدوات جذب العملاء المجانية (PDF Editor & Table Extractor، Diagram Studio المحوّل من JS/PHP إلى Next.js، ومحلل CSV السريع) مع CTA للتحويل للاشتراكات المدفوعة.
4. **W8 (Simulators + Admin Course Builder + ContentStudio API + Hardening):** دمج محرك محاكاة كهرباء واحد (`electrical-simulator-from-google-AI-studio`) ومحرك هيدروليك/موائع واحد (`fluid-simulator-from-google-AI-studio`)، وأداة `course-builder-` داخل `/admin`، وربط `ContentStudio` عبر API، والتحصين الأمني والنشر.
