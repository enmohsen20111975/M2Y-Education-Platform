# 05 - لوحة القيادة المعمارية والذاكرة الحية (`MASTER ARCHITECT COMMAND CENTER`)

> **المرجع الأعلى للتركيز والتنسيق (Single Source of Truth):** يُقرأ أولاً في بداية كل جلسة ويُحدَّث بعد كل دمج. يجمع القواعد الحديدية، حالة الفريق الخمسة، ما خلص، كل المشاكل المتبقية بالأولوية، وخارطة الطريق الكاملة حتى إطلاق `smarteducation.sbs` و`m2y.net`.

---

## 1. الخطوط الحمراء غير القابلة للتفاوض (ممنوع النسيان أبداً!)

1. **ممنوع حذف `_sources/`** (24 مصدراً نشطاً) أو `_archived_sources/` (26 مستودعاً مستبعداً) حتى اكتمال كل الحصاد وإذن المالك الصريح.
2. **ممنوع لمس Hostinger أو الـ VPS (`1100336` — `72.61.137.86`)** إلا بإذن صريح من المالك. الـ VPS محمي 100% لمشروع الشركة الرئيسي **`invist.m2y.net`** (`GLMinvestment` — 9 خدمات PM2).
3. **الصدق التقني 100% — صفر خدمات AI وهمية:** لا نملك اشتراك API لذكاء اصطناعي خارجي الآن. ممنوع إضافة أي زر أو صفحة أو نص يَعِد بـ "توليد كورسات بالذكاء الاصطناعي" أو `OCR` سحابي أو مساعد AI (ممنوع استيراد `_sources/course-builder-` و`ocr.js`). كل أدوات المنصة **محركات حتمية 100% تعمل في المتصفح مجاناً**.
4. **المحتوى البشري 100% ومقاومة عقوبات جوجل (`Google E-E-A-T`):**
   - عمق علمي حقيقي + أسلوب مدرس/مهندس خبير من أرض الواقع (ممنوع القوالب المعلّبة المكررة مثل "في هذا الدرس سنتعلم...").
   - في **الثانوية العامة المصرية ("مناهج مصر المتغيرة"):** رسوم هندسية وفيزيائية + خرائط ذهنية + إنفوجرافيك تلخيص + أسئلة اختياري **ومقالي** + طريقتا الحل (مقالي كامل + اختصار MCQ) + نظام إصدارات المنهج (`2025/2026`).
5. **ابدأ من حيث انتهى الآخرون (صفر إهدار توكنز):**
   - نحصد أولاً الـ **49 محاكياً الجاهزة** في `_sources/` (`25` هندسة/علمي + `24` ثانوية + `pdf-scribe-tables`) + أقوى مشاريع GitHub المفتوحة المصدر (`MathLive + CortexJS/Nerdamer`, `Apache ECharts`, `Excalidraw + Mermaid`, `JSXGraph`, `eecircuit-engine`, `epanet-js`) بدلاً من البناء من الصفر.
6. **تنظيم الكود والدستور:**
   - المنسق المعماري يخطط ويراجع ويدمج فقط؛ الفريق الخمسة الثابت ينفّذ بالتوازي (0% تداخل ملفات).
   - `package.json` واحد في الجذر، صفر `PrismaClient` خارج `src/core/db/`، حماية `server-side` لكل مسار مدفوع أو `/admin`، UI ≤ 300 سطر، Core ≤ 400 سطر، تشغيل المنصة 100% TypeScript/Next.js، واجتياز `npm run verify` إلزامي قبل أي دمج.
7. **قاعدة توفير التوكنز القصوى (`High-Payload Mega-Missions` — 2026-12-26):**
   - كلما زاد عدد الرسائل للمبرمج زاد هدر التوكنز. لذلك تُحمَّل كل رسالة بأكبر حزمة عمل مترابطة ممكنة (2–3 مهام متكاملة في نفس النطاق داخل رسالة واحدة) ويمكن تحميل مبرمج بعمل أثقل من الآخر بذكاء.

---

## 2. الحالة اللحظية للمنصة وفريق المبرمجين الثابت (2026-12-26)

- **المستودع الموحّد:** `https://github.com/enmohsen20111975/M2Y-Education-Platform`
- **الفريق السحابي الثابت (6 مبرمجين بالتوازي):** **براف (`Brave`)** | **فوكس (`Fox`)** | **كروم (`Chrome`)** | **أوبرا (`Opera`)** | **إدج (`Edge`)** | **دراجون (`Dragon`)**
- **حالة `main`:** أخضر 100% في `npm run verify` — **55 ملف اختبار / 1,010 اختباراً ناجحاً + 100 مساراً (0 أخطاء، 0 تحذيرات، 0 ملفات DB مسرّبة في `prisma/`).**
- **الأصول المرفوعة في `staging-sources/s3-sims-harvest/`:** `eng-sims` (13 محاكياً / 100KB) + `sinamics` (76KB) + `pdf-tables` (24KB) + `school-sims` (2.1MB).
- **ما تم بناؤه وتثبيته حتى الآن:**
  - **الشهادات الـ 7 (`CMRP, CAMA, CRE, PMP, Six Sigma, MLT, CRL`):** 4.7+ MB، تم إثراء 123 درساً بـ 738 مصطلحاً ثنائي اللغة و26 مثالاً ميدانياً بالـ KaTeX + شريط تبويبات موحد + شارات لغة المحتوى + شهادات PDF + FSRS-4.5 + إصلاح مسار `/certifications/[slug]/lessons/[lessonSlug]`.
  - **جناح الهندسة:** 20 حاسبة صناعية (مع الدليل الهندسي IEC/NEC/ASME/API/ISO وتقارير PDF Pro) + سلاسل التصميم `/engineering/pipelines` (14 جدول IEC/NEC) + 298 معادلة تفاعلية `/engineering/equations` (صفر `eval()`) + المحطة العلمية والكيمياء `/engineering/scientific` + المحاكيات الـ 4 (كهرباء DC، هيدروليك، PLC/Ladder + Oscilloscope، البوابات الرقمية `/engineering/simulators/logic` + التدريب) + أكاديمية الأسس الهندسية (**22 مقرراً** بشرح عربي عميق وربط حي بالأدوات).
  - **جناح الثانوية العامة:** 70 درساً عميقاً (رياضيات وفيزياء) + 400 فيديو YouTube `youtube-nocookie` + خرائط أولى وثانية ثانوي (31 كتاباً / 506 وحدات) + 4 مختبرات تفاعلية (`mafs`, `matter-js`, محاكيات، مصفوفات) + تثنية لغة AR/EN كاملة.
  - **الأدوات المجانية (`/free-tools`):** محلل CSV (`papaparse`) + محرر PDF البصري (`pdf-lib` + `pdfjs-dist` + نماذج جاهزة) + استوديو المخططات (`@xyflow/react` + 8 قوالب + SVG) + منشئ تقارير BI (`/free-tools/report-builder`).
  - **الهيكلة والأمان والـ SEO:** تنقل موحد بـ 4 أجنحة وأرقام حية ديناميكية (`platform-stats.ts`)، لوحة `/admin` محمية بـ `SUPER_ADMIN`، `ContentCache` LRU، شعار M2Y (`m2y.jpg`)، `robots.ts`، `sitemap.ts`، `llms.txt`، `llms-full.txt`، `ads.txt`، `JSON-LD`، و`GA4/AdSense` عبر env vars.

### لوحة متابعة الفريق الثابت الآن (5 مبرمجين بالتوازي):

| الاسم الثابت | المهمة الحالية (Live In-Flight) | الفرع | الحالة |
|---|---|---|---|
| **براف (`Brave`)** | `S3 MEGA-A`: حصاد **13 محاكياً هندسياً** (`mechanical-civil` + `Transformer3D/Lissajous/SineWave`) + **`SINAMICS MasterClass` الكامل** (`/engineering/sinamics`) في رسالة واحدة | `wave/s3-brave-eng-sims-sinamics` | 🚀 جاهز للإرسال الآن (`S2` ✅ مدمج `5fc3c12`) |
| **فوكس (`Fox`)** | `S3 MEGA-C`: **التأسيس التراكمي من ابتدائي للثانوي (`/school/foundations`) + موسوعة القوانين البصرية المجمّعة (`/school/formulas`) + حصاد 16 محاكياً جاهزاً (`/school/labs/interactive-suite`)** في رسالة واحدة | `wave/s3-fox-foundations-formulas-sims` | 🚀 جاهز للإرسال الآن (`S2` ✅ مدمج `ec9e36f`) |
| **كروم (`Chrome`)** | `S2`: بنك الأسئلة المقالية + طريقتا الحل (مقالي + اختصار MCQ) + مسائل المستويات العليا (`/school/essay-bank`) | `wave/s2-chrome-school-essay-mastery` | 🔄 شغال الآن |
| **أوبرا (`Opera`)** | `S3/S4 MEGA-F`: **السبورة الهندسية الحرة (`/free-tools/whiteboard`) + مختبر AC/RLC وتصحيح معامل القدرة + شبكات المواسير Darcy-Weisbach فوق `echarts` (`/engineering/simulators/ac-pipe-lab`)** | `wave/s3-opera-whiteboard-ac-pipe` | 🚀 جاهز للإرسال الآن (`S3 MEGA-B` ✅ مدمج `e3d9fb5`) |
| **إدج (`Edge`)** | `S3 MEGA-D`: **محطة الجبر الرمزي CAS بـ `nerdamer` (`/school/labs/cas`) + مركز الامتحانات الشاملة الموقّتة (`/school/exams`) + مناهج أولى وثانية ثانوي المعمّقة (`/school/grades` — 24 درساً / 120 سؤالاً)** في رسالة واحدة | `wave/s3-edge-cas-exams-grades` | 🔄 شغال الآن (`S2` ✅ مدمج `d8a4a7b`) |
| **دراجون (`Dragon`)** | `S3/S4 MEGA-E`: **تعميق الشرح العربي لآخر 3 شهادات (`Six Sigma`, `MLT`, `CRL`) → 7/7 مكتملة + معاينة KaTeX الحية في `/admin` + إغلاق `useLocale()` لـ `/admin`, `/dashboard`, `/(auth)` → 100% i18n** | `wave/s3-dragon-certs3-admin-i18n` | 🚀 جاهز للإرسال الآن (عضو جديد #6) |

---

## 3. سجل كل المشاكل والعيوب مرتباً بالأولوية (`P0 → P3`)

| الأولوية | المشكلة / الفجوة | الحالة | المسؤول / الدفعة |
|---|---|---|---|
| **P0** | فوضى ترتيب الأدوات والأرقام المتقادمة (`5 دورات`, `2 simulators`) وإخفاء الروابط في الـ Navbar | ✅ مغلقة | براف + إدج (`Batch S1`) |
| **P0** | كسر تبديل اللغة AR/EN في 78% من الصفحات | ✅ مغلقة للثانوية والهندسة والشهادات والأدوات | فوكس + كروم + أوبرا + إدج (`Batch S1`) |
| **P0** | تسريب 10 ملفات `prisma/w2-test-*.db` أثناء Vitest | ✅ مغلقة نهائياً | فوكس (`Batch S1`) |
| **P0** | مسار `/certifications/[slug]/lessons/[lessonSlug]` كان يرجع `404` | ✅ مغلقة | كروم (`Batch S1`) |
| **P0** | ضعف القيمة العربية في الشهادات والأكاديمية الـ 22 (كانت 1%–19% عربي) | ✅ تم رفعها جذرياً لـ 4 شهادات + كل الـ 22 مقرراً (متبقٍ تعميق `Six Sigma / MLT / CRL` في `S4`) | كروم + أوبرا (`Batch S1`) |
| **P0** | **0 رسوم هندسية (`diagram`) و0 خرائط ذهنية (`mind-map`) + أخطاء LaTeX وخلط `x`/`س`** في الـ 70 درساً للثانوية | ✅ مغلقة (35 رسماً SVG + 27 خريطة + ~3,700 إصلاح) | فوكس (`Batch S2 — ec9e36f`) |
| **P0** | **التأسيس التراكمي من ابتدائي للثانوي (`/school/foundations`) + موسوعة القوانين البصرية المجمّعة في مكان واحد (`/school/formulas`)** (طلب المالك الإضافي لقيمة مضاعفة) | 🚀 يُطلق الآن | فوكس (`Batch S3 MEGA-C`) |
| **P0** | **0 أسئلة مقالية (`Essay`)** وغياب طريقتي الحل (مقالي + اختصار MCQ) ومسائل المستويات العليا للثانوية المصرية | 🚀 يُطلق الآن | كروم (`Batch S2`) |
| **P0** | حماية المحتوى أمام جوجل (`E-E-A-T` + `/about` + إصدار المنهج `2025/2026` + حارس منع AI الوهمي) | ✅ مغلقة | براف (`Batch S2 — 5fc3c12`) |
| **P1** | بطاقات تلخيص بصرية (`Infographic Cheat Sheets`) قابلة للتحميل والمشاركة ليلة الامتحان | ✅ مغلقة | أوبرا (`Batch S2 — 930becb`) |
| **P1** | الشرح البشري العميق وقصص المصانع أسفل الحاسبات الـ 20 (لهزيمة OmniCalculator / EngineeringToolBox في جوجل) | ✅ مغلقة (20 مقالاً + 20 قصة مصنع + 60 FAQ) | إدج (`Batch S2 — d8a4a7b`) |
| **P1** | **استثمار كنز الـ 49 محاكياً الجاهزاً في `_sources/`** (`25` هندسة + `24` ثانوية + `SINAMICS` + `KineticGeometry` + `pdf-scribe-tables`) بدون إعادة بناء من الصفر | ⏳ الدفعة التالية مباشرة | الفريق الـ 5 (`Batch S3`) |
| **P1** | **ترقية المحركات بأقوى OSS على GitHub:** `MathLive + @cortex-js/compute-engine` (جبر رمزي ولوحة معادلات) + `ECharts` (منحنيات Pump/Weibull/Bode) + `@excalidraw/excalidraw` & `mermaid` + `JSXGraph` | ⏳ الدفعة التالية مباشرة | الفريق الـ 5 (`Batch S3`) |
| **P1** | تعميق دروس أولى وثانية ثانوي الفعلية + مركز الامتحانات التجريبية الموقّتة الشاملة `/school/exams` | ⏳ بعد `S2` | `Batch S3 / S4` |
| **P2** | تعميق الشرح العربي للشهادات الـ 3 المتبقية (`Six Sigma`, `MLT`, `CRL`) بنفس مستوى `CMRP/CAMA/CRE/PMP` | ⏳ قبل الإطلاق | `Batch S4` |
| **P2** | إضافة `agentRules: false` في `next.config.ts` لمنع توليد `AGENTS.md` عند `next dev` + ترقية محرر `/admin` (`@tiptap/react`) وإدارة إصدار المنهج المصري | ⏳ قبل الإطلاق | `Batch S4` |
| **P2** | **معاينة حية شاملة في Chrome لكل المسارات الـ 95+** (التحقق البصري، 0 أخطاء console/hydration، موبايل/ديسكتوب، رحلة الدفع والشهادة) | ⏳ قبل الإطلاق | `Batch S4 (Live QA)` |
| **P3** | تنظيف `staging-sources/` + قاعدة الإنتاج (MySQL/PostgreSQL) + الإطلاق على `smarteducation.sbs` + 301 من `engisuite.m2y.net` + ترقية `m2y_home` (`m2y.net`) | ⏳ بقرار المالك فقط | `W9 Launch` |

---

## 4. خارطة الطريق الكاملة بالدفعات حتى الإطلاق (Roadmap)

### ✅ المرحلة 1 — الأساس وحصاد المعرفة الأولي (`W1 → W9 + P2-A + P2-B + S1`) — **مكتملة 100%**
- 50 ملف اختبار / 914 اختباراً ناجحاً + 95 مساراً.

### 🔄 المرحلة 2 — `Batch S2` (المحتوى البشري والرسوم والمقالي والإنفوجرافيك وE-E-A-T) — **جارية الآن (5/5)**
- **براف:** E-E-A-T + `/about` + إصدار المنهج المصري `2025/2026` + حارس منع AI الوهمي.
- **فوكس:** ≥25 رسماً SVG + ≥25 خريطة ذهنية + تنظيف كل أخطاء LaTeX و`x`/`س` في الـ 70 درساً.
- **كروم:** بنك الأسئلة المقالية + طريقتا الحل (مقالي + اختصار MCQ) + مسائل المستويات العليا للثانوية المصرية.
- **أوبرا:** استوديو بطاقات التلخيص البصرية `/school/cheatsheets` (تحميل PNG/SVG/A4).
- **إدج:** المقالات البشرية وقصص المصانع + 60 FAQ أسفل الحاسبات الـ 20.

### ⏳ المرحلة 3 — `Batch S3` (حصاد الـ 49 محاكياً الجاهزاً في `_sources/` + أقوى محركات GitHub OSS)
*(قبل إطلاقها: ننسخ ~250 KB من `_sources/` إلى `staging-sources/s3-sims-harvest/` ونثبت حزم npm المعتمدة في commit واحد على `main` لمنع أي تعارض في `package.json`!)*
- **براف:** حصاد **10 محاكيات ميكانيكا وإنشاءات وموائع** من `_sources/EngiSuite-Analytics/simulations/` (`BeamDeflection`, `StressStrain`, `ConcreteMix`, `GearRatio`, `HeatEngine`, `AirfoilLift`, `FluidFlow`, `TorqueSim`, `PistonSim`, `CompressionTest`) في `/engineering/simulators/mechanical-civil`.
- **فوكس:** حصاد **11+ محاكي فيزياء ورياضيات وعلوم متكاملة** من `_sources/education` (`Magnetism`, `ElectricPotential`, `Optics`, `Friction`, `Limits`, `Trigonometry`, `Geometry`, `PeriodicTable`, `Cell`, `DNA`) في `/school/labs/interactive-sims` + ربطها بـ `JSXGraph`.
- **كروم:** حصاد **`SINAMICS MasterClass` الكامل** (`SinamicsInverterFlow`, `SinamicsMotorLab`, `SinamicsPIDLab` + `Transformer3D` + `LissajousFigures`) في `/engineering/sinamics` + مركز الامتحانات التجريبية الشاملة الموقّتة `/school/exams`.
- **أوبرا:** دمج **`@excalidraw/excalidraw` + `mermaid`** في `/free-tools/whiteboard` + حصاد استخراج الجداول من PDF من `_sources/pdf-scribe-tables`.
- **إدج:** دمج **`mathlive` + `@cortex-js/compute-engine` (أو `nerdamer`)** لمحطة الجبر الرمزي `/school/labs/cas` + **`echarts`** لمنحنيات الهندسة (`/engineering/charts`: Pump H-Q, Weibull, Motor Torque-Speed, Bode).

### ⏳ المرحلة 4 — `Batch S4` (الإغلاق التجاري والمعاينة الحية الشاملة)
- تعميق الشرح العربي للشهادات الـ 3 المتبقية (`Six Sigma`, `MLT`, `CRL`) + تعميق محتوى أولى وثانية ثانوي.
- ترقية محرر `/admin` بـ `@tiptap/react` + إضافة `agentRules: false` في `next.config.ts`.
- تنظيف `staging-sources/` بالكامل وتحديث نهائي لـ `sitemap.ts`, `llms.txt`, `llms-full.txt`.
- معاينة حية كاملة بالمتصفح (Desktop + Mobile + AR + EN + Auth + Payment + PDF) حتى نصل لـ 0 عيوب.

### ⏳ المرحلة 5 — `W9 Launch` + ترقية `m2y.net` (`m2y_home`) — **بقرار صريح من المالك فقط**
- الإطلاق على **`smarteducation.sbs`** (Hostinger Business Hosting `u449943183` — MySQL `127.0.0.1:3306` أو PostgreSQL سحابي — مع حماية كاملة للـ VPS `1100336` / `72.61.137.86` المخصص لـ `invist.m2y.net`).
- بعد الاختبار الحي المستقر: تحويل **`engisuite.m2y.net`** إلى **301 Redirect خفيف** إلى `https://smarteducation.sbs/engineering`.
- ترقية مستودع **`https://github.com/enmohsen20111975/m2y_home`** (`m2y.net`) كبوابة الهبوط المركزية الفخمة لكل قطاعات M2Y: (1) التعليم والشهادات، (2) الهندسة والمحاكيات، (3) الاستثمار `invist.m2y.net`، (4) تحليل البيانات والأدوات المجانية، (5) قطاع إدارة التصنيع المستقبلي (`LCT Maintenance` و`Wire Rope` في مشاريع منفصلة).
- حذف `_sources/` فقط بعد إذن المالك الصريح.

---

## 5. قائمة فحص الدمج الصارمة + فهرس الوثائق المرجعية

### قائمة فحص كل فرع قبل الدمج (إلزامية):
- [ ] كل الملفات المعدّلة داخل `Allowed files` فقط (صفر تداخل، صفر `node_modules`/`package.json` غير مصرّح به).
- [ ] صفر `PrismaClient` خارج `src/core/db/`، وحماية `server-side` لكل مسار مدفوع/إداري.
- [ ] صفر ادعاءات AI وهمية أو روابط ميتة أو نصوص قالبية ركيكة.
- [ ] `npm run verify` ناجح 100% (`verify:constitution` + `typecheck` + `lint` بـ 0 تحذيرات + `vitest` بـ 0 تسريب DB + `next build`).

### فهرس الوثائق المرجعية داخل `docs/`:
- `01-الدستور.md` — الدستور الهندسي الأعلى (≤300 UI / ≤400 Core، بيئة جذرية واحدة).
- `02-MASTER-PLAN.md` & `Agent.md` — الخطة الرئيسية وقالب التوجيه والمراجعة.
- `04-OSS-UPGRADE-AND-IP-MAP.md` — سياسة المصادر المفتوحة العالمية.
- `07-DEEP-SOURCES-MASTER-AUDIT.md` — جرد أصول `_sources/` الأولي.
- `08-CONTENT-COMPETITIVE-AND-HONESTY-STRATEGY.md` — استراتيجية المحتوى البشري 100%، الصدق التقني، والمنافسة.
- `09-SIMULATORS-AND-OSS-HARVEST-MAP.md` — خريطة الـ 49 محاكياً الجاهزاً في `_sources/` ومحركات GitHub المفتوحة المصدر.

### أرشيف الموجات المنجزة على `main` (2026-12-25 → 2026-12-26):
`W1 (ea439a5)` → `W2 (70af295)` → `W3+W4 (ce5c398)` → `W5+W6 Core (1692bb8)` → `W5+W6 UI (ef97568)` → `W7 (7e9f89a)` → `W8-A (547e530)` → `W8-B (55d384e)` → `W8-C (81c2fe3)` → `C1 (cf7d34f)` → `C2 (b2e0690)` → `C3 (6a98132)` → `UX-1 (e08d292)` → `UX-2 (e4998c1)` → `CERT-ALL (3f1a02a, 2ebc684)` → `PRO-PDF (a2f44f6)` → `W9-CACHE-SRS (ed58fce)` → `HARVEST-CERT (7a68127)` → `HARVEST-SCHOOL (e91d363)` → `TURBO-OSS (17c7f0d)` → `SIM-PLC (8a9fb3b)` → `SCHOOL-SIMS (6978ee0)` → `PIPELINES-ACADEMY (cc7de57)` → `W9-SEO (18258cf)` → `P2-ACADEMY-22 (c4e33a0)` → `P2-EQUATIONS-SCIENTIFIC (5b38a7f)` → `P2-PRO-TOOLS (ac9936a)` → `P2-SCHOOL-VIDEOS (e1d7e23)` → `S1-BRAVE (226297d)` → `S1-FOX (7a34f95)` → `S1-OPERA (3ab7b78)` → `S1-EDGE (72d5843)` → `S1-CHROME (2ec5302)`.
