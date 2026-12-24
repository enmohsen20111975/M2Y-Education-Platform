# M2Y Education Platform
## الخطة الرئيسية لتجميع مشاريع التعليم والهندسة والشهادات المهنية

**الهدف:** تحويل المشاريع الحالية إلى منصة تعليمية وهندسية تجارية واحدة، مع الحفاظ على الكود والمحتوى القابل لإعادة الاستخدام، ومنع تكرار الأنظمة.

---

# 1. القرار المعماري النهائي

## المشروع الجديد

- اسم المستودع: `M2Y-Education-Platform`
- مستودع GitHub واحد.
- تطبيق Next.js واحد.
- Backend واحد داخل التطبيق.
- قاعدة بيانات واحدة.
- نظام حسابات وصلاحيات واحد.
- لوحة إدارة واحدة.
- ثلاث وحدات تجارية مستقلة داخل نفس التطبيق.

### المنتجات الثلاثة

| الوحدة | الجمهور | النطاق |
|---|---|---|
| School | طلاب الثانوية العامة في مصر | علمي رياضة فقط: رياضيات وفيزياء |
| Engineering | المهندسون والفنيون | حاسبات ومحاكيات وأدوات هندسية |
| Professional Certifications | المهندسون الراغبون في الشهادات المهنية | CMRP أولاً، ثم شهادات أخرى |

**مهم:** دي مش 3 تطبيقات منفصلة داخل Monorepo. البداية هتكون تطبيق واحد Modular Monolith، وكل منتج له مساراته ووظائفه وصلاحياته.

السبب: أنت بتشتغل لوحدك، ومش محتاج تدير 3 تطبيقات و3 قواعد بيانات و3 عمليات نشر.

---

# 2. خريطة المستودعات الحالية وقرار التعامل مع كل واحد

كل رابط في الجداول التالية هو رابط المستودع الأصلي. المستودعات الأصلية تفضل موجودة بدون حذف أو تعديل أثناء عملية التجميع.

## A. الأساس التعليمي ومنصة التعلم

| المستودع | دوره في المشروع الجديد | القرار |
|---|---|---|
| [eng_Educations](https://github.com/enmohsen20111975/eng_Educations) | Next.js/Prisma، إدارة محتوى وتسجيل واختبارات وتصحيح وتقدم | **المرشح الأساسي لبناء Learning Core** |
| [education](https://github.com/enmohsen20111975/education) | SmartEdu، مناهج الثانوية وبنوك الأسئلة والمحاكيات | نقل وحدة الثانوية ومحتواها |
| [Gemini-education-version](https://github.com/enmohsen20111975/Gemini-education-version) | بيانات تعليمية وواجهات AI وتوليد امتحانات | استخراج الوظائف والبيانات المفيدة فقط |
| [new-studing](https://github.com/enmohsen20111975/new-studing) | منصة تعليمية أقدم فيها دروس وكتب وفيديو وأسئلة | مصدر احتياطي للمحتوى والوظائف الفريدة |
| [Math](https://github.com/enmohsen20111975/Math) | Math Suite ودروس وأدوات رياضيات JavaScript | استخراج الأدوات والدروس المناسبة لقسم الرياضيات |

**قرار المجموعة:** نبدأ من `eng_Educations` كأساس مرشح؛ لأنه يحتوي بالفعل على وظائف أقرب إلى منصة تعلم واختبارات. ونستخدم `education` كمصدر رئيسي لقسم الثانوية.

لا ننقل `new-studing` بالكامل؛ حجمه كبير، وفيه احتمال تداخل مع `education`.

## B. الشهادات المهنية والتدريب الهندسي

| المستودع | دوره في المشروع الجديد | القرار |
|---|---|---|
| [EngiSuite-Analytics](https://github.com/enmohsen20111975/EngiSuite-Analytics) | محتوى CMRP، حوالي 100 سؤال، محاكيات وواجهة React/Express/Prisma | استخراج بنك الأسئلة والمحتوى والمحاكيات المفيدة |
| [port-prime-cmrp](https://github.com/enmohsen20111975/port-prime-cmrp) | CourseDashboard وModuleContent وبيانات CMRP | مراجعة المحتوى ودمج الأجزاء الفريدة |
| [SINAMICS-MasterClass](https://github.com/enmohsen20111975/SINAMICS-MasterClass) | محتوى مرجعي عن SINAMICS | مصدر لمقرر مستقبلي؛ README فقط حسب الجرد |
| [CMRP-exam](https://github.com/enmohsen20111975/CMRP-exam) | مستودع مرتبط بالامتحانات | لا يوجد كود مثبت؛ لا ننقل منه شيئاً حالياً |
| [course_app](https://github.com/enmohsen20111975/course_app) | README وملف make فقط | لا يدخل في النسخة الأولى |
| [course-builder-](https://github.com/enmohsen20111975/course-builder-) | أداة React/Vite/Gemini لتوليد كورسات واختبارات وFlashcards | أداة داخلية لإعداد المحتوى، وليست جزءاً من واجهة الطالب |

**قرار المجموعة:** نستخدم `eng_Educations` كأساس لمنصة التعلم، و`EngiSuite-Analytics` كمصدر لمحتوى CMRP والمحاكيات المختارة.

هناك تداخل مهم: 23 من 25 ملف محتوى مرجعي متطابق بين `eng_Educations` و`EngiSuite-Analytics`. لذلك ممنوع نسخ المحتوى مرتين. نحدد نسخة مرجعية واحدة ونستخرج الملفات الفريدة فقط.

## C. الحاسبات والأدوات الهندسية

| المستودع | المحتوى المعروف | القرار |
|---|---|---|
| [mechanical-calculator](https://github.com/enmohsen20111975/mechanical-calculator) | React/TypeScript، components وdata وservices | مرشح لحاسبات الميكانيكا |
| [electrical-calculations](https://github.com/enmohsen20111975/electrical-calculations) | React/TypeScript، components وconstants وi18n | مرشح أساسي لحاسبات الكهرباء |
| [eng_calc_flutter](https://github.com/enmohsen20111975/eng_calc_flutter) | تطبيق Flutter وحزمة Assets كبيرة | استخراج الحسابات المفيدة، مع مراجعة حقوق الأصول |
| [Easy-Engineers-calculator](https://github.com/enmohsen20111975/Easy-Engineers-calculator) | تطبيق Dart/Flutter | مقارنة وظائفه مع eng_calc_flutter ومنع التكرار |
| [GLMEngSuite](https://github.com/enmohsen20111975/GLMEngSuite) | Next.js/sql.js، حسابات ومقررات وتقارير ومحاكيات | مصدر مساعد، وليس أساس المنصة |
| [Eng_suit](https://github.com/enmohsen20111975/Eng_suit) | واجهة HTML/JS/CSS وأدوات هندسية | استخراج أي أدوات أو واجهات غير مكررة |
| [electrical-projects-management](https://github.com/enmohsen20111975/electrical-projects-management) | مشروع إدارة مشروعات كهربائية | مراجعة محلية قبل تحديد الجزء القابل للاستخدام |
| [full-calculator](https://github.com/enmohsen20111975/full-calculator) | حاسبات عامة TypeScript | استخراج الحسابات المفيدة فقط |
| [wirerope](https://github.com/enmohsen20111975/wirerope) | فحص أداء واستخدام Wire Rope | أداة تخصصية مستقلة داخل قسم الهندسة |
| [LCT_Maintenance](https://github.com/enmohsen20111975/LCT_Maintenance) | تحليل CM وBDN | مصدر محتمل لأدوات الصيانة والاعتمادية |

### قرار الحاسبات

لن ننقل كل الحاسبات باعتبارها منتجات منفصلة.

هيكون عندنا محرك حسابات موحد، وكل حاسبة عبارة عن Module مستقل له:

- اسم ووصف ووحدة هندسية.
- المدخلات المطلوبة.
- معادلات الحساب.
- النتائج والوحدات.
- شرح المعادلات ومصدرها.
- أمثلة تشغيل.
- إمكانية حفظ النتائج للمستخدم المسجل.

أي حاسبة مكررة يتم اختيار أفضل تنفيذ لها فقط.

## D. المحاكيات الكهربائية والهيدروليكية

| المستودع | المحتوى المعروف | القرار |
|---|---|---|
| [electric-simulator](https://github.com/enmohsen20111975/electric-simulator) | واجهة ومحرك وخادم ومحاكيات | مرشح للمقارنة واستخراج الوظائف الفريدة |
| [electrical-simulator_JS](https://github.com/enmohsen20111975/electrical-simulator_JS) | Modules وTests وأمثلة دوائر | مرشح قوي لمحرك محاكاة الكهرباء |
| [electrical-simulator-from-google-AI-studio](https://github.com/enmohsen20111975/electrical-simulator-from-google-AI-studio) | React/TypeScript ومحاكاة وتعليم | استخراج المحاكيات أو الدروس الفريدة |
| [Electric](https://github.com/enmohsen20111975/Electric) | محرك محاكاة وأمثلة دوائر JavaScript | مصدر للمحاكاة الكهربائية |
| [Electric-Circuits](https://github.com/enmohsen20111975/Electric-Circuits) | حجم GitHub صفر | لا يدخل حالياً |
| [Hydraulic-Simulator-ready](https://github.com/enmohsen20111975/Hydraulic-Simulator-ready) | Python/JavaScript، Backend وFrontend ومحرك هيدروليك | مرشح لمحاكاة الهيدروليك |
| [Hydraulic-Simulator_JS](https://github.com/enmohsen20111975/Hydraulic-Simulator_JS) | Modules ومحاكاة وأمثلة واختبارات | مرشح لاستخراج محرك JavaScript |
| [fluid-simulator-from-google-AI-studio](https://github.com/enmohsen20111975/fluid-simulator-from-google-AI-studio) | React/TypeScript ومحاكاة وبيانات ودروس | مصدر إضافي لمحاكاة الموائع |

**قرار المجموعة:** نعمل مكتبة محاكاة واحدة داخل المنصة، لكن كل نوع له Module مستقل:

- Electrical Simulation
- Hydraulic Simulation
- Fluid Simulation

لا ندمج ثلاثة محركات كهرباء أو ثلاثة محركات هيدروليك في نفس الوقت. نختار أفضل نسخة بعد مقارنة محلية واحدة، ونستخرج المميزات غير الموجودة في النسخة المختارة.

## E. أدوات التقارير والملفات والرسومات

| المستودع | دوره المحتمل | القرار |
|---|---|---|
| [report-builder-web-application](https://github.com/enmohsen20111975/report-builder-web-application) | إنشاء تقارير وDashboard وTutorials | استخراج نظام التقارير والتصدير |
| [diagram-studio](https://github.com/enmohsen20111975/diagram-studio) | أداة إنشاء رسومات ومخططات | وحدة إضافية مستقبلية |
| [pdf-scribe-tables](https://github.com/enmohsen20111975/pdf-scribe-tables) | React/Vite وأداة PDF | أداة داخلية لاستيراد الجداول عند الحاجة |
| [pdf-editor](https://github.com/enmohsen20111975/pdf-editor) | أداة PDF JavaScript | لا تدخل النسخة الأولى إلا لو لها وظيفة مطلوبة |
| [pdf_editor_flutter](https://github.com/enmohsen20111975/pdf_editor_flutter) | حجم GitHub صفر | لا يدخل حالياً |
| [PDF-extractor](https://github.com/enmohsen20111975/PDF-extractor) | ملفات Backend وCode وContent وقواعد بيانات كتب واختبارات وفيديو | مصدر محتوى واستخراج، وليس جزءاً من تشغيل الموقع |

**تحذير:** لا ننقل قواعد بيانات `PDF-extractor` الضخمة مباشرة. نفحص محتواها وبنيتها وحقوق الملفات، ثم نستخرج البيانات المطلوبة فقط.

## F. المستودعات المختلطة والمساعدة

| المستودع | القرار |
|---|---|
| [Web-Apps](https://github.com/enmohsen20111975/Web-Apps) | حزمة تطبيقات مختلطة؛ استخراج الوظائف التعليمية المفيدة فقط، وليس نسخ المستودع كله |
| [django-webapp-backend](https://github.com/enmohsen20111975/django-webapp-backend) | يحتوي صفحات ومشاريع JavaScript ونسخ Physics وEngiSuite؛ مصدر انتقائي فقط |
| [the-Gate](https://github.com/enmohsen20111975/the-Gate) | APIs ومقالات وكورسات وتجميع محتوى؛ خارج النسخة الأولى |
| [m2y_home](https://github.com/enmohsen20111975/m2y_home) | مصدر محتمل لصفحات الموقع والتسويق |
| [M2ydeveloper](https://github.com/enmohsen20111975/M2ydeveloper) | Landing Page؛ نستفيد من أي تصميم أو مكون مفيد |
| [Dashboard](https://github.com/enmohsen20111975/Dashboard) | مراجعة أي مكونات إدارية قابلة لإعادة الاستخدام |
| [data-analysis](https://github.com/enmohsen20111975/data-analysis) | مصدر محتمل للتحليلات، بعد مراجعة الكود |
| [power-Data-analysis](https://github.com/enmohsen20111975/power-Data-analysis) | حجم GitHub صفر؛ لا يدخل |
| [scraper-test](https://github.com/enmohsen20111975/scraper-test) | تجارب جمع بيانات؛ لا يدخل في التطبيق الأساسي |
| [web_scrapping](https://github.com/enmohsen20111975/web_scrapping) | تجارب Scraping؛ لا يدخل في التطبيق الأساسي |
| [post-generator](https://github.com/enmohsen20111975/post-generator) | أداة تسويق ومحتوى؛ اختيارية وخارج النسخة الأولى |
| [video-factory](https://github.com/enmohsen20111975/video-factory) | مشروع قديم لإنتاج الفيديو؛ لا نعيد دمج محرك الفيديو منه |

---

# 3. ContentStudio: التكامل الخارجي

المستودع:

[ContentStudio](https://github.com/enmohsen20111975/ContentStudio)

**لن ندمجه داخل المشروع الجديد.**

سيظل مشروعاً مستقلاً، والمنصة التعليمية تتعامل معه كخدمة إنتاج محتوى وفيديو.

طريقة الربط:

1. إنشاء الفيديو أو المحتوى في ContentStudio.
2. إرجاع رابط الفيديو ومعرّف المحتوى والبيانات الوصفية.
3. ربط الفيديو بدرس أو مقرر داخل المنصة.
4. الطالب يشاهد الفيديو من صفحة الدرس.
5. إدارة الفيديوهات والروابط من لوحة الإدارة.

ممنوع بناء محرك فيديو جديد داخل Education Platform أو نسخ محرك ContentStudio مرة ثانية.

---

# 4. شكل المشروع الجديد على اللابتوب

المجلد الرئيسي:

```text
M2Y-Education-Workspace/
│
├── M2Y-Education-Platform/
│   └── المشروع الجديد الوحيد الذي سيحتوي على Git
│
├── _sources/
│   ├── eng_Educations/
│   ├── education/
│   ├── EngiSuite-Analytics/
│   ├── port-prime-cmrp/
│   ├── mechanical-calculator/
│   ├── electrical-calculations/
│   ├── hydraulic-sources/
│   ├── electrical-sources/
│   └── باقي المصادر المطلوبة
│
└── _backup/
    └── نسخ احتياطية قبل أي نقل
```

مهم جداً:

- لو المستودع موجود بالفعل على اللابتوب، نستخدم النسخة الموجودة بعد مراجعة حالتها.
- لا نكرر تنزيل مستودع موجود.
- مجلد `_sources` خارج Git الخاص بالمشروع الجديد.
- لا نضع المستودعات القديمة داخل المشروع الجديد لمجرد الاحتفاظ بها.
- لا نحذف أو نؤرشف أي Repository أصلي.

---

# 5. الهيكل النهائي داخل المستودع الجديد

```text
M2Y-Education-Platform/
│
├── app/
│   │
│   ├── (public)/
│   │   ├── page.tsx
│   │   ├── about/
│   │   └── pricing/
│   │
│   ├── (auth)/
│   │   ├── login/
│   │   ├── register/
│   │   └── reset-password/
│   │
│   ├── school/
│   │   ├── page.tsx
│   │   ├── math/
│   │   └── physics/
│   │
│   ├── engineering/
│   │   ├── page.tsx
│   │   ├── electrical/
│   │   ├── mechanical/
│   │   ├── hydraulic/
│   │   ├── reliability/
│   │   └── tools/
│   │
│   ├── certifications/
│   │   ├── page.tsx
│   │   ├── cmrp/
│   │   └── sinamics/
│   │
│   ├── dashboard/
│   │
│   ├── admin/
│   │   ├── users/
│   │   ├── courses/
│   │   ├── questions/
│   │   ├── exams/
│   │   ├── engineering-tools/
│   │   ├── subscriptions/
│   │   ├── content/
│   │   └── analytics/
│   │
│   └── api/
│       └── v1/
│
├── src/
│   │
│   ├── core/
│   │   ├── auth/
│   │   ├── permissions/
│   │   ├── products/
│   │   ├── subscriptions/
│   │   ├── payments/
│   │   ├── learning/
│   │   ├── examinations/
│   │   ├── progress/
│   │   ├── media/
│   │   ├── reporting/
│   │   └── analytics/
│   │
│   ├── domains/
│   │   ├── school/
│   │   │   ├── math/
│   │   │   ├── physics/
│   │   │   └── question-banks/
│   │   │
│   │   ├── engineering/
│   │   │   ├── electrical/
│   │   │   ├── mechanical/
│   │   │   ├── hydraulic/
│   │   │   ├── fluid/
│   │   │   ├── maintenance/
│   │   │   └── calculators/
│   │   │
│   │   └── certifications/
│   │       ├── cmrp/
│   │       └── sinamics/
│   │
│   ├── components/
│   ├── lib/
│   └── server/
│
├── prisma/
│   └── schema.prisma
│
├── content/
│   ├── school/
│   ├── engineering/
│   └── certifications/
│
├── public/
│   ├── images/
│   ├── icons/
│   └── documents/
│
├── integrations/
│   └── contentstudio/
│
├── scripts/
│   └── migration/
│
├── docs/
│   ├── 00-architecture-rules.md
│   ├── architecture.md
│   ├── repository-map.csv
│   └── migration-log.md
│
└── tests/
    └── smoke/
```

**ملحوظة:** الهيكل ده تنظيمي مقترح. مش معناه إننا ننشئ كل المجلدات ونكتب فيها كود من أول يوم. كل Module يتضاف لما نبدأ نقله فعلياً.

---

# 6. المعمارية التقنية

## الطبقة الأولى: واجهة المستخدم

- Next.js
- React
- TypeScript
- تصميم Responsive للموبايل والكمبيوتر.
- واجهة عربية وإنجليزية حسب المنتج.

## الطبقة الثانية: منطق التطبيق

كل الوظائف داخل تطبيق واحد:

- إدارة الحسابات.
- إدارة الدورات.
- إدارة الدروس.
- إدارة الأسئلة.
- إنشاء الامتحانات.
- تصحيح الامتحانات.
- متابعة تقدم الطالب.
- تشغيل الحاسبات والمحاكيات.
- إدارة الاشتراكات والصلاحيات.

لا نحتاج Django Backend منفصل ولا Express Server منفصل لمجرد أن بعض المستودعات القديمة تستخدمهم.

## الطبقة الثالثة: قاعدة البيانات

Prisma هو طبقة التعامل مع قاعدة البيانات.

البيانات الأساسية:

| الجدول | الوظيفة |
|---|---|
| User | المستخدم |
| Role | الصلاحيات |
| Product | المنتجات الثلاثة |
| ProductAccess | المنتجات التي يحق للمستخدم الوصول إليها |
| Course | المقررات |
| Module | الوحدات |
| Lesson | الدروس |
| ContentAsset | الفيديوهات والملفات |
| Question | الأسئلة |
| Exam | الامتحانات |
| ExamAttempt | محاولات الامتحان |
| Enrollment | التسجيل في المقرر |
| Progress | تقدم المستخدم |
| Tool | الحاسبات والمحاكيات |
| ToolRun | نتائج تشغيل الأدوات المحفوظة |
| Subscription | الاشتراكات |
| Payment | المدفوعات |
| AuditLog | سجل العمليات الإدارية |

**قاعدة مهمة:** كل Course وExam وTool لازم يكون مرتبطاً بالمنتج التابع له. ده يمنع اختلاط محتوى الثانوية بمحتوى CMRP أو الأدوات الهندسية.

اختيار نوع قاعدة البيانات النهائي يتم بعد مراجعة قواعد البيانات الحالية، حتى لا نضيع بيانات موجودة أو نعمل Migration غير ضروري.

---

# 7. شكل المنصة الذي سيظهر للمستخدم

## الصفحة الرئيسية

```text
┌──────────────────────────────────────────────────────────┐
│ M2Y Learning      الثانوية | الهندسة | الشهادات | دخول   │
├──────────────────────────────────────────────────────────┤
│                                                          │
│       منصة واحدة للتعلم والتدريب والتطبيق الهندسي        │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────┐   │
│  │ الثانوية     │  │ الأدوات      │  │ الشهادات       │   │
│  │ العامة       │  │ الهندسية     │  │ المهنية        │   │
│  │              │  │              │  │                │   │
│  │ رياضيات      │  │ حاسبات       │  │ CMRP           │   │
│  │ فيزياء       │  │ محاكيات      │  │ SINAMICS       │   │
│  │ امتحانات     │  │ تقارير       │  │ اختبارات       │   │
│  └──────────────┘  └──────────────┘  └────────────────┘   │
│                                                          │
├──────────────────────────────────────────────────────────┤
│ كورسات مميزة | أدوات مجانية | محتوى جديد                │
└──────────────────────────────────────────────────────────┘
```

## القسم الأول: الثانوية العامة

المسار:

```text
الثانوية العامة
    │
    └── علمي رياضة
          │
          ├── الرياضيات
          │     ├── الجبر
          │     ├── التفاضل والتكامل
          │     ├── الهندسة
          │     ├── الدروس
          │     ├── التدريبات
          │     └── الامتحانات
          │
          └── الفيزياء
                ├── الوحدات
                ├── الدروس
                ├── الفيديوهات
                ├── المحاكاة
                ├── المسائل
                └── الامتحانات
```

واجهة الطالب تحتوي على:

- استكمال آخر درس.
- قائمة الوحدات.
- فيديو الدرس.
- شرح وملاحظات.
- أسئلة تدريبية.
- امتحانات.
- نتيجة وتقييم مستوى الطالب.
- نسبة إتمام المنهج.

لا نضيف مواد أو شعب أخرى في البداية.

## القسم الثاني: الأدوات الهندسية

المسار:

```text
Engineering
    │
    ├── Electrical
    │     ├── Electrical Calculations
    │     ├── Circuit Simulator
    │     └── Electrical Projects
    │
    ├── Mechanical
    │     ├── Mechanical Calculators
    │     └── Engineering Calculations
    │
    ├── Hydraulic & Fluid
    │     ├── Hydraulic Simulator
    │     └── Fluid Simulator
    │
    └── Maintenance & Reliability
          ├── Maintenance Tools
          ├── Wire Rope
          ├── Reports
          └── Analysis
```

شكل صفحة الأداة:

1. اسم الأداة ووصفها.
2. مدخلات الحساب أو المحاكاة.
3. زر التشغيل.
4. النتائج.
5. شرح النتيجة والمعادلة.
6. أمثلة عملية.
7. حفظ النتيجة أو تصدير تقرير.

الأدوات العامة تكون مجانية أو محدودة، والوظائف الاحترافية مثل حفظ المشاريع والتقارير المتقدمة تكون مدفوعة عند إثبات قيمتها.

## القسم الثالث: الشهادات المهنية

المسار:

```text
Professional Certifications
    │
    ├── CMRP
    │     ├── Overview
    │     ├── Study Plan
    │     ├── Learning Modules
    │     ├── Question Bank
    │     ├── Practice Exams
    │     └── Performance Analysis
    │
    └── SINAMICS
          ├── Learning Modules
          ├── Technical Lessons
          └── Assessments
```

نبدأ بـCMRP كمنتج مدفوع تجريبي.

بعد إثبات وجود مشترين، نضيف SINAMICS، وبعدها نفكر في شهادات أخرى.

---

# 8. لوحة المستخدم

حساب واحد يستطيع استخدام المنتجات التي اشترك فيها.

```text
My Dashboard
    │
    ├── My Courses
    ├── Continue Learning
    ├── My Exams
    ├── My Results
    ├── My Engineering Tools
    ├── Saved Calculations
    ├── My Certificates
    └── My Subscription
```

المستخدم لا يرى محتوى منتج لم يشترك فيه، إلا المحتوى المجاني المسموح به.

# 9. لوحة الإدارة

لوحة واحدة فقط:

```text
Admin
    │
    ├── Overview
    ├── Users
    ├── Roles & Permissions
    ├── School Content
    ├── Engineering Tools
    ├── Certifications
    ├── Courses & Lessons
    ├── Questions & Exams
    ├── Media Assets
    ├── Subscriptions
    ├── Payments
    └── Analytics
```

صلاحيات الإدارة لازم تتطبق على الخادم وكل API، مش مجرد إخفاء روابط الإدارة من الواجهة.

الأدوار الأساسية:

- Super Admin
- Content Editor
- Instructor
- Student

مفيش لوحة إدارة منفصلة لكل قسم.

---

# 10. نظام الدخل

| المنتج | نموذج الدخل المقترح | سبب الدفع |
|---|---|---|
| الثانوية | اشتراك أو باقة فصل دراسي | محتوى منظم وامتحانات ومتابعة مستوى |
| الأدوات الهندسية | Freemium وأدوات احترافية مدفوعة | وظائف متقدمة وحفظ مشاريع وتقارير |
| CMRP | باقة مدفوعة أو اشتراك محدد المدة | محتوى متخصص وبنك أسئلة وامتحانات تجريبية |
| SINAMICS | كورس مدفوع | تدريب فني متخصص |

### ترتيب الإطلاق

1. CMRP: أول منتج مدفوع نختبر به استعداد العملاء للدفع.
2. Engineering Tools: إطلاق الأدوات المختارة مع نموذج مجاني ومدفوع.
3. School: إدخال محتوى الرياضيات والفيزياء بعد تجهيز المحرك المشترك.

نظام الدفع يبدأ بإمكانية تسجيل المدفوعات والتحقق منها إدارياً. لا نستخدم Payment Mock ونعتبره دفعاً حقيقياً. ربط بوابة دفع فعلية يتم عند تحديد الوسيلة المناسبة.

---

# 11. خطة نقل المشاريع على اللابتوب

## المرحلة 1: حماية المصادر

- حصر المجلدات الموجودة بالفعل على اللابتوب.
- التأكد من رابط GitHub لكل مجلد.
- تسجيل آخر Commit وحالة التعديلات المحلية.
- أخذ نسخة احتياطية من المشاريع التي تحتوي على تعديلات غير مرفوعة.
- عدم تعديل المستودعات الأصلية أثناء النقل.

## المرحلة 2: إنشاء المشروع الجديد

- إنشاء `M2Y-Education-Platform`.
- استخدام `eng_Educations` كبداية مرشحة.
- توحيد إعدادات TypeScript وNext.js وPrisma.
- بناء هيكل المجلدات.
- إنشاء نظام المنتجات والصلاحيات.

## المرحلة 3: استخراج المحرك المشترك

نستخرج الوظائف المشتركة:

- Authentication.
- Roles & Permissions.
- Course Management.
- Learning Engine.
- Examination Engine.
- Progress Tracking.
- Media Management.
- Subscription Management.

لا نعيد كتابة وظيفة موجودة وتعمل لمجرد اختلاف شكل المشروع الأصلي.

## المرحلة 4: نقل CMRP

- نقل واجهة التعلم المناسبة.
- مراجعة أسئلة EngiSuite وport-prime-cmrp.
- إزالة المحتوى المكرر.
- مراجعة صحة الأسئلة وحقوق استخدامها.
- تجهيز امتحانات تجريبية.
- تجهيز صفحة البيع.
- اختبار أول عملية اشتراك مدفوع.

## المرحلة 5: نقل الأدوات الهندسية

- اختيار أفضل حاسبات الكهرباء.
- اختيار أفضل حاسبات الميكانيكا.
- اختيار أفضل محرك محاكاة كهربائية.
- اختيار أفضل محرك هيدروليكي.
- استخراج أداة Wire Rope وأدوات الصيانة المفيدة.
- توحيد شكل المدخلات والنتائج والتقارير.

## المرحلة 6: نقل الثانوية العامة

- استخراج محتوى الرياضيات والفيزياء من education.
- مراجعة المحتوى الموجود في new-studing.
- استخدام Math كمصدر إضافي.
- استيراد الأسئلة والامتحانات.
- ربط الفيديوهات بالدروس.
- تشغيل نظام متابعة الطالب.

## المرحلة 7: التكامل والتشغيل

- ربط ContentStudio.
- مراجعة الصلاحيات.
- مراجعة الاشتراكات.
- مراجعة صفحات SEO.
- نشر تطبيق واحد.
- مراقبة الأداء والأخطاء.

---

# 12. قواعد صارمة أثناء التجميع

1. لا حذف لأي Repository أصلي.
2. لا أرشفة لأي Repository بدون قرار منفصل.
3. لا نقل شامل لمجلدات المشاريع القديمة.
4. لا نسخ لمحتوى مكرر.
5. لا إدخال `node_modules` أو `dist` أو ملفات Build في المشروع الجديد.
6. لا نقل ملفات `.env` أو كلمات مرور أو مفاتيح API.
7. لا نقل قواعد بيانات ضخمة قبل فحصها.
8. لا إدخال ملفات طرف ثالث بدون مراجعة مصدرها وترخيصها.
9. لا إنشاء Backend جديد لو الوظيفة موجودة بالفعل في Next.js.
10. لا إنشاء تطبيق مستقل لكل منتج.
11. لا إنشاء Branch لكل قسم؛ الأقسام مجلدات داخل نفس المشروع.
12. أي وظيفة يتم نقلها لازم يكون لها مصدر واضح في `repository-map.csv`.
13. أي محتوى يتم استيراده لازم نعرف مصدره ونسخته.
14. ContentStudio يظل مستقلاً.
15. لا يتم تعديل المشاريع الأصلية إلا لو فيه سبب واضح وموافقة منفصلة.

---

# 13. تنظيم Git

المستودع الجديد يكون له:

- `main`: النسخة المستقرة.
- Branches مؤقتة للمهام الكبيرة فقط، مثل `migration/cmrp` أو `migration/engineering`.
- كل منتج يعيش في مجلده، وليس في Branch دائم.
- كل عملية نقل لها Commit واضح.
- لا يتم دمج تغييرات غير مراجعة إلى main.

الملفات الأساسية للتوثيق:

```text
docs/
  00-architecture-rules.md
  architecture.md
  repository-map.csv
  migration-log.md
```

`repository-map.csv` يسجل لكل مستودع:

- الاسم والرابط.
- Commit المصدر.
- الملفات التي تم استخراجها.
- مكانها الجديد.
- الملفات التي تم تجاهلها.
- سبب قرار النقل.
- حالة مراجعة الحقوق.
- حالة الاختبار.

---

# 14. شروط اعتبار المشروع موحداً وجاهزاً

- مستخدم واحد يستطيع الدخول لكل الأقسام بحساب واحد.
- لا توجد أنظمة تسجيل دخول مكررة.
- لا توجد نسخ مكررة من بنك الأسئلة.
- الطالب يرى المنتجات المسموح له بها فقط.
- لوحة الإدارة واحدة.
- المحتوى قابل للإضافة من لوحة الإدارة.
- الامتحانات تحفظ النتائج والمحاولات.
- الحاسبات تنتج نتائج صحيحة وفق أمثلة مرجعية.
- المحاكيات تعمل من واجهة المنصة.
- التقارير قابلة للحفظ أو التصدير عند الحاجة.
- الفيديوهات تأتي من ContentStudio بدون تكرار محرك الإنتاج.
- الموقع يعمل من تطبيق واحد وقاعدة بيانات واحدة.
- المستودعات الأصلية تظل محفوظة.

---

# 15. ما الذي لن نفعله؟

- لن نعيد بناء SmartEdu من الصفر.
- لن نعيد بناء EngiSuite من الصفر.
- لن ننسخ كل المشاريع داخل مجلد Legacy ضخم ونعتبرها اتجمعت.
- لن ننقل محرك الفيديو القديم إلى المشروع الجديد.
- لن نخلط مشروع الاستثمار GLMinvestment مع المنصة التعليمية.
- لن نبدأ بإضافة شهادات كثيرة قبل إثبات بيع CMRP.
- لن ننشئ تطبيق Flutter جديد قبل استقرار نسخة الويب.
- لن نبدأ بتصميم واجهات ضخمة قبل تثبيت المحرك المشترك.

---

# 16. نقطة البداية الفعلية

أول شغل على اللابتوب يكون بالترتيب ده:

1. تجهيز مجلد `M2Y-Education-Workspace`.
2. وضع المصادر الموجودة بالفعل في `_sources` أو تسجيل مساراتها بدون نسخها.
3. أخذ نسخة احتياطية من أي تعديلات محلية غير محفوظة.
4. مراجعة `eng_Educations` باعتباره المرشح الأساسي.
5. مراجعة `education` و`EngiSuite-Analytics` كمصدرين رئيسيين للمحتوى.
6. إنشاء المستودع الجديد والهيكل الأساسي.
7. نقل محرك التعلم والامتحانات أولاً.
8. بدء CMRP كأول منتج قابل للبيع.

**النتيجة المطلوبة:** مشروع واحد اسمه `M2Y-Education-Platform`، يحتوي على School وEngineering وProfessional Certifications، ويستفيد من المشاريع القديمة بدلاً من إعادة بنائها.

**مبدأ التنفيذ:** نجمع الوظائف والمحتوى، مش المجلدات. نحافظ على كل شغل قديم، وننقل فقط ما له قيمة فعلية في المنتج النهائي.