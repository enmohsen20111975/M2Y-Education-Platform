# 07 - الجرد الشامل للكنوز الكامنة في `_sources/` وخطة الحصاد العميق (`Phase 2 Deep Harvest`)

> وثيقة مرجعية دائمة للمنسق المعماري (Coordinator/Architect). توثّق **كل** الأصول والمقررات والمعادلات والأدوات وقواعد البيانات الموجودة فعلياً في `_sources/` التي لم تُستخرج بعد في `v1.0`، حتى لا يُنسى أي أصل ولا يُعاد اختراع أي عجلة قبل الإطلاق التجاري على `smarteducation.sbs`.

**تاريخ الجرد:** 2026-12-25  
**القرار المعتمد من المالك:** **الخيار (ب)** — تأجيل الإطلاق على `smarteducation.sbs` حتى استخراج وتفعيل القوة الكامنة الحقيقية في `_sources/` والانتقال من اللمحات إلى منتج تجاري متكامل لا يُقهر. **ممنوع حذف `_sources/` حتى اكتمال كل موجات Phase 2.**

---

## 1. جرد الـ 17 مقرراً هندسياً المتبقية في `EngiSuite-Analytics/src/ref-content/` (2.4 MB)

*(تم استخراج 5 مقررات فقط في v1.0: `thermodynamics`, `hydraulics-and-hydrology`, `electrical-circuits`, `digital-logic-design`, `engineering-chemistry`. المتبقي 17 مقرراً كاملاً من 24 قسماً لكل درس:)*

1. `control-systems.ts` (159 KB) — أنظمة التحكم
2. `electronics.ts` (179 KB) — الإلكترونيات
3. `engineering-mechanics.ts` (180 KB) — الميكانيكا الهندسية
4. `engineering-physics.ts` (138 KB) — الفيزياء الهندسية
5. `engineering-economics-management.ts` (136 KB) — الاقتصاد والإدارة الهندسية
6. `environmental-engineering.ts` (128 KB) — الهندسة البيئية
7. `fluid-mechanics.ts` (126 KB) — ميكانيكا الموائع
8. `geotechnical-engineering.ts` (142 KB) — الهندسة الجيوتقنية
9. `heat-transfer.ts` (136 KB) — انتقال الحرارة
10. `machine-design.ts` (162 KB) — تصميم الآلات
11. `materials-science.ts` (159 KB) — علم المواد
12. `mechanical-engineering-design.ts` (166 KB) — التصميم الميكانيكي
13. `mechanical-vibrations.ts` (145 KB) — الاهتزازات الميكانيكية
14. `mechanics-of-materials.ts` (155 KB) — مقاومة المواد
15. `structural-analysis.ts` (175 KB) — التحليل الإنشائي
16. `surveying.ts` (116 KB) — المساحة الهندسية
17. `transportation-engineering.ts` (121 KB) — هندسة النقل والطرق

**الهدف:** ترقية `/engineering/academy` من 5 → **22 مقرراً هندسياً أكاديمياً كاملاً** مع تصنيف بالتخصص (كهرباء / ميكانيكا / مدني / كيمياء / إدارة وتحكم) وبحث فوري.

---

## 2. مكتبة المعادلات الهندسية والحاسبة العلمية والجبر الرمزي (`~1.5 MB`)

| المصدر | الملفات الفعلية | المحتوى المستهدف استخراجه |
|---|---|---|
| `EngiSuite-Analytics/prisma/equations/` | 10 ملفات (428 KB): `chemical-batch1`, `civil-batch1..2`, `electrical-batch1..3`, `electrical-ups-battery`, `mathematics-batch1`, `mechanical-batch1..2` | موسوعة تفاعلية لـ **100+ معادلة هندسية** قابلة للبحث والتشغيل المباشر في `/engineering/equations` |
| `mechanical-calculator/` | `data/{mechanicalData,translations,units}.ts` (121 KB) + `services/{calculationService,reportService,unitService}.ts` (55 KB) | جداول هندسية ميكانيكية حقيقية (مسامير، قطاعات، رولمان بلي، تروس، مواسير) + حاسبات ميكانيكية موسّعة |
| `full-calculator/` | `components/{Calculator,ConstantsTable,DifferentiationSolver,EquationSolver,GeometrySolver,GraphPlotter,IntegrationSolver,ReactionSimulator,UnitConverter,VectorSolver,ChemistryLab}.tsx` + `data/equations/*.ts` (9 ملفات) | **مختبر الحاسبة العلمية ومحول الوحدات والثوابت الفيزيائية والكيمياء وحلّال المتجهات** تحت `/engineering/scientific` |
| `Math/math-suite/` | `assets/libs/algebrite.min.js` (325 KB) + `js/{calc,matrix,exercises,graph}.js` | جبر رمزي (CAS) للاشتقاق والتكامل وحل المعادلات رمزياً |

---

## 3. أدوات الإنتاجية والمحاكيات المتقدمة (Lead Magnets & Pro Tools)

| المصدر | الملفات الفعلية | الترقية المستهدفة |
|---|---|---|
| `pdf-editor/js/` | 13 وحدة (119 KB): `canvas.js`, `tools-palette.js`, `properties.js`, `ocr.js`, `advanced-features.js`, `export.js` | ترقية `/free-tools/pdf` إلى **محرر PDF بصري حقيقي** (إضافة نص، رسم، توقيع، علامة مائية، أختام، تدوير/دمج/تقسيم) 100% في المتصفح |
| `diagram-studio/` | 31 وحدة (565 KB): `shapes-library.js`, `InfiniteCanvas.js`, `Layers.js`, `StickyNotes.js`, `TemplateLibraryModule.js`, `ExportModule.js` | ترقية `/free-tools/diagram-studio` بمكتبة الأشكال الهندسية والكهربائية والقوالب والطبقات وتصدير SVG/PNG |
| `report-builder-web-application/js/app/` | 16 وحدة (444 KB): `advanced-charts.js`, `query-builder.js`, `data-binding.js`, `drag-drop.js`, `templates.js`, `export.js` | إطلاق **`/free-tools/report-builder`** (منشئ تقارير ولوحات BI تفاعلية بالسحب والإفلات 100% في المتصفح) |
| `EngiSuite-Analytics/frontend-react/src/pages/` | `LogicSimulatorPage.jsx` + `FluidSimulatorPage.jsx` + `CableSizingPage.jsx` | إضافة **محاكي البوابات الرقمية (Digital Logic Simulator)** تحت `/engineering/simulators/logic` |

---

## 4. قواعد بيانات `PDF-extractor` للمناهج والفيديوهات (`27.3 MB`)

- `books.db` (18.6 MB): **72 كتاباً، 789 وحدة، 1,335 درساً، 1,665 قسماً**
- `videos.db` (8.6 MB): **2,036 فيديو YouTube تعليمي** + **882 مدرساً/قناة** + 7 قوائم تشغيل
- `quizzes.db` (48 KB): 12 اختباراً، 60 سؤالاً، 194 خياراً
- **القاعدة القانونية والمعمارية:** يُستخرج فقط المحتوى النظيف المهيكَل وروابط YouTube الرسمية (Embeds) بعد الفلترة حسب الصف والمادة (بدون نسخ ملفات DB خام أو صور غير مراجَعة الحقوق).

---

## 5. خطة التنفيذ المرحلية (`Phase 2 Deep Harvest` — موجتان متوازيتان كل مرة)

| الدفعة | الموجة | النطاق والملفات المرجعية |
|---|---|---|
| **P2-A (الآن)** | **`P2-ACADEMY-22`** | استخراج الـ 17 مقرراً هندسياً المتبقية من `EngiSuite-Analytics/src/ref-content/` → 22 مقرراً كاملاً في `/engineering/academy` |
| **P2-A (الآن)** | **`P2-EQUATIONS-SCIENTIFIC`** | استخراج الـ 10 ملفات في `prisma/equations/` + `full-calculator` (محول الوحدات + الثوابت + حلّال المعادلات والمتجهات + الكيمياء) + `mechanical-calculator` → `/engineering/equations` و`/engineering/scientific` |
| **P2-B (التالي)** | **`P2-PRO-TOOLS-UPGRADE`** | ترقية `/free-tools/pdf` (محرر نص/توقيع/علامة مائية من `pdf-editor`) + `/free-tools/diagram-studio` (مكتبة الأشكال والقوالب من `diagram-studio`) + إضافة `/free-tools/report-builder` (من `report-builder-web-application`) + محاكي البوابات الرقمية `/engineering/simulators/logic` |
| **P2-B (التالي)** | **`P2-SCHOOL-VIDEOS-AND-BOOKS`** | استخراج الفيديوهات التعليمية المرتبطة بالفصول من `PDF-extractor/videos.db` + تعميق دروس وبنوك أسئلة الثانوية من `books.db` و`quizzes.db` |
