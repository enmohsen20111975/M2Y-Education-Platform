# M2Y Education Platform

Repository للمنصة الموحدة M2Y Education Platform.

في المرحلة الحالية هذا repository للتوثيق والحصر المعماري؛ لم يتم دمج كود المشاريع المصدرية بعد.

## Canonical documentation

- [الدستور](docs/01-الدستور.md)
- [الخطة العامة](docs/02-MASTER-PLAN.md)
- [دليل الوكلاء والمبرمجين السحابيين](docs/Agent.md)
- [الخطة الأصلية التفصيلية](docs/M2Y%20Education%20Platform.md)
- [قواعد الهندسة المختصرة](docs/00-architecture-rules.md)

## Architecture constraints

- مشروع Next.js واحد modular monolith.
- لا تطبيقات منفصلة داخل المشروع.
- `node_modules` واحد في الجذر.
- `.venv` واحد في الجذر عند الحاجة، ولا Python environments داخل modules.
- shared components وshared core implementations.
- `_sources/` خارج repository ولا يُنسخ كود المصدر wholesale.
- الأسرار والبيئات المبنية وnode_modules/build output لا تُرفع إلى Git.

راجع [الدستور](docs/01-الدستور.md) قبل أي feature أو migration أو refactor.
