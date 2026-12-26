import type { HomeCopy } from "./copy";

/** English landing copy (Wave UX-2) — full key parity with the Arabic body. */
export const HOME_COPY_EN: HomeCopy = {
  badge: "Two clear portals: Engineers & Global Certifications, and High-School Science",
  heroTitle:
    "Your path to mastery starts here: global certifications, engineering calculators & simulators, and a complete science curriculum",
  heroSubtitle:
    "M2Y cleanly separates the professional engineering track from high-school science — verified science, tools that actually run, honest data-gap states, and zero fake data.",
  ctaPrimary: {
    label: "Start the Engineers & Global Certifications track (7 certifications)",
    href: "/certifications",
    description:
      "Seven global certifications: CMRP, CAMA, CRE, PMP, Six Sigma, MLT, CRL — deep lessons, vetted question banks, and practice exams.",
  },
  ctaSecondary: {
    label: "High School portal & interactive labs",
    href: "/school",
    description: "Math & physics taught like a pro tutor, with an interactive function & motion lab.",
  },
  ctaTertiary: {
    label: "Try the free tools now",
    href: "/free-tools",
    description: "Data analyzer, PDF studio, diagram studio, and BI report builder — no sign-up, no server uploads.",
  },
  portalsIntro: {
    title: "Two separated portals… one integrated experience",
    subtitle:
      "Pick your portal: the Engineers & Professionals sector in royal blue, or the Science sector in warm amber — each with its own design.",
  },
  engineersPortal: {
    eyebrow: "Engineers & Professionals sector",
    title: "7 global certifications, 20 reference calculators, 298 equations, and live industrial simulators",
    subtitle:
      "A complete professional track: global certification prep, reference calculators and equations with measured examples, chained design pipelines & IEC/NEC tables, the scientific & chemistry workbench, interactive simulators, and a 22-course foundation academy.",
    highlights: [
      "Seven global certifications: CMRP, CAMA, CRE, PMP, Six Sigma, MLT, CRL",
      "20 reference engineering calculators and 298 interactive equations with documented steps",
      "4 industrial simulators: electrical, hydraulic, PLC, and digital logic gates",
      "Engineering Foundation Academy: 22 complete university-grade courses",
    ],
    chips: ["7 certifications", "20 calculators", "298 equations", "4 simulators", "22 courses"],
    ctaLabel: "Enter the Engineers & Certifications portal",
    ctaHref: "/certifications",
    quickLinks: [
      { label: "Engineering calculators", href: "/engineering", description: "" },
      { label: "Equations encyclopedia (298)", href: "/engineering/equations", description: "" },
      { label: "Foundation Academy (22 courses)", href: "/engineering/academy", description: "" },
      { label: "Live industrial simulators", href: "/engineering/simulators", description: "" },
    ],
  },
  schoolPortal: {
    eyebrow: "High-school science sector",
    title: "Math & physics like a pro tutor + a video academy and interactive labs",
    subtitle:
      "A structured senior-grade curriculum: deep unhurried explanations, step-by-step worked examples, instant graded practice, a 400+ video academy, and interactive labs to experiment with concepts.",
    highlights: [
      "Math curriculum: algebra, equations, calculus, and geometry",
      "Physics curriculum: all 8 official chapters from electricity to modern physics",
      "Video academy: 400+ videos with grade 10/11 curriculum maps",
      "Interactive labs: functions, motion, simulations, and matrix solving",
    ],
    chips: ["Math", "Physics", "400+ videos", "Interactive labs"],
    ctaLabel: "Enter the High School portal",
    ctaHref: "/school",
    quickLinks: [
      { label: "Interactive function & motion lab", href: "/school/labs", description: "" },
      { label: "Video academy (400+ videos)", href: "/school/videos", description: "" },
    ],
  },
  leadMagnet: {
    title: "Try before you subscribe — four fully free tools",
    subtitle: "Every tool runs 100% in your browser: no account, no uploads, no waiting.",
    note: "The free tools are your practical first step toward the paid professional suites — try them, then pick your portal.",
    items: [
      {
        href: "/free-tools/data-analyzer",
        title: "Data Analyzer",
        description: "Upload a CSV and get instant statistical analysis and charts on a documented scientific basis.",
        icon: "chart",
      },
      {
        href: "/free-tools/pdf",
        title: "PDF Studio",
        description: "Merge, split, and convert PDF files inside the browser — fast and direct.",
        icon: "pdf",
      },
      {
        href: "/free-tools/diagram-studio",
        title: "Diagram Studio",
        description: "Build professional interactive flowcharts and engineering diagrams.",
        icon: "diagram",
      },
      {
        href: "/free-tools/report-builder",
        title: "BI Report Builder",
        description: "KPI reports and charts from CSV data with ready templates and instant export.",
        icon: "report",
      },
    ],
  },
  howItWorks: {
    title: "From free trial to professional subscription — with full transparency",
    subtitle:
      "No surprise paywalls, no hidden fees, no fabricated success metrics — a documented activation flow from minute one.",
    steps: [
      {
        icon: "compass",
        title: "1. Pick your portal and try for free",
        description:
          "The engineers & certifications portal, or the science portal — and start instantly with the four free tools, no sign-up.",
      },
      {
        icon: "shield",
        title: "2. Activate access transparently",
        description:
          "Paid subscriptions activate through a documented manual flow: register, complete the disclosed transfer, and our team unlocks access server-side after admin verification.",
      },
      {
        icon: "zap",
        title: "3. Keep progressing without stopping",
        description:
          "Lessons, question banks, practice exams and performance analysis, plus calculators, simulators and labs — all under one bilingual AR/EN account.",
      },
    ],
  },
  stats: {
    certificationsLabel: "global certifications on the engineers track",
    calculatorsLabel: "reference engineering calculators",
    equationsLabel: "interactive engineering equations",
    academyCoursesLabel: "engineering academy courses",
    simulatorsLabel: "live industrial simulators",
    schoolVideosLabel: "high-school video lessons",
    freeToolsLabel: "100% free tools",
  },
  closing: {
    title: "Ready to launch? Pick your portal and start today",
    subtitle:
      "An engineer targeting a global certification or a student targeting top grades — both find a verified path and tools that truly run on this platform.",
    primaryCta: "Subscribe to the certifications track",
    secondaryCta: "Explore the engineering tools",
    secondaryHref: "/engineering",
    schoolHint: "High-school student? Go straight to the school portal and the interactive labs.",
    schoolHref: "/school",
  },
};
