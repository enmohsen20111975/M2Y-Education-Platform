# الخطة العامة المفصلة - M2Y Education Platform

## 1. الهدف النهائي

منصة واحدة باسم `M2Y-Education-Platform` تجمع:

1. الثانوية العامة - رياضيات وفيزياء للعلمي رياضة.
2. الأدوات الهندسية والحاسبات والمحاكيات.
3. الشهادات المهنية، بدءاً بـCMRP ثم توسعات معتمدة.

المستخدم يدخله بحساب واحد. الإدارة والاشتراكات والصلاحيات وقواعد التعلم والامتحانات والتقدم مشتركة.

التركيبة المعمارية النهائية:

- Next.js وReact وTypeScript كواجهة وتطبيق full-stack واحد.
- Backend داخلي في Next.js ما لم يثبت حاجة مبررة.
- قاعدة بيانات واحدة وفق قرار Prisma وDAL موحد.
- shared component/design system واحد.
- shared core للauth والpermissions والcourses والlessons والexams والتقدم والاشتراكات والـmedia والـreporting.
- source projects خارجية تحت `_sources/` كمصادر فقط، لا كـruntime داخل المشروع.
- Python فقط عند وجود logic/scripts أو خدمات مساندة فعلية، وبيئة `.venv` واحدة.
- `node_modules` واحد في جذر المشروع.

## 2. ما الذي لا نفعله

- لا ثلاثة تطبيقات Next.js منفصلة.
- لا monorepo بعدد تطبيقات أو dependency roots مستقلة.
- لا نسخة كاملة لمشروع قديم داخل المنصة.
- لا duplicate login أو exam engine أو calculators أو components.
- لا node modules أو `.venv` داخل modules.
- لا `.env` أو أسرار أو قواعد بيانات ضخمة داخل Git.
- لا Flutter جديد قبل استقرار الويب.
- لا payment mock يُعرض كدفع إنتاج.
- لا نسخ محرك فيديو أو دمج ContentStudio؛ يبقى integration مستقل.

## 3. مراحل التنفيذ

### Phase 0 - الاعتماد والحصر

المخرجات:

- اعتماد الدستور والـmaster plan.
- inventory للمصادر ومساراتها وحالتها وcommits.
- backup للتعديلات المحلية.
- inventory لاعتماديات Node/Python ومشتبهات التكرار.
- قرار source of truth للـbase candidate `eng_Educations`.

بوابة الخروج:

- لا source يُعد ملتزماً قبل inventory وrights review.
- لا تطبيق قديم يُعد جاهزاً للدمج لمجرد وجوده ويعمل منفرداً.

### Phase 1 - Scaffold المشروع الموحد

إنشاء من الجذر فقط:

- Next.js app واحد.
- TypeScript وi18n وshared theme.
- shared components minimal.
- root `package.json` وlockfile واحد.
- scripts قياسية: dev/build/lint/typecheck/test.
- `.env.example` وREADME تشغيل.
- docs وtests basics.

لا تُنشأ جميع صفحات وmodules قبل تثبيت النواة.

بوابة الخروج:

- مشروع يعمل محلياً من الجذر.
- build ناجح، وللمشروع وجود clean git baseline.
- dependency root وحيد.

### Phase 2 - Core المشترك وDB

المكونات:

- User/Account/Role/Permission.
- Product/Domain registry.
- Auth وحماية routes.
- Course/Module/Lesson/Media.
- Question/Exam/Attempt/Progress.
- Enrollment/Subscription/Payment record.
- Admin audit/logging.
- shared API/DAL contracts.

قاعدة البيانات النهائية يُقررها المالك بعد فحص بيانات المصادر؛ Prisma هو المرشح الافتراضي المطلوب اختباره.

بوابة الخروج:

- schema موثق ومهاجرات قابلة للإعادة.
- unauthenticated/forbidden/authorized مسارات مختبرة.
- user واحد يصل إلى modules المصرح بها.

### Phase 3 - Design System وShared UI

المكونات الأساسية:

- AppShell/layout/navigation.
- DataTable/forms/dialog/toast.
- cards/tabs/tabs or accordion حسب الحاجة.
- loading/error/empty states.
- Arabic/English direction/locale.
- shared table/chart/report primitives إن لزم.
- theme/tokens/accessibility.

أي variation خاص بموديل ينفذ عبر props/variants/composition، وليس نسخة component.

بوابة الخروج:

- pages مدعومة بمكونات مشتركة فعلاً.
- لا duplicate UI implementation لنفس pattern.
- Storybook أو صفحة catalog إن اقتضت الحوكمة؛ ليست mandatory لإنشاء المشروع الأساسي.

### Phase 4 - أول vertical slice قابل للبيع

الاختيار الافتراضي للطرح الأول: CMRP كما في الخطة الأصلية.

يتضمن:

- CMRP public/course overview.
- learning modules.
- question bank vetted.
- practice exams.
- exam attempt/results.
- subscription-gated access.
- basic payment verification workflow، لا mock production.
- admin content management minimal.

بوابة الخروج:

- مستخدم يشتري أو يخضع للوصول، يسجل الدخول، يكمل درساً، يجتاز امتحاناً تجريبياً، ويرى النتيجة والتقدم.
- لا duplicate CMRP engine أو login.

### Phase 5 - Engineering Tools

بعد تثبيت shared learning/core:

- engineering domain catalog.
- calculator run contract موحد: inputs/results/equations/examples/units.
- نتائج قابلة للحفظ والتصدير عند تفعيلها.
- electrical/mechanical/hydraulic/fluid modules انتقائية.
- simulator selection أو integration بعد مقارنة الكود.
- Wire Rope/tools maintenance إن كانت الحقوق والجودة والاختبارات مناسبة.

قاعدة موحدة للحاسبة:

- schema للمدخلات والوحدات والمعادلات والنتائج.
- shared runner/report UI.
- expected-reference tests.
- no domain-specific duplicated calculation engine.

بوابة الخروج:

- tool واحد على الأقل لكل تخصص مطلق يطابق أمثلة مرجعية.
- shared runner وsave/export contract يعملان.

### Phase 6 - School

بعد تثبيت shared learning:

- school domain routes.
- الرياضيات والفيزياء.
- question banks.
- practice/exams.
- progress and continue-learning.
- media/content assets بدون تكرار.

محتوى إضافي لا يدخل في المرحلة الأولى.

بوابة الخروج:

- learning journey كامل لمقررين.
- فيديو ودرس وأسئلة وامتحان وتقدم متصلة بالقواعد المشتركة.

### Phase 7 - الإدارة والتقارير والتكاملات

- لوحة admin واحدة.
- users/roles/content/questions/exams/tools/subscriptions/payments/content/media/analytics.
- audit log.
- report/export primitives.
- ContentStudio integration عبر API contract فقط.
- SEO ومحتوى تسويقي بعد تثبيت modules.

### Phase 8 - Hardening والنشر

- security review للروافع والصلاحيات.
- e2e smoke tests.
- backup/migration/rollback.
- monitoring/logging/error tracking.
- deployment configuration واحد.
- performance and accessibility.
- licensing and asset rights review.

## 4. المستودعات والمصادر

تُفحص المصادر تحت `_sources/` ولا تدخل كـruntime.

مرشحات الأولوية:

- Learning: `eng_Educations`.
- School: `education`.
- CMRP: `EngiSuite-Analytics`, `port-prime-cmrp`.
- Calculators: electrical/mechanical وHydraulic/Fluid وفق comparison.
- Content/media: integration فقط وفق الحاجة.

كل extraction له repository-map entry واضح، ولا migration feature دون commit/source/rights/test status.

## 5. Waves للمبرمجين السحابيين

كل wave يجب أن يكون لها نطاق وملفات وAcceptance Criteria وأدلة.

W1: scaffold/baseline.

- ملفات الجذر والتكوين فقط.
- لا modules أو features متعددة.

W2: shared core وDB.

- Prisma/schema/DAL/auth/permissions واحدة فقط.

W3: design system.

- shared primitives/layout.

W4: CMRP vertical slice.

- routes/domain/service/admin minimal.

W5: engineering vertical slice.

- calculator contract/tool runner.

W6: school vertical slice.

- courses/questions/exams/progress.

W7: ContentStudio/adapters/reporting.

W8: hardening/deployment.

لا تُوزع wave واحدة على مبرمجين يتداخلون على الملفات نفسها.

## 6. قالب مهمة wave

```text
Wave:
Objective:
In scope:
Out of scope:
Allowed files:
Forbidden files:
Shared dependencies to use:
Source mapping:
Acceptance criteria:
Tests required:
Evidence required:
Stop conditions:
```

## 7. Acceptance Gates النهائية

المشروع لا يعلن جاهزاً للتشغيل حتى:

- يعمل تطبيق واحد من الجذر.
- يوجد root `node_modules` واحد فقط.
- يوجد `.venv` واحد على الأكثر عند الحاجة.
- لا nested dependency/Python environments.
- shared components قيد الاستخدام.
- لا login أو exam أو calculator engines مكررة.
- auth/permissions تطبق على الخادم.
- CMRP أو أول vertical slice يعمل من البداية للنهاية.
- Engineering tools تستخدم shared contract.
- School يتصل بـshared learning core.
- build/lint/typecheck/tests ناجحة.
- migrations قابلة للتراجع أو التحقق.
- لا أسرار أو env حقيقية أو build artifacts في Git.
- الحقوق ومصادر المحتوى موثقة.

## 8. تسلسل القرار القادم

القرار التالي الموصى به ليس دمج كل المصادر ولا إنشاء كل modules.

بدلاً منه:

1. اعتماد الدستور والخطة.
2. إنشاء/اعتماد baseline Next.js واحد.
3. تشغيل واختبار المرشح `eng_Educations` منفصلاً كمصدر وليس كهدف.
4. تحديد shared core/schema.
5. تنفيذ CMRP vertical slice واحد.
6. ثم Engineering ثم School.
