/**
 * Landing-page copy (Wave W8-B — Arabic-first, bilingual touches).
 * src/lib/i18n is read-only shared infrastructure; commercial landing copy is
 * module-owned content per the sub-project ownership rules (Constitution §7),
 * following the same *Ar/*En field convention used by the product registry.
 */

export interface HomeCta {
  label: string;
  href: string;
  description: string;
}

export interface LeadMagnetItem {
  href: string;
  title: string;
  description: string;
  icon: "chart" | "pdf" | "diagram";
}

export interface HowItWorksStep {
  icon: "compass" | "shield" | "zap";
  title: string;
  description: string;
}

export const HOME_COPY = {
  badge: "منصة M2Y Education — علم موثق وتدريب حقيقي",
  heroTitle: "من الثانوية إلى الاحتراف الهندسي والشهادات العالمية… في منصة واحدة",
  heroSubtitle:
    "شهادة CMRP الدولية للصيانة والموثوقية، حاسبات هندسية مرجعية الدقة، ومنهج الثانوية العامة العلمي — بواجهة عربية أصيلة وثنائية اللغة عربي/إنجليزي، مع حالات نقص بيانات صريحة وصفر بيانات وهمية.",
  ctaPrimary: {
    label: "ابدأ رحلة شهادة CMRP",
    href: "/certifications/cmrp",
    description: "المنتج الأول: مسار احترافي كامل بخطط دراسة وبنك أسئلة مصفى وامتحانات تجريبية.",
  } as HomeCta,
  ctaSecondary: {
    label: "جرّب الأدوات الهندسية المجانية",
    href: "/free-tools",
    description: "دخول فوري بلا تسجيل للحاسبات وأدوات التحليل — تجربة قبل الاشتراك.",
  } as HomeCta,
  productsIntro: {
    title: "ثلاثة منتجات… نقطة انطلاق واحدة",
    subtitle: "اختر مسارك: شهادة مهنية، أدوات هندسية، أو منهج الثانوية — كلها على أساس علمي مشترك.",
  },
  leadMagnet: {
    title: "ابدأ مجاناً — أدوات القيادة (Lead Magnets)",
    subtitle: "ثلاث أدوات مجانية بالكامل لتحصل على قيمة فورية قبل أي اشتراك.",
    items: [
      {
        href: "/free-tools/data-analyzer",
        title: "محلل البيانات",
        description: "ارفع ملف CSV واحصل على تحليل إحصائي ورسوم فورية بأساس علمي موثق.",
        icon: "chart",
      },
      {
        href: "/free-tools/pdf",
        title: "أدوات PDF",
        description: "دمج وتقسيم وتحويل ملفات PDF داخل المتصفح — سريع ومباشر.",
        icon: "pdf",
      },
      {
        href: "/free-tools/diagram-studio",
        title: "استوديو المخططات",
        description: "أنشئ مخططات تدفق ومخططات هندسية تفاعلية بجودة احترافية.",
        icon: "diagram",
      },
    ] as LeadMagnetItem[],
  },
  howItWorks: {
    title: "كيف تعمل المنصة؟ شفافية كاملة قبل الاشتراك",
    subtitle: "لا بوابات دفع مفاجئة ولا رسوم خفية — تدفق تفعيل موثق ومعلن منذ اللحظة الأولى.",
    steps: [
      {
        icon: "compass",
        title: "١. اختر مسارك التعليمي",
        description:
          "الثانوية العلمية (رياضيات وفيزياء)، الحاسبات الهندسية بأربع تخصصات، أو مسار شهادة CMRP الاحترافي.",
      },
      {
        icon: "shield",
        title: "٢. فعّل وصولك بشفافية",
        description:
          "الاشتراكات المدفوعة تُفعّل عبر تدفق دفع يدوي موثق: سجّل حساباً، أكمل التحويل المعلن، ثم يراجع فريقنا ويُفعّل الوصول server-side بعد التحقق الإداري.",
      },
      {
        icon: "zap",
        title: "٣. ابدأ فوراً بلغتك",
        description:
          "الأدوات الهندسية متاحة فوراً بلا انتظار، والمحتوى مبني على أساس ثنائي اللغة عربي/إنجليزي مع واجهة عربية أولاً.",
      },
    ] as HowItWorksStep[],
  },
  closing: {
    title: "جاهز للانطلاق؟ ابدأ من الأداة المجانية أو اهدف للشهادة",
    subtitle: "آلاف الطلاب والمهندسين يحتاجون مرجعاً واحداً موثقاً — اجعل هذه المنصة مرجعك.",
    primaryCta: "اشترك في مسار CMRP",
    secondaryCta: "استكشف كل المنتجات",
    secondaryHref: "/certifications",
    schoolHint: "طالب ثانوية؟ ابدأ مباشرة من منهج الرياضيات والفيزياء.",
    schoolHref: "/school",
  },
} as const;
