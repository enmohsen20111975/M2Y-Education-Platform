import type { AboutCopy } from "./copy";

/**
 * English /about copy — must keep full key parity with the Arabic source
 * (guard-tested). Human, field-grounded authority copy: engineering
 * background, honesty policy, referenced standards, Thanaweya Amma
 * methodology, editorial process. No canned AI-marketing phrases anywhere.
 */
export const ABOUT_COPY_EN: AboutCopy = {
  hero: {
    badge: "Field experience first",
    title: "Who we are — the M2Y methodology and the human expertise behind every lesson and calculation",
    subtitle:
      "The experience and trust page: who writes the content, which engineering standards the calculations follow, and how every lesson is reviewed before it reaches you — stated openly, with zero unverifiable promises.",
  },
  identity: {
    title: "Real engineering background from the field, not repackaged articles",
    paragraphs: [
      "M2Y was built on genuine field experience in maintenance and operations: years spent inside real industrial plants, watching equipment fail, seeing where technicians get stuck, and learning how strong engineers diagnose breakdowns. That experience shapes our explanations — from \"the common mistake we keep seeing on plant floors when setting…\" to \"why a theoretically correct calculation fails in practice\".",
      "The teaching dimension has been in the platform from day one: a professional-tutor approach to the Egyptian Thanaweya Amma syllabus — deep, unhurried explanations, analogies from daily life, step-by-step worked examples, documented exam traps, and a problem ladder that climbs from understanding to application to advanced levels. Everything you read here was written by humans who own the experience, then passed through documented review layers before publication.",
    ],
  },
  honesty: {
    title: "The 100% technical-honesty policy — deterministic calculations, zero unbacked promises",
    intro:
      "Every tool on this platform runs on deterministic, written, and tested engines: the same inputs always produce the same output, with a measured reference example next to every calculator. We do not sell illusions, we do not advertise a capability we do not hold live keys for, and we do not hide behind generic slogans. This section is a written, auditable commitment — automated tests inside the project repository actively guard it.",
    commitments: [
      {
        title: "Zero unbacked AI promises",
        description:
          "We never add a button, feature, or marketing phrase that promises automated generation capabilities unless a real subscription with live keys exists behind it. Everything our interfaces say describes what actually happens: real physics and engineering engines that run instantly in your browser.",
      },
      {
        title: "Zero fabricated numbers or invented testimonials",
        description:
          "Every number shown on the platform (calculators, equations, courses, videos) is computed from real registries inside the project, and continuous tests prevent any figure from going stale. No invented ratings, no fake user statistics.",
      },
      {
        title: "Zero black-box results",
        description:
          "We never output a number without a path to it: every calculator shows its steps, every equation documents its source, and every simulator runs on openly written physics. If we cannot explain how a result was reached, we do not display it.",
      },
      {
        title: "Data gaps are surfaced honestly",
        description:
          "When data or content is missing, the interface shows an explicit gap state instead of filling the hole with duplicated or fake filler. This is an architectural rule in the project constitution, not a good intention.",
      },
    ],
  },
  standards: {
    title: "International standards referenced by our tools and certification content",
    subtitle:
      "The seven professional certifications and the twenty engineering calculators are built on globally recognized reference standards, and every equation or table cites its origin in place.",
    items: [
      {
        code: "SMRP",
        name: "Society for Maintenance & Reliability Professionals",
        description:
          "The five SMRP pillars of the CMRP exam are the reference structure for the certification content, its question bank, and its progress maps.",
      },
      {
        code: "ISO 55000",
        name: "Asset management — International Organization for Standardization",
        description:
          "Asset life-cycle concepts, asset value, and governance rules feed the maintenance & reliability lessons and replacement-decision analysis.",
      },
      {
        code: "IEC",
        name: "International Electrotechnical Commission (IEC 60364 and related)",
        description:
          "Cable sizing tables, motor protection, and conductor selection rules in our electrical calculators are grounded in official IEC tables.",
      },
      {
        code: "NEC",
        name: "US National Electrical Code (NFPA 70)",
        description:
          "Wiring classification, load capacities, and protection rules are presented alongside IEC tables in the electrical design pipelines.",
      },
      {
        code: "ASME",
        name: "American Society of Mechanical Engineers",
        description:
          "Pumping, piping, and pressure standards enter the hydraulics calculators, friction-loss analysis, pump selection, and piping studies.",
      },
      {
        code: "API",
        name: "American Petroleum Institute",
        description:
          "API standards for rotating equipment in oil & gas are used across reliability lessons and industrial maintenance case examples.",
      },
    ],
  },
  school: {
    title: "The Egyptian Thanaweya Amma methodology — taught like a professional tutor",
    paragraphs: [
      "The high-school portal is taught the way a real Egyptian classroom works — without the crowding or the clock: a professional-tutor explanation that starts from a simple daily idea and climbs to the hardest exam question, backed by accurate engineering-style diagrams, formulas rendered in the natural mathematical notation of school textbooks, and summary cards and mind maps sized for the night-before-the-exam review.",
      "Every unit is stamped with the Egyptian curriculum version it teaches, and the status of every unit and lesson (active / updated / streamlined) is recorded in the platform's curriculum versioning registry — so Egypt's well-known annual syllabus changes arrive here as documented updates with dates and reasons, never as silent surprises.",
    ],
    highlights: [
      "Two solution paths: every problem is solved in full essay form and in the shortened MCQ form for the new exam system",
      "Graded problem ladder: understanding, then application, then advanced levels — matching the Egyptian exam structure (MCQ + essay)",
      "Interactive labs: function plotting, motion, physics simulations, and a matrix solver that turn ideas into intuition",
      "Direct links into the organized video academy (the best 400+ videos) instead of scattered random searching",
    ],
  },
  editorial: {
    title: "The editorial review process — from draft to documented publication",
    subtitle:
      "No lesson or tool ships on a single pass. Every piece of content crosses five documented stations, the last of which is a recurring post-publication review.",
    steps: [
      {
        title: "1. Human field drafting",
        description:
          "Content is first written from real engineering/teaching experience: site-work observations, common technician mistakes, and recurring exam traps — never a rewrite of shallow articles.",
      },
      {
        title: "2. Numeric engineering verification",
        description:
          "Every equation and calculation is tested against measured reference examples: either the result matches the authoritative reference or the content is rejected. Calculators are built on one tested shared engine, not copied code.",
      },
      {
        title: "3. Pedagogical review",
        description:
          "The explanation language and learning ladder are reviewed: does the idea start from the concrete? Are the exam traps documented? Are the summary and mind map enough for a fast revision?",
      },
      {
        title: "4. Version & curriculum stamping",
        description:
          "The reference curriculum version, the review date, and the editorial board identity are recorded on the content itself — the trust badge you see on pages reads directly from this registry.",
      },
      {
        title: "5. Publication & recurring review",
        description:
          "After publication, content is re-checked on a schedule and with every announced change to curricula or standards; adjustments are documented in the change log, never silently.",
      },
    ],
  },
  versioning: {
    title: "Egyptian curriculum versioning registry",
    subtitle:
      "The reference syllabus version currently taught on the platform, the date of the last full editorial verification, and this year's documented unit statuses — read live from the registry.",
    changelogTitle: "Change log",
    overridesTitle: "Documented unit statuses this year",
    maintenanceNote:
      "This registry is re-checked before every school year and with every announced ministry adjustment, and every status is recorded with its explicit reason — annual-change flexibility here is an architectural decision, not a temporary manual chore.",
  },
  cta: {
    title: "Test the methodology yourself — on live tools, not on words",
    subtitle:
      "Open any calculator, simulator, or lesson: you will find the same standards described here applied in front of you, and the trust badge carrying who wrote and reviewed the content and when it was last verified.",
    links: [
      { label: "The 7 international certifications", href: "/certifications" },
      { label: "Engineering tools (20 calculators)", href: "/engineering" },
      { label: "High-school portal", href: "/school" },
      { label: "Free tools", href: "/free-tools" },
    ],
  },
};
