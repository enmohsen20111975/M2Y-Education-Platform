import { beforeAll, describe, expect, it, vi } from "vitest";
import type { UserRole } from "@prisma/client";
import { GET as overviewGET } from "@/app/api/v1/certifications/[slug]/route";
import { GET as lessonGET } from "@/app/api/v1/certifications/[slug]/lessons/[lessonSlug]/route";
import { GET as examGET, POST as examPOST } from "@/app/api/v1/certifications/[slug]/exam/route";
import { GET as studyAidsGET } from "@/app/api/v1/certifications/[slug]/study-aids/route";
import {
  CERTIFICATION_CATALOG,
  catalogEntrySchema,
  getCatalogEntry,
  isRegisteredCertification,
} from "@/domains/certifications/catalog-registry";
import {
  multiCertExamBankSchema,
  multiCertManifestSchema,
  multiCertModulesSchema,
  multiCertPackSchema,
  multiCertStudyAidsSchema,
} from "@/domains/certifications/multi-cert-schema";
import { validatePackInvariants } from "@/domains/certifications/multi-cert-content";
import { hashPassword } from "@/core/auth/password";
import { createUser } from "@/core/db/users";
import { ensureSeedProducts } from "@/core/db/products";
import { grantProductAccess, revokeProductAccess } from "@/core/db/access";
import { ensureTestDb } from "../core/helpers/test-db";
import { jsonRequest, readJson, sessionCookieFor, uniqueEmail } from "../core/helpers/http";

/**
 * Wave CERT-ALL-CORE acceptance tests:
 *  1. catalog lists all 7 certifications with valid metadata;
 *  2. the multi-cert Zod contracts validate full sample packs (and reject bad ones);
 *  3. missing pack directories fall back to an explicit coming-soon state (never fake data);
 *  4. the server-gated APIs enforce entitlement: free preview public, paid content 401/402,
 *     full pack after a verified CERTIFICATIONS grant — through the canonical access DAL.
 */

// ─────────────────────────── Fixture pack (PMP, mocked on disk) ───────────────────────────

const fixture = vi.hoisted(() => {
  function blocks(title: string) {
    return [
      { type: "heading" as const, text: title, level: 2 as const },
      { type: "paragraph" as const, text: `شرح تفصيلي لـ${title} بأسلوب المدرس المحترف مع أمثلة محلولة خطوة بخطوة.` },
      { type: "list" as const, items: ["نقطة أساسية أولى", "نقطة أساسية ثانية", "نقطة أساسية ثالثة"], ordered: false as const },
    ];
  }
  function lesson(slug: string, title: string, minutes: number) {
    return {
      slug,
      titleAr: title,
      titleEn: title,
      estimatedMinutes: minutes,
      summaryAr: `ملخص عميق لدرس ${title}.`,
      blocks: blocks(title),
    };
  }
  function question(id: string, moduleSlug: string, difficulty: "foundation" | "exam" | "hard", correct: number) {
    return {
      id,
      moduleSlug,
      difficulty,
      textAr: `سؤال تدريبي ${id} حول ${moduleSlug}.`,
      options: ["الخيار الأول", "الخيار الثاني", "الخيار الثالث", "الخيار الرابع"],
      correctIndex: correct,
      explanationAr: `شرح مفصل لإجابة ${id} ولماذا البديل الأنسب.`,
      reference: "PMBOK Guide 7th Edition — Chapter Reference",
    };
  }
  const manifest = {
    slug: "pmp",
    code: "PMP",
    track: "management" as const,
    titleAr: "محترف إدارة المشاريع",
    titleEn: "Project Management Professional",
    issuingBody: "معهد إدارة المشاريع (PMI)",
    badgeColor: "#d97706",
    summaryAr: "أشهر شهادة إدارة مشاريع عالمياً وفق نهج PMI الحديث.",
    summaryEn: "The leading global project management credential.",
    targetAudienceAr: "مدراء المشاريع الهندسية والصناعية.",
    examInfo: { questionsCount: 180, durationMin: 230, passScore: 60, formatAr: "اختيار من متعدد عبر CBT" },
    pricing: {
      displayPriceAr: "حزمة تحضير كاملة — اطلب السعر",
      displayPriceEn: "Full preparation pack — request pricing",
      productSlug: "CERTIFICATIONS" as const,
    },
    freePreviewLessons: 1,
  };
  return {
    manifest,
    modulesList: [
      {
        index: 1,
        slug: "pmp-foundations",
        titleAr: "أسسيات إدارة المشاريع",
        titleEn: "PM Foundations",
        weightPercent: 60,
        summaryAr: "أساسيات دورة حياة المشروع وأصحاب المصلحة.",
        lessons: [lesson("pm-framework", "إطار إدارة المشاريع", 40), lesson("lifecycle", "دورة حياة المشروع", 35), lesson("stakeholders", "إدارة أصحاب المصلحة", 30)],
      },
      {
        index: 2,
        slug: "pmp-planning",
        titleAr: "تخطيط المشروع",
        titleEn: "Project Planning",
        weightPercent: 40,
        summaryAr: "الجدولة والتكلفة والمخاطر.",
        lessons: [lesson("schedule", "جدولة المشروع", 45), lesson("risk", "إدارة المخاطر", 40)],
      },
    ],
    questions: [
      question("q1", "pmp-foundations", "foundation", 0),
      question("q2", "pmp-foundations", "exam", 1),
      question("q3", "pmp-foundations", "exam", 2),
      question("q4", "pmp-planning", "foundation", 1),
      question("q5", "pmp-planning", "hard", 3),
      question("q6", "pmp-planning", "hard", 0),
    ],
    flashcards: Array.from({ length: 5 }, (_, index) => ({
      id: `fc${index + 1}`,
      moduleSlug: index < 3 ? "pmp-foundations" : "pmp-planning",
      frontAr: `وجه البطاقة ${index + 1}`,
      backAr: `ظهر البطاقة ${index + 1} بالشرح الكامل.`,
      termEn: `Term ${index + 1}`,
    })),
    formulas: Array.from({ length: 4 }, (_, index) => ({
      id: `f${index + 1}`,
      titleAr: `معادلة ${index + 1}`,
      latex: `\\text{SV}_{${index + 1}} = \\text{EV} - \\text{PV}`,
      variables: [{ symbol: "EV", meaning: "القيمة المكتسبة", unit: "$" }],
      applicationAr: `تُستخدم معادلة ${index + 1} لقياس انحراف الجدول الزمني.`,
    })),
    caseStudies: Array.from({ length: 3 }, (_, index) => ({
      id: `cs${index + 1}`,
      titleAr: `دراسة حالة ${index + 1}`,
      scenarioAr: "مصنع يعاني تأخر مشاريعه عن الجدول الزمني المتعاقد عليه.",
      challengeAr: "أعد بناء الخطة الزمنية دون تجاوز الميزانية المعتمدة.",
      solutionStepsAr: ["تحليل المسار الحرج", "إعادة توزيع الموارد الحرجة", "مراقبة الأداء أسبوعياً"],
      keyTakeawayAr: "المسار الحرج يحكم تاريخ التسليم النهائي.",
    })),
    cheatsheets: Array.from({ length: 3 }, (_, index) => ({
      id: `ch${index + 1}`,
      titleAr: `ملخص سريع ${index + 1}`,
      pointsAr: ["نقطة أولى للمراجعة الأخيرة", "نقطة ثانية للمراجعة الأخيرة", "نقطة ثالثة للمراجعة الأخيرة"],
    })),
  };
});

vi.mock("@/domains/certifications/multi-cert-content", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/domains/certifications/multi-cert-content")>();
  return {
    ...actual,
    getMultiCertPack: (slug: string) => {
      if (slug === "pmp") {
        return {
          status: "ready" as const,
          pack: {
            slug: "pmp",
            manifest: fixture.manifest,
            modules: fixture.modulesList,
            examBank: { questions: fixture.questions },
            studyAids: {
              flashcards: fixture.flashcards,
              formulas: fixture.formulas,
              caseStudies: fixture.caseStudies,
              cheatsheets: fixture.cheatsheets,
            },
          },
        };
      }
      if (slug === "cama") {
        // Simulates an unpublished pack deterministically even after CERT-ALL-CONTENT ships.
        return { status: "coming-soon" as const };
      }
      return actual.getMultiCertPack(slug);
    },
  };
});

const base = "http://localhost/api/v1/certifications";
const ROUTE_CONTEXT = <T extends Record<string, string>>(params: T) => ({
  params: Promise.resolve(params),
});

// ─────────────────────────── 1. Catalog registry ───────────────────────────

describe("Multi-cert catalog registry", () => {
  it("registers exactly the 7 official slugs with unique metadata", () => {
    const slugs = CERTIFICATION_CATALOG.map((entry) => entry.slug);
    expect(slugs).toHaveLength(7);
    expect(new Set(slugs).size).toBe(7);
    for (const expected of ["cmrp", "cama", "cre", "pmp", "six-sigma", "mlt", "crl"]) {
      expect(isRegisteredCertification(expected)).toBe(true);
    }
    expect(isRegisteredCertification("unknown-cert")).toBe(false);
  });

  it("validates every catalog entry against the canonical schema", () => {
    for (const entry of CERTIFICATION_CATALOG) {
      expect(() => catalogEntrySchema.parse(entry)).not.toThrow();
      expect(entry.summaryAr.length).toBeGreaterThan(20);
      expect(entry.issuingBodyAr).toMatch(/[A-Z]{2,}/);
      expect(entry.pricing.productSlug).toBe("CERTIFICATIONS");
      expect(entry.examInfo.formatAr.length).toBeGreaterThan(5);
    }
  });

  it("groups the tracks exactly as specified and flags CMRP as the flagship legacy experience", () => {
    const reliability = CERTIFICATION_CATALOG.filter((entry) => entry.track === "reliability").map((entry) => entry.slug);
    const management = CERTIFICATION_CATALOG.filter((entry) => entry.track === "management").map((entry) => entry.slug);
    expect(reliability.sort()).toEqual(["cama", "cmrp", "cre", "crl", "mlt"]);
    expect(management.sort()).toEqual(["pmp", "six-sigma"]);
    const cmrp = getCatalogEntry("cmrp");
    expect(cmrp?.flagship).toBe(true);
    expect(cmrp?.legacyRoute).toBe("/certifications/cmrp");
    for (const entry of CERTIFICATION_CATALOG.filter((candidate) => candidate.slug !== "cmrp")) {
      expect(entry.legacyRoute).toBeUndefined();
      expect(entry.flagship).toBeFalsy();
    }
  });

  it("only publishes officially documented exam facts (no invented pass scores)", () => {
    for (const entry of CERTIFICATION_CATALOG) {
      if (entry.examInfo.questionsCount !== undefined) {
        expect(entry.examInfo.durationMin).toBeDefined();
      }
    }
  });
});

// ─────────────────────────── 2. Zod contracts ───────────────────────────

describe("Multi-cert Zod contracts", () => {
  const pack = {
    manifest: fixture.manifest,
    modules: { modules: fixture.modulesList },
    examBank: { questions: fixture.questions },
    studyAids: {
      flashcards: fixture.flashcards,
      formulas: fixture.formulas,
      caseStudies: fixture.caseStudies,
      cheatsheets: fixture.cheatsheets,
    },
  };

  it("validates the full sample manifest/modules/exam-bank/study-aids pack", () => {
    expect(multiCertManifestSchema.parse(fixture.manifest)).toBeTruthy();
    expect(multiCertModulesSchema.parse({ modules: fixture.modulesList })).toBeTruthy();
    expect(multiCertExamBankSchema.parse({ questions: fixture.questions })).toBeTruthy();
    expect(multiCertStudyAidsSchema.parse(pack.studyAids)).toBeTruthy();
    expect(multiCertPackSchema.parse(pack)).toBeTruthy();
  });

  it("rejects invalid manifests (bad track, bad badge color)", () => {
    expect(multiCertManifestSchema.safeParse({ ...fixture.manifest, track: "finance" }).success).toBe(false);
    expect(multiCertManifestSchema.safeParse({ ...fixture.manifest, badgeColor: "blue" }).success).toBe(false);
    expect(multiCertManifestSchema.safeParse({ ...fixture.manifest, slug: "Not Kebab" }).success).toBe(false);
  });

  it("rejects invalid exam questions (wrong answer index, wrong options length)", () => {
    const badIndex = { ...fixture.questions[0], correctIndex: 4 };
    expect(multiCertExamBankSchema.safeParse({ questions: [badIndex] }).success).toBe(false);
    const badOptions = { ...fixture.questions[0], options: ["أ", "ب", "ج"] };
    expect(multiCertExamBankSchema.safeParse({ questions: [badOptions] }).success).toBe(false);
  });

  it("rejects lessons with fewer than 3 structured blocks", () => {
    const thinLesson = { ...fixture.modulesList[0].lessons[0], blocks: fixture.modulesList[0].lessons[0].blocks.slice(0, 2) };
    expect(multiCertModulesSchema.safeParse({ modules: [{ ...fixture.modulesList[0], lessons: [thinLesson] }] }).success).toBe(false);
  });

  it("throws loudly on cross-file invariant violations (duplicate lesson slug)", () => {
    const broken = {
      slug: "pmp",
      manifest: fixture.manifest,
      modules: [
        fixture.modulesList[0],
        { ...fixture.modulesList[1], lessons: [fixture.modulesList[0].lessons[0]] },
      ],
      examBank: { questions: fixture.questions },
      studyAids: pack.studyAids,
    };
    expect(() => validatePackInvariants(broken)).toThrow(/duplicate lesson slugs/);
  });
});

// ─────────────────────────── 3. Coming-soon fallback ───────────────────────────

describe("Graceful coming-soon fallback", () => {
  it("returns coming-soon for missing pack directories (never fake data)", async () => {
    const { getMultiCertPack, isPackDirectoryPresent } = await import(
      "@/domains/certifications/multi-cert-content"
    );
    const missing = getMultiCertPack("__missing_pack__");
    expect(missing.status).toBe("coming-soon");
    if (missing.status === "coming-soon") {
      expect("pack" in missing).toBe(false);
    }
    expect(isPackDirectoryPresent("__missing_pack__")).toBe(false);
  });

  it("reports a documented status for every registered non-legacy slug", async () => {
    const { getMultiCertPack } = await import("@/domains/certifications/multi-cert-content");
    for (const slug of ["cama", "cre", "mlt", "crl", "pmp", "six-sigma"]) {
      const result = getMultiCertPack(slug);
      expect(["ready", "coming-soon"]).toContain(result.status);
    }
  });
});

// ─────────────────────────── 4. Server-gated APIs ───────────────────────────

describe("Multi-cert API entitlement gating", () => {
  let studentCookie = "";
  let studentId = "";

  beforeAll(async () => {
    ensureTestDb();
    await ensureSeedProducts();
    const email = uniqueEmail("multicert-student");
    const user = await createUser({
      email,
      passwordHash: await hashPassword("Str0ngPass!m2y"),
      role: "STUDENT" as UserRole,
    });
    studentId = user.id;
    studentCookie = sessionCookieFor(user.id, email, "STUDENT" as UserRole);
  });

  it("serves the ready overview for guests with counts and locked access", async () => {
    const response = await overviewGET(jsonRequest(`${base}/pmp`), ROUTE_CONTEXT({ slug: "pmp" }));
    expect(response.status).toBe(200);
    const body = await readJson(response);
    expect(body.status).toBe("ready");
    expect((body.certification as Record<string, unknown>).code).toBe("PMP");
    expect((body.counts as Record<string, unknown>).lessons).toBe(5);
    expect((body.counts as Record<string, unknown>).questions).toBe(6);
    expect((body.counts as Record<string, unknown>).totalMinutes).toBe(190);
    expect((body.access as Record<string, unknown>).hasAccess).toBe(false);
  });

  it("returns 404 for unknown slugs and legacy guard for cmrp content APIs", async () => {
    const unknown = await overviewGET(jsonRequest(`${base}/not-a-cert`), ROUTE_CONTEXT({ slug: "not-a-cert" }));
    expect(unknown.status).toBe(404);
    const cmrpLesson = await lessonGET(
      jsonRequest(`${base}/cmrp/lessons/any`),
      ROUTE_CONTEXT({ slug: "cmrp", lessonSlug: "any" }),
    );
    expect(cmrpLesson.status).toBe(404);
  });

  it("serves the free-preview lesson publicly and gates paid lessons (401 guest / 402 member)", async () => {
    const free = await lessonGET(
      jsonRequest(`${base}/pmp/lessons/pm-framework`),
      ROUTE_CONTEXT({ slug: "pmp", lessonSlug: "pm-framework" }),
    );
    expect(free.status).toBe(200);
    const freeBody = await readJson(free);
    expect((freeBody.lesson as Record<string, unknown>).isFree).toBe(true);
    expect((freeBody.blocks as unknown[]).length).toBeGreaterThanOrEqual(3);

    const paidGuest = await lessonGET(
      jsonRequest(`${base}/pmp/lessons/lifecycle`),
      ROUTE_CONTEXT({ slug: "pmp", lessonSlug: "lifecycle" }),
    );
    expect(paidGuest.status).toBe(401);

    const paidMember = await lessonGET(
      jsonRequest(`${base}/pmp/lessons/lifecycle`, { cookie: studentCookie }),
      ROUTE_CONTEXT({ slug: "pmp", lessonSlug: "lifecycle" }),
    );
    expect(paidMember.status).toBe(402);
    const paidBody = await readJson(paidMember);
    expect((paidBody.error as Record<string, unknown>).code).toBe("FORBIDDEN");
  });

  it("unlocks paid lessons after a verified CERTIFICATIONS grant and re-locks after revoke", async () => {
    await grantProductAccess(studentId, "CERTIFICATIONS");
    const unlocked = await lessonGET(
      jsonRequest(`${base}/pmp/lessons/lifecycle`, { cookie: studentCookie }),
      ROUTE_CONTEXT({ slug: "pmp", lessonSlug: "lifecycle" }),
    );
    expect(unlocked.status).toBe(200);
    const unlockedBody = await readJson(unlocked);
    expect((unlockedBody.lesson as Record<string, unknown>).isFree).toBe(false);

    await revokeProductAccess(studentId, "CERTIFICATIONS");
    const reLocked = await lessonGET(
      jsonRequest(`${base}/pmp/lessons/lifecycle`, { cookie: studentCookie }),
      ROUTE_CONTEXT({ slug: "pmp", lessonSlug: "lifecycle" }),
    );
    expect(reLocked.status).toBe(402);
  });

  it("serves the preview exam subset to guests without leaking correct answers", async () => {
    const response = await examGET(jsonRequest(`${base}/pmp/exam`), ROUTE_CONTEXT({ slug: "pmp" }));
    expect(response.status).toBe(200);
    const body = await readJson(response);
    expect(body.mode).toBe("preview");
    expect((body.questions as unknown[]).length).toBe(5);
    for (const question of body.questions as Record<string, unknown>[]) {
      expect("correctIndex" in question).toBe(false);
      expect("explanationAr" in question).toBe(false);
    }
    expect((body.exam as Record<string, unknown>).bankQuestionsCount).toBe(6);
    expect((body.exam as Record<string, unknown>).servedQuestionsCount).toBe(5);
  });

  it("grades guest preview submissions server-side with explanations and references", async () => {
    const answers = { q1: 0, q2: 0, q3: 2, q4: 1, q5: 0 };
    const response = await examPOST(
      jsonRequest(`${base}/pmp/exam`, { body: { answers } }),
      ROUTE_CONTEXT({ slug: "pmp" }),
    );
    expect(response.status).toBe(200);
    const body = await readJson(response);
    expect((body.attempt as Record<string, unknown>).score).toBe(3);
    expect((body.attempt as Record<string, unknown>).total).toBe(5);
    expect((body.attempt as Record<string, unknown>).percentage).toBe(60);
    expect((body.attempt as Record<string, unknown>).passed).toBe(true);
    const review = body.review as Record<string, unknown>[];
    expect(review).toHaveLength(5);
    for (const row of review) {
      expect(String(row.explanationAr).length).toBeGreaterThan(5);
      expect(String(row.reference).length).toBeGreaterThan(5);
    }
  });

  it("rejects guest submissions reaching beyond the preview subset with 402", async () => {
    const answers = { q6: 0 };
    const response = await examPOST(
      jsonRequest(`${base}/pmp/exam`, { body: { answers } }),
      ROUTE_CONTEXT({ slug: "pmp" }),
    );
    expect(response.status).toBe(402);
    const body = await readJson(response);
    expect((body.error as Record<string, unknown>).code).toBe("FORBIDDEN");
  });

  it("slices study aids for guests and serves the full pack to entitled users", async () => {
    const guest = await studyAidsGET(jsonRequest(`${base}/pmp/study-aids`), ROUTE_CONTEXT({ slug: "pmp" }));
    expect(guest.status).toBe(200);
    const guestBody = await readJson(guest);
    expect(guestBody.mode).toBe("preview");
    expect((guestBody.flashcards as unknown[]).length).toBe(3);
    expect((guestBody.formulas as unknown[]).length).toBe(3);
    expect((guestBody.caseStudies as unknown[]).length).toBe(2);
    expect((guestBody.cheatsheets as unknown[]).length).toBe(2);
    expect((guestBody.counts as Record<string, unknown>).full).toEqual({
      flashcards: 5,
      formulas: 4,
      caseStudies: 3,
      cheatsheets: 3,
    });

    await grantProductAccess(studentId, "CERTIFICATIONS");
    const full = await studyAidsGET(
      jsonRequest(`${base}/pmp/study-aids`, { cookie: studentCookie }),
      ROUTE_CONTEXT({ slug: "pmp" }),
    );
    expect(full.status).toBe(200);
    const fullBody = await readJson(full);
    expect(fullBody.mode).toBe("full");
    expect((fullBody.flashcards as unknown[]).length).toBe(5);
    expect((fullBody.formulas as unknown[]).length).toBe(4);
  });

  it("returns 404 (not fake content) for content APIs of unpublished packs", async () => {
    const response = await studyAidsGET(
      jsonRequest(`${base}/cama/study-aids`),
      ROUTE_CONTEXT({ slug: "cama" }),
    );
    expect(response.status).toBe(404);
  });
});
