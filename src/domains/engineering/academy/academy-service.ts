/**
 * Engineering academy service (ENG-PIPELINES-AND-ACADEMY): loads the five
 * harvested course packs under content/engineering/academy/, validates them
 * once through the canonical Zod schemas, and serves them through the shared
 * LRU ContentCache (same discipline as the school curriculum service).
 */

import { ContentCache } from "@/core/cache/content-cache";
import chemJson from "../../../../content/engineering/academy/engineering-chemistry.json";
import circuitsJson from "../../../../content/engineering/academy/electrical-circuits.json";
import digitalJson from "../../../../content/engineering/academy/digital-logic-design.json";
import hydroJson from "../../../../content/engineering/academy/hydraulics-and-hydrology.json";
import thermoJson from "../../../../content/engineering/academy/thermodynamics.json";
import { AcademyPackSchema, type AcademyPack } from "./types";

const RAW_PACKS: ReadonlyArray<{ file: string; json: unknown }> = [
  { file: "thermodynamics.json", json: thermoJson },
  { file: "hydraulics-and-hydrology.json", json: hydroJson },
  { file: "electrical-circuits.json", json: circuitsJson },
  { file: "digital-logic-design.json", json: digitalJson },
  { file: "engineering-chemistry.json", json: chemJson },
];

function validatePack(file: string, json: unknown): AcademyPack {
  const parsed = AcademyPackSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error(
      `Invalid academy pack "${file}": ${parsed.error.issues
        .map((issue) => `${issue.path.join(".")} — ${issue.message}`)
        .join("; ")}`,
    );
  }
  const pack = parsed.data;
  const lessonSlugs = pack.lessons.map((lesson) => lesson.slug);
  if (new Set(lessonSlugs).size !== lessonSlugs.length) throw new Error(`${file}: duplicate lesson slugs`);
  const questionIds = pack.lessons.flatMap((lesson) => lesson.quiz.map((question) => question.id));
  if (new Set(questionIds).size !== questionIds.length) throw new Error(`${file}: duplicate question ids`);
  if (pack.course.lessonCount !== pack.lessons.length) throw new Error(`${file}: lessonCount mismatch`);
  if (pack.course.questionCount !== questionIds.length) throw new Error(`${file}: questionCount mismatch`);
  for (const lesson of pack.lessons) {
    for (const question of lesson.quiz) {
      if (question.correctIndex >= question.options.length) throw new Error(`${question.id}: correctIndex out of range`);
    }
  }
  return pack;
}

const cache = new ContentCache<AcademyPack>({ name: "eng-academy-packs", maxEntries: 8 });

const PACKS: ReadonlyMap<string, AcademyPack> = new Map(
  RAW_PACKS.map(({ file, json }) => [file.replace(".json", ""), validatePack(file, json)]),
);

const cacheGetOrLoad = (slug: string): AcademyPack => cache.getOrLoad(slug, () => PACKS.get(slug)!);

/** All academy courses, ordered by their canonical list order. */
export function listAcademyCourses(): AcademyPack["course"][] {
  return [...PACKS.values()].map((pack) => pack.course);
}

/** One full course pack (lessons + quiz), served through the LRU cache. */
export function getAcademyCourse(slug: string): AcademyPack | undefined {
  if (!PACKS.has(slug)) return undefined;
  return cacheGetOrLoad(slug);
}

export function getAcademyLesson(slug: string, lessonSlug: string) {
  return getAcademyCourse(slug)?.lessons.find((lesson) => lesson.slug === lessonSlug) ?? null;
}

export function getAcademyCacheStats() {
  return cache.stats();
}

export * from "./types";
