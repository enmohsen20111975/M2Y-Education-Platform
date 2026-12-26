/**
 * Egyptian Curriculum Versioning Registry (Wave S2-BRAVE — docs/08 §4.4).
 *
 * Single canonical source of truth for WHICH Egyptian Ministry of Education
 * syllabus version M2Y's high-school portal currently teaches, when it was
 * last editorially verified, and the per-unit/per-lesson alignment status
 * ("active" | "updated" | "streamlined") that tracks the ministry's annual
 * adjustments. Every override references REAL unit/lesson slugs from the
 * canonical curriculum service — integrity is enforced by
 * tests/s2-brave-eeat-and-honesty.test.ts (zero fabricated slugs).
 *
 * This registry owns VERSIONING FACTS ONLY. Unit/lesson content itself stays
 * in content/school/** behind src/domains/school/core/curriculum-service.ts
 * (Constitution §8: one source of truth per concept — no duplication).
 */

export type SchoolSubjectKey = "math" | "physics";

export type CurriculumEntryStatus = "active" | "updated" | "streamlined";

export interface BilingualText {
  ar: string;
  en: string;
}

/** Overrides only ever carry a delta — the default for any entry is "active". */
export type CurriculumDeltaStatus = Exclude<CurriculumEntryStatus, "active">;

export interface CurriculumStatusMeta {
  label: BilingualText;
  /** Visual tone hint for badges/chips (no inline colors in modules). */
  tone: "neutral" | "info" | "warn";
}

export interface CurriculumStatusOverride {
  scope: "unit" | "lesson";
  subject: SchoolSubjectKey;
  unitSlug: string;
  /** Required when scope === "lesson"; must exist inside `unitSlug`. */
  lessonSlug?: string;
  status: CurriculumDeltaStatus;
  reason: BilingualText;
}

export interface CurriculumChangelogEntry {
  /** ISO date (YYYY-MM-DD) of the recorded registry event. */
  date: string;
  title: BilingualText;
  detail: BilingualText;
}

export interface EgyptianCurriculumRegistry {
  academicYear: "2025/2026";
  authority: BilingualText;
  /** ISO date (YYYY-MM-DD) of the last full editorial verification. */
  lastVerifiedAt: string;
  verifiedBy: BilingualText;
  /** How this registry is maintained year over year. */
  maintenanceNote: BilingualText;
  changelog: readonly CurriculumChangelogEntry[];
  statusOverrides: readonly CurriculumStatusOverride[];
}

/** Bilingual presentation metadata for each status value (i18n §5.6). */
export const CURRICULUM_STATUS_META: Record<
  CurriculumEntryStatus,
  CurriculumStatusMeta
> = {
  active: {
    label: {
      ar: "مقرر رسمي نشط هذا العام",
      en: "Active official syllabus entry",
    },
    tone: "neutral",
  },
  updated: {
    label: {
      ar: "معدَّل أو مُحدَّث وفق تعديلات 2025/2026",
      en: "Updated for the 2025/2026 adjustments",
    },
    tone: "info",
  },
  streamlined: {
    label: {
      ar: "مُبسَّط أو مُقلَّص النطاق هذا العام",
      en: "Streamlined (reduced scope) this year",
    },
    tone: "warn",
  },
};

/**
 * The active registry: Egyptian Thanaweya Amma syllabus, academic year
 * 2025/2026. Grounded facts only — the initial verification happened on
 * 2026-12-26 across all 20 units / 70 lessons of the math & physics portal,
 * and the two applied-mechanics branches (statics/dynamics) are recorded as
 * "updated" because they were incorporated as full official branches in the
 * current textbook structure (repo-verifiable: HARVEST-SCHOOL-MASTER).
 */
export const EGYPTIAN_CURRICULUM_REGISTRY: EgyptianCurriculumRegistry = {
  academicYear: "2025/2026",
  authority: {
    ar: "وزارة التربية والتعليم والتعليم الفني — جمهورية مصر العربية",
    en: "Egyptian Ministry of Education and Technical Education",
  },
  lastVerifiedAt: "2026-12-26",
  verifiedBy: {
    ar: "هيئة التحرير الهندسية والتعليمية — M2Y",
    en: "M2Y Engineering & Teaching Editorial Board",
  },
  maintenanceNote: {
    ar: "يُحدَّث هذا السجل مع كل تعديل سنوي معلن من الوزارة: تُراجع حالة كل وحدة ودرس قبل بداية العام الدراسي، ويُوثَّق أي تغيير (تحديث أو تبسيط) مع سببه الصريح — لا تخمين ولا حالة غامضة.",
    en: "This registry is updated with every announced annual ministry adjustment: each unit and lesson is re-reviewed before the school year starts, and any change (update or streamlining) is recorded with an explicit reason — no guessing, no silent statuses.",
  },
  changelog: [
    {
      date: "2026-12-26",
      title: {
        ar: "التحقق التحريري الأولي لنسخة 2025/2026",
        en: "Initial editorial verification of the 2025/2026 snapshot",
      },
      detail: {
        ar: "مراجعة كاملة لوحدات الرياضيات والفيزياء العشرين (70 درساً) مقابل هيكل الكتاب المدرسي الرسمي، مع توثيق فرعي الاستاتيكا والديناميكا التطبيقية كفرعين رسميين كاملين ضمن المنهج الحالي.",
        en: "Full review of the 20 math & physics units (70 lessons) against the official textbook structure, recording applied statics and dynamics as full official branches of the current syllabus.",
      },
    },
  ],
  statusOverrides: [
    {
      scope: "unit",
      subject: "math",
      unitSlug: "statics-applied",
      status: "updated",
      reason: {
        ar: "أُدمج فرع الاستاتيكا التطبيقية كفرعاً رسمياً كاملاً وفق هيكل منهج 2025/2026 وتعمّق شرحه بملاحظات ميدانية وتدرّج مسائل موسع.",
        en: "Applied statics was incorporated as a full official branch per the 2025/2026 syllabus structure and deepened with field notes and an expanded graded problem set.",
      },
    },
    {
      scope: "unit",
      subject: "math",
      unitSlug: "dynamics-applied",
      status: "updated",
      reason: {
        ar: "أُدمج فرع الديناميكا التطبيقية كفرعاً رسمياً كاملاً وفق هيكل منهج 2025/2026 مع إعادة بناء تدرّج المسائل مستويات (فهم/تطبيق/مستويات عليا).",
        en: "Applied dynamics was incorporated as a full official branch per the 2025/2026 syllabus structure, with the problem ladder rebuilt across levels (understanding / application / advanced).",
      },
    },
  ],
};

/** Registry override that applies to a unit (subject + unit slug). */
function findUnitOverride(
  subject: SchoolSubjectKey,
  unitSlug: string,
): CurriculumStatusOverride | null {
  for (const override of EGYPTIAN_CURRICULUM_REGISTRY.statusOverrides) {
    if (override.scope === "unit" && override.subject === subject && override.unitSlug === unitSlug) {
      return override;
    }
  }
  return null;
}

/**
 * Resolves the versioning status of one unit. Default is "active"; a unit
 * override wins. Unknown slugs stay "active" — the guard test separately
 * proves every override references a real unit, so silence here is safe.
 */
export function curriculumUnitStatus(
  subject: SchoolSubjectKey,
  unitSlug: string,
): CurriculumEntryStatus {
  return findUnitOverride(subject, unitSlug)?.status ?? "active";
}

/**
 * Resolves the versioning status of one lesson: a lesson-level override wins,
 * then the unit status propagates down, then the default "active" applies.
 */
export function curriculumLessonStatus(
  subject: SchoolSubjectKey,
  unitSlug: string,
  lessonSlug: string,
): CurriculumEntryStatus {
  for (const override of EGYPTIAN_CURRICULUM_REGISTRY.statusOverrides) {
    if (
      override.scope === "lesson" &&
      override.subject === subject &&
      override.unitSlug === unitSlug &&
      override.lessonSlug === lessonSlug
    ) {
      return override.status;
    }
  }
  return curriculumUnitStatus(subject, unitSlug);
}

/** Non-active override counts for honest display (badges / /about page). */
export function curriculumStatusCounts(): {
  updated: number;
  streamlined: number;
  totalOverrides: number;
} {
  let updated = 0;
  let streamlined = 0;
  for (const override of EGYPTIAN_CURRICULUM_REGISTRY.statusOverrides) {
    if (override.status === "updated") updated += 1;
    if (override.status === "streamlined") streamlined += 1;
  }
  return { updated, streamlined, totalOverrides: EGYPTIAN_CURRICULUM_REGISTRY.statusOverrides.length };
}

/** Bilingual label for a status value (single canonical mapping). */
export function curriculumStatusLabel(
  status: CurriculumEntryStatus,
  locale: "ar" | "en",
): string {
  return CURRICULUM_STATUS_META[status].label[locale];
}
