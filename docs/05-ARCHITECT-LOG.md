# 05 - سجل المدير المعماري والذاكرة الحية (`ARCHITECT-LOG.md`)

> ملف الذاكرة الدائمة للمنسق المعماري (Coordinator/Architect). يُحدَّث بعد كل Wave أو قرار معماري لضمان عدم نسيان أي تفصيلة مهما كبر السياق.

**آخر تحديث:** 2026-12-26  
**المستودع الموحّد:** `https://github.com/enmohsen20111975/M2Y-Education-Platform`  
**آخر Commit على `main`:** مدمج عليه `Batch P2-B` + `Batch S1` (4/5: براف، فوكس، أوبرا، إدج) — **49 ملف اختبار / 869 اختباراً ناجحاً + 94 مساراً ناجحاً (0 أخطاء، 0 تحذيرات، 0 ملفات DB مسرّبة)**

### فريق المبرمجين السحابيين الثابت (5 مبرمجين بالتوازي):
- **براف (`Brave`)** | **فوكس (`Fox`)** | **كروم (`Chrome`)** | **أوبرا (`Opera`)** | **إدج (`Edge`)**

---

## 1. الحالة اللحظية للموجات (Waves Status)

| Wave | النطاق | الحالة | الـ Commit / الفرع | ملاحظات المراجعة |
|---|---|---|---|---|
| **W1** | Baseline Next.js + بيئة جذرية واحدة + Shared UI الأساسية + `verify-constitution.mjs` | ✅ مدمج على `main` | `ea439a5` | `verify:constitution` ناجح |
| **W2** | Prisma Schema الموحد + DAL (`src/core/db/*`) + Auth + Server-side RBAC + 6 suites tests | ✅ مدمج على `main` | `70af295` | ممتاز: عزل كامل لـ Prisma، `requireSuperAdmin` يعيد فحص DB، كل ملف ≤ 261 سطر |
| **Docs 03 & 04** | خريطة الـ 48 مستودعاً + استراتيجية المصادر المفتوحة العالمية | ✅ مدمج على `main` | `598cb43`, `f10091c` | ملزمة لكل المبرمجين من W5 فصاعداً |
| **W3+W4** | Shared Design System + Auth UI + Dashboard + منتج CMRP الربحي كامل + تفعيل الدفع الإداري | ✅ مدمج على `main` | `ce5c398` (`9d42d26`) | مراجعة أمنية ومعمارية ناجحة: صفر `PrismaClient` خارج DAL، تفعيل الدفع يدوي `SUPER_ADMIN` فقط، `seed-cmrp` idempotent، `CalculatorRunner` جاهز |
| **W5+W6 Core** | محرك الحاسبات الهندسية الموحد (8 حاسبات مرجعية بدون wirerope/LCT) + نواة ومحتوى الثانوية (رياضيات/فيزياء) + محرك تحليل CSV المجاني | ✅ مدمج على `main` | `1692bb8` (`0bcca1e`) | صفر تداخل مع W3+W4، جميع اختبارات `npm run verify` ناجحة (**19 ملف اختبار / 233 اختبار** + Next.js build) |
| **W5+W6 UI** | واجهات `/engineering/*` (ربط `CalculatorRunner` + حفظ وتشغيل وتصدير Pro) + واجهات `/school/*` (رياضيات وفيزياء بـ `LessonViewer` وحلّالات وتدريب) | ✅ مدمج على `main` | `ef97568` (`6632553`) | 21 ملفاً، كل UI ≤ 266 سطراً، `npm run verify` ناجح (**22 ملف اختبار / 274 اختباراً** + 33 مساراً) |
| **W7** | Free Lead-Magnet Suite (`/free-tools/*`: Data Analyzer فوق المحرك المدمج + PDF بـ `pdf-lib` + Diagram Studio بـ `@xyflow/react`) | ✅ مدمج على `main` | `7e9f89a` (`ed255d8`) | 31 ملفاً، 100% داخل المتصفح، `pdf-lib` + `@xyflow/react` فقط في `package.json`، `npm run verify` ناجح (**24 ملف اختبار / 298 اختباراً** + 37 مساراً) |
| **W8-A** | Admin Content Studio (إدارة الدورات والدروس وأسئلة الامتحانات داخل `/admin` + مسارات `/api/v1/admin/courses/**` و`exams/**` محمية بـ `requireSuperAdmin`) | ✅ مدمج على `main` | `547e530` | 20 ملفاً، جميع المسارات محمية بـ `requireSuperAdmin`، صفر `PrismaClient` خارج DAL، 15 اختباراً ناجحاً |
| **W8-B** | Commercial Landing Page (`/`) + SEO (`sitemap`/`robots`/`manifest`) + Security Headers & Rate Limiter + حزمة النشر الخفيفة على VPS (`deploy/`) | ✅ مدمج على `main` | `55d384e` (`704b010`) | 20 ملفاً، صفر أسرار مضمنة، `npm run verify` ناجح (**25 ملف اختبار / 320 اختباراً** + 40 مساراً) |
| **W8-C** | Engineering Simulators (`/engineering/simulators`: Electrical DC MNA & Hydraulic Newton-Raphson فوق `@xyflow/react` + إصلاح canvas `ssr:false`) | ✅ مدمج على `main` | `b93b316`, `81c2fe3` | 36 ملفاً، محركات فيزيائية حقيقية، `npm run verify` ناجح (**27 ملف اختبار / 347 اختباراً** + 41 مساراً) |
| **C1 (محتوى CMRP)** | موسوعة CMRP التجارية الكاملة (25+ درساً عميقاً + 150+ سؤال امتحان SMRP بالشرح المفصل + Flashcards `/certifications/cmrp/flashcards`) | ✅ مدمج على `main` | `cf7d34f` | 15 ملفاً (+3,734 سطراً)، اختبارات جودة محتوى وE2E ناجحة |
| **C2 (محتوى وتعلم نشط للثانوية)** | مناهج الثانوية العامة الكاملة (رياضيات وفيزياء: 25 درساً + 120 سؤالاً + مختبر تفاعلي للرسوم والحركة `/school/labs/*`) | ✅ مدمج على `main` | `b2e0690` | 15 ملفاً، 19 اختباراً ناجحاً |
| **C3 (توسعة الحاسبات وتحديات المحاكيات)** | توسعة الحاسبات الهندسية من 8 إلى 20 حاسبة صناعية + 6 تحديات تعلم نشط في `/engineering/simulators` | ✅ مدمج على `main` | `6a98132` | 29 ملفاً (+3,222 سطراً)، 66 اختباراً جديداً ناجحاً |
| **UX-1** | محرك المعادلات بـ **`KaTeX`** (صفر LaTeX خام) + عزل BiDi (`<bdi dir="ltr">`) + 5 كتل للمدرس المحترف (`formula`, `worked-example`, `mind-map`, `diagram`, `exam-tip`) + ترقية `QuizRunner` | ✅ مدمج على `main` | `e08d292` | 16 ملفاً، `katex` فقط في `package.json`، 22 اختباراً ناجحاً |
| **UX-2** | الهوية البصرية الحيّة (`globals.css`) + فصل بوابة المهندسين والشهادات عن بوابة الثانوية في Navbar/Footer/Home + إخفاء `/admin` عن غير `SUPER_ADMIN` | ✅ مدمج على `main` | `e4998c1` | 20 ملفاً، 14 اختباراً ناجحاً |
| **CERT-ALL-CORE** | كاتالوج ومنصة الشهادات الدولية الـ 7 الموحدة (`/certifications` + `/certifications/[slug]` + APIs محمية server-side) | ✅ مدمج على `main` | `3f1a02a` | 28 ملفاً (+3,185 سطراً)، 20 اختباراً ناجحاً، `npm run verify` ناجح (**35 ملف اختبار / 541 اختباراً + 59 مساراً**) |
| **CERT-ALL-CONTENT** | حزم المحتوى الـ 6 الإضافية (`CAMA, CRE, PMP, Six Sigma, MLT, CRL`) تحت `content/certifications/<slug>/` (+10,220 سطراً / ~1.05 MB إجمالاً مع CMRP) | ✅ مدمج على `main` | `2ebc684` | 25 ملفاً، 43 اختباراً ناجحاً، الشهادات الـ 7 كلها حيّة الآن |
| **PRO-CERTIFICATES-AND-REPORTS** | شهادات إتمام PDF رسمية (`/api/v1/certifications/certificate`) + تقارير هندسية PDF Pro في `/engineering/[slug]` + ترقية `/dashboard` | ✅ مدمج على `main` | `a2f44f6` | 8 ملفات، يستخدم `pdf-lib` الموجود، صفر `PrismaClient` خارج DAL |
| **W9-PERF-CACHE-AND-SRS** | كاش المحتوى `ContentCache` LRU + ترويسات `Cache-Control` للـ CDN + 6 شاشات `loading.tsx` + `error.tsx` + محرك التكرار المتباعد FSRS-4.5 | ✅ مدمج على `main` | `ed58fce` | 18 ملفاً، `npm run verify` ناجح (**38 ملف اختبار / 618 اختباراً**) |
| **HARVEST-CERT-DEEP** | استخراج ودمج الـ 5 MB من `staging-sources/certifications-ref/` داخل الشهادات الـ 5 (`CMRP 1.3MB, CRE 1.2MB, CAMA 692KB, Six Sigma 676KB, PMP 604KB`) | ✅ مدمج على `main` | `7a68127` (`3f16ccd`) | +39,947 سطراً، إجمالي الشهادات الآن **4.7 MB**، `scripts/harvest-certifications.mjs` |
| **HARVEST-SCHOOL-MASTER** | استخراج وتعميق منهج الثانوية العامة الكامل من `staging-sources/school-ref/` + الفروع الرسمية الناقصة (الاستاتيكا/الديناميكا/فصول الفيزياء الـ 8) | ✅ مدمج على `main` | `e91d363` | 16 ملفاً (+15,125 سطراً)، **70 درساً عميقاً / 281 سؤالاً** بـ `analogyAr` + `deepExplanationAr` + `KaTeX` |
| **TURBO-OSS** | ترقية مختبرات الثانوية بـ `mafs` و`matter-js` + أدوات الـ SEO بـ `pdfjs-dist` و`papaparse` + تصفير تحذيرَي ESLint | ✅ مدمج على `main` | `17c7f0d` | 19 ملفاً، 0 أخطاء و0 تحذيرات ESLint، 100% في المتصفح (`ssr: false`) |
| **SIM-PLC-ARMY** | دمج جيش المحاكيات الصناعية من `staging-sources/sim-plc-ref/` (PLC + Ladder Logic + I/O + راسم الإشارة + كتالوج القواطع والمحركات 131 KB + دروس الهيدروليك التفاعلية) | ✅ مدمج على `main` | `8a9fb3b` | 24 ملفاً (+3,308 سطراً)، `/engineering/simulators/plc` و`/engineering/simulators/training` |
| **SCHOOL-SIMS-ARMY** | دمج جيش محاكيات وإنفوجرافيك الثانوية من `staging-sources/school-sims-ref/` (`/school/labs/simulations` + حلّال المصفوفات والمحددات `/school/labs/matrix-solver`) | ✅ مدمج على `main` | `6978ee0` | 18 ملفاً (+2,735 سطراً)، محاكيات فيزياء ورياضيات وإنفوجرافيك ومصفوفات |
| **ENG-PIPELINES-AND-ACADEMY** | دمج خطوط الحساب الهندسية (`/engineering/pipelines`) + جداول IEC/NEC للكابلات والمحركات + المقررات الهندسية الـ 5 (`/engineering/academy/[slug]`) | ✅ مدمج على `main` | `cc7de57` | 29 ملفاً (+8,209 سطراً)، 5 مقررات هندسية كاملة + Pipelines متسلسلة |
| **W9 Final SEO/AI/Ads** | `public/llms.txt`, `public/llms-full.txt`, `public/ads.txt`, ترقية `robots.ts` (Googlebot + AI Bots), ترقية `sitemap.ts`, `JSON-LD` (`schema.org`), ربط `AdSense`/`GA4`/`Search Console` عبر env vars، شعار M2Y الرسمي (`m2y.jpg`) | ✅ مدمج على `main` | `24246f5`, `18258cf` | 0 أخطاء و0 تحذيرات (بما فيها `metadataBase`) |
| **P2-ACADEMY-22** | استخراج كل الـ 17 مقرراً هندسياً المتبقية من `EngiSuite-Analytics/src/ref-content/` → **22 مقرراً جامعياً كاملاً** في `/engineering/academy` مع بحث وتصنيف بالتخصص | ✅ مدمج على `main` | `c4e33a0` | 29 ملفاً (+13,547 سطراً)، كل الـ 46 ملفاً في `ref-content` أصبحت حيّة الآن |
| **P2-EQUATIONS-SCIENTIFIC** | **298 معادلة هندسية تفاعلية** (`/engineering/equations`) بمحرك حساب آمن (صفر `eval()`) + منصة الحاسبة العلمية ومحول الوحدات والثوابت ومختبر الكيمياء (`/engineering/scientific`) | ✅ مدمج على `main` | `5b38a7f` | 26 ملفاً (+17,198 سطراً)، `npm run verify` ناجح (**43 ملف اختبار / 741 اختباراً + 91 مساراً**) |
| **P2-PRO-TOOLS-AND-LOGIC** | محاكي البوابات الرقمية (`/engineering/simulators/logic`) + محرر PDF (علامة مائية/ختم/ترقيم) + مكتبة أشكال وقوالب `diagram-studio` + منشئ تقارير BI (`/free-tools/report-builder`) | ✅ مدمج على `main` | `ac9936a` | 24 ملفاً، صفر تبعيات جديدة، 24 اختباراً ناجحاً |
| **P2-SCHOOL-VIDEOS-AND-GRADES** | مكتبة الفيديوهات التعليمية (400 فيديو YouTube `youtube-nocookie`) + خريطة مناهج أولى وثانية ثانوي (31 كتاباً / 506 وحدات / 498 درساً) + 12 اختباراً تحت `/school/videos` | ✅ مدمج على `main` | `e1d7e23` | 12 ملفاً، 13 اختباراً ناجحاً، `npm run verify` ناجح (**45 suite / 778 اختباراً + 94 مساراً**) |
| **S1-BRAVE-IA-NAV-HOME** | إعادة هيكلة القائمة العلوية والفوتر والصفحة الرئيسية بأرقام حية ديناميكية (`platform-stats.ts`) + تحديث `sitemap.ts` و`llms.txt` و`llms-full.txt` | ✅ مدمج على `main` | `226297d` | 19 ملفاً، براف — صفر أرقام متقادمة |
| **S1-FOX-SCHOOL-BILINGUAL** | توحيد اللغة AR/EN بالكامل في `/school/**` (`school-i18n.ts`) + هيكلة 3 أجنحة للثانوية + إغلاق تسريب `prisma/w2-test-*.db` نهائياً | ✅ مدمج على `main` | `7a34f95` | 24 ملفاً، فوكس — `prisma/` نظيف 100% بعد `vitest` |
| **S1-OPERA-ACADEMY-DEPTH** | طبقة شرح عربي تربوي عميق للـ 22 مقرراً (`arabic-guides.json` +2,188 سطراً) + ربط ذكي حي بالأدوات والمحاكيات (`course-crosslinks.ts`) | ✅ مدمج على `main` | `3ab7b78` | 11 ملفاً، أوبرا — صفر روابط ميتة |
| **S1-EDGE-ENG-GUIDES** | الدليل الهندسي والمعايير القياسية (IEC/NEC/ASME/API/ISO) لكل الـ 20 حاسبة + تثنية اللغة في `/engineering` و`/free-tools` + نماذج PDF جاهزة | ✅ مدمج على `main` | `72d5843` | 31 ملفاً، إدج — `npm run verify` ناجح (**49 suite / 869 اختباراً**) |
| **S1-CHROME-CERTIFICATIONS** | توحيد تجربة الشهادات الـ 7 + رفع العمق العلمي العربي في `CMRP/CAMA/CRE/PMP` + شارات لغة المحتوى | 🔄 قيد التنفيذ (كروم) | `wave/s1-chrome-certifications-depth` | المتبقي الوحيد من `Batch S1` |
| **Batch S2 — المحتوى البشري والرسوم والإنفوجرافيك والمنافسة** | راجع `docs/08-CONTENT-COMPETITIVE-AND-HONESTY-STRATEGY.md` — براف (E-E-A-T + إصدار المنهج المصري 2025/2026) | فوكس (رسوم SVG + خرائط ذهنية + إصلاح LaTeX في الـ 70 درساً) | أوبرا (استوديو بطاقات التلخيص البصرية `/school/cheatsheets`) | إدج (مقالات بشرية + قصص مصانع حقيقية أسفل الحاسبات الـ 20) | 🚀 جاهز لإطلاق الأربعة الآن (معزول 100% عن كروم) | 4 فروع `wave/s2-*` | 0% تداخل مع كروم |
| **Batch P3 (بعد تثبيت الأساس فقط)** | 1) منحنيات `echarts` + 2) سبورة ومخططات `@excalidraw/excalidraw` & `mermaid` + 3) `SINAMICS MasterClass` + 4) الجبر الرمزي `algebrite` + 5) تعميق أولى وثانية ثانوي ومركز الامتحانات `/school/exams` + `@tiptap/react` لـ `/admin` | ⏳ مؤجلة لحين تثبيت الأساس 100% | — | لا نبدأ التوسع قبل إغلاق كل عيوب الأساس |
| **W9 Launch + `m2y_home` (`m2y.net`)** | تنظيف `staging-sources/` (و`_sources/` بإذن المالك)، تحديث `sitemap.ts` و`llms.txt` للمسارات النهائية، الإطلاق على `smarteducation.sbs` (حماية الـ VPS `72.61.137.86` لـ `invist.m2y.net` + 301 من `engisuite.m2y.net`)، ثم ترقية مستودع **`https://github.com/enmohsen20111975/m2y_home`** (`m2y.net`) كبوابة الهبوط المركزية لكل قطاعات M2Y | ⏳ المرحلة الأخيرة بقرار المالك | `m2y_home` | لا نلمس Hostinger أو الـ VPS إلا بإذن صريح |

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
- **2026-12-25 (قاعدة تنظيمية إلزامية من المالك):** كل خدمة لها مجلدها المستقل والواضح داخل `src/domains/<domain>/<service>/` (مثل `src/domains/engineering/calculators/electrical/`، `src/domains/free-tools/pdf/`، `src/domains/school/physics/`) بحيث أي تعديل مستقبلي يكون في مكان واحد معروف ومباشر. **صفر خلط بين Node وPython**: تشغيل المنصة بالكامل 100% TypeScript/Next.js، وPython محصور فقط في `scripts/python/` لسكربتات استيراد/تنظيف البيانات offline عند الحاجة.
- **2026-12-25 (خريطة الاستضافة والإنتاج المحدثة — بعد الفحص الحي لـ Hostinger MCP وتأكيد المالك):**
  - **VPS (`1100336` — `72.61.137.86` — KVM 2: 2 vCPU / 8 GB RAM / 100 GB Disk — Ubuntu 24.04):**
    - يستضيف مشروع الشركة الرئيسي **`invist.m2y.net` (`GLMinvestment`)** عبر PM2 (9 خدمات). مشاكل الحمل السابقة تم حلها وتحت المراقبة الحالية من المالك.
    - **قاعدة الحماية:** يبقى الـ VPS مخصصاً ومحميّاً 100% لـ `invist.m2y.net` ولا يُلمس أثناء المرحلة الأولى لإطلاق المنصة التعليمية؛ وإعادة الترتيب أو النقل لـ VPS تتم لاحقاً بعد استقرار المراقبة ونمو الزيارات.
  - **Hostinger Business Web Hosting (`u449943183` — Node.js + MySQL `127.0.0.1:3306` + Hostinger CDN):**
    - **`m2y.net` (الواجهة الرئيسية للعلامة التجارية — مستودع [`m2y_home`](https://github.com/enmohsen20111975/m2y_home)):** صفحة الهبوط الرئيسية الفخمة للشركة التي يصل منها العميل بروابط مباشرة لجميع قطاعات ومشاريع M2Y:
      1. التعليم والشهادات المهنية (`smarteducation.sbs` — CMRP والثانوية العامة)
      2. الهندسة والحاسبات والمحاكيات (`smarteducation.sbs/engineering`)
      3. الاستثمار والتحليلات (`invist.m2y.net`)
      4. تحليل البيانات والأدوات المجانية (`smarteducation.sbs/free-tools`)
      5. إدارة التصنيع والصناعة (مشاريع مستقبلية مستقلة مثل **LCT Maintenance** و**Wire Rope** — تُعرض في `m2y.net` وتُبنى لاحقاً في مراحل منفصلة دون خلطها داخل منصة التعليم).
    - **`smarteducation.sbs`:** الدومين الرسمي لإطلاق **`M2Y-Education-Platform`** في المرحلة الأولى (خفيف جداً لأن أدوات PDF/CSV/Diagram/Simulators تعمل 100% في المتصفح، مع خيار MySQL المحلي `127.0.0.1:3306` أو PostgreSQL سحابي، وجاهز للانتقال لأي VPS لاحقاً بملفات `deploy/`).
    - **`engisuite.m2y.net`:** يبقى شغالاً دون مساس حتى اكتمال اختبار `smarteducation.sbs` حياً، ثم يُحوَّل إلى **301 Redirect خفيف (بدون عملية Node.js)** إلى `https://smarteducation.sbs/engineering` لحفظ SEO وتحرير موارد الاستضافة.
- **2026-12-25 (توسعة خطة ما بعد W9):** إضافة مرحلة مخصصة لتطوير واجهة العلامة التجارية **`m2y.net`** لتصبح بوابة احترافية موحدة لكل مشاريع الشركة (التعليم، الهندسة، الاستثمار، تحليل البيانات، وقطاع إدارة التصنيع المستقبلي مثل LCT وWire Rope).
- **2026-12-25 (المعيار التعليمي والبصري الإلزامي من المالك — بعد المعاينة الحية):**
  1. **الطابع البشري ومنطق المدرس المحترف:** كل محتوى تعليمي (شهادات أو ثانوية عامة) يُصاغ بأسلوب بشري مستفيض جداً كمدرس محترف (شرح عميق غير مختصر + أمثلة محلولة خطوة بخطوة + ملخصات + ملاحظات وتنبيهات امتحانية + رسوم بيانية وتوضيحية + خرائط ذهنية + صور/مخططات داعمة للفهم). التفاصيل الصغيرة تصنع الفارق!
  2. **عرض المعادلات بالـ `KaTeX` (صفر LaTeX خام):** كل معادلة تظهر بالرموز والكسور والأسس الرياضية الطبيعية للكتب والمراجع العلمية مع عزل كامل `dir="ltr"`.
  3. **إصلاح BiDi (العربي/الإنجليزي):** عزل المصطلحات الإنجليزية بـ `<bdi dir="ltr">` ومنع العناوين الإنجليزية العائمة عشوائياً في الوضع العربي.
  4. **الحيوية البصرية + الترتيب التجاري والتسويقي:** هوية لونية حية لكل قطاع وفصل واضح في التنقل والتسويق بين **بوابة المهندسين والشهادات الدولية الـ 7** وبين **بوابة الثانوية العامة** والأدوات المجانية.
  5. **استثمار كنز الـ 7 شهادات في `_sources/`:** `_sources/EngiSuite-Analytics/Master Industry-Leading Certifications/data/courses/{cmrp,cama,cre,pmp,lss,mlt,crl}` (دروس + بنوك امتحانات + Flashcards + Formulas + Case Studies + Cheatsheets) + `_sources/eng_Educations/src/lib/ref-content/` (~5.6 MB إجمالاً).
- **2026-12-25 (إغلاق W3+W4 و W5+W6 Core بنجاح):** تم دمج الفرعين على `main` بدون أي تعارضات (`ce5c398`, `1692bb8`) واجتاز المشروع `npm run verify` بالكامل (`verify:constitution` + `tsc --noEmit` + `eslint` بـ 0 تحذيرات + `vitest`: 19 suite / 233 tests + `next build`: 30 مساراً).

---

## 6. خطة تثبيت الأساس والعيوب المرصودة قبل أي توسع جديد (`Foundation Stabilization Backlog`)

> **قرار المالك الإلزامي (2026-12-26):** جمعنا من كل المشاريع الفرعية القديمة لنضع **الأساس السليم** الذي سنبني ونكمّل عليه. لذلك **أولوية الغد #1 هي حل جميع العيوب وضبط الأساس 100%** قبل إطلاق `Batch P3` أو أي ميزات جديدة.

### أ) العيوب المرصودة بالفعل في الفحص الأولي (~50% من الصورة):
1. **اختلال اللغة العربية في محتوى الشهادات والأكاديمية:**
   - أكاديمية الأسس الهندسية (22 مقرراً): **0% عربي** (100% إنجليزي خام).
   - الشهادات الدولية: `CMRP` (**19% عربي**)، `CAMA` (**10% عربي**)، `CRE` (**7% عربي**) — بينما الثانوية العامة ممتازة (**73%–77% عربي** بأسلوب مدرس).
   - **المطلوب:** خطة واضحة لتعريب/تلخيص/توضيح لغة المحتوى لكل قطاع بدلاً من مفاجأة العميل العربي بنصوص إنجليزية صرفة داخل واجهة عربية.
2. **كسر تبديل اللغة (i18n) في 78% من الصفحات:**
   - فقط **33 ملفاً من أصل 153 ملفاً** في `src/app/` يستخدم `useLocale()`؛ معظم صفحات `/engineering` و`/school` و`/engineering/simulators` و`/engineering/equations` مكتوبة عربي ثابت (Hardcoded Arabic).
3. **تضارب وتقادم الأرقام والنصوص والملاحة (Copy & Navigation Drift):**
   - `src/app/page.tsx`: ما زال يحسب `LIVE_SIMULATOR_COUNT = 2` (بدلاً من الكهرباء + الهيدروليك + PLC + التدريب).
   - `src/app/engineering/catalog-view.tsx`: ما زال يكتب **"5 دورات أكاديمية"** بدلاً من **22 مقرراً**.
   - `public/llms.txt`: ما زال يذكر **"5 engineering foundation courses"** دون الـ 22 مقرراً ولا الـ 298 معادلة ولا `/engineering/scientific`.
   - `src/components/shared/shell/nav-model.ts`: القائمة العلوية لـ «بوابة المهندسين» تخفي الأكاديمية الـ 22 والمعادلات الـ 298 والمحطة العلمية والـ Pipelines داخل بطاقات `/engineering` فقط.
4. **ازدواجية تجربة الشهادات (`CMRP` vs الـ 6 شهادات الأخرى):**
   - `CMRP` يعمل عبر `redirect` لتجربة قديمة مستقلة (`/certifications/cmrp/*`)، بينما `CAMA/CRE/PMP/Six Sigma/MLT/CRL` تعمل عبر `MultiCertExperience` بتبويبات مختلفة.
5. **نظافة تشغيلية وهندسية:**
   - وجود **10 ملفات قواعد بيانات اختبار مؤقتة مسرّبة** في `prisma/` (`w2-test-*.db`) يجب تنظيفها وإغلاق سبب تسريبها في اختبارات Vitest.
   - إضافة `agentRules: false` في `next.config.ts` لمنع Next.js 16.5 من توليد `AGENTS.md` مع كل `next dev`.

### ب) العيوب الإضافية من معاينة المالك (الـ ~50% المتبقية — تُجمع وتُسجّل أول جلسة غداً):
- [ ] تفعيل معاينة حية كاملة (`http://localhost:3001` أو عبر `chrome://inspect/#remote-debugging`) وتدوين كل ملاحظات المالك البصرية والوظيفية والتجارية صفحةً بصفحة.
- [ ] دمج ومراجعة فرعَي `Batch P2-B` (`origin/wave/p2-school-videos-and-grades` الجاهز عند `e1d7e23` + `wave/p2-pro-tools-and-logic` عند رفعه).
- [ ] تقسيم خطة الإصلاح والتثبيت على المبرمجين الخمسة بالتوازي (0% تداخل) حتى يصبح الأساس صلباً 100% قبل استكمال التطوير.
