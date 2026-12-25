/**
 * Engineering academy service (P2-ACADEMY-22): loads all 22 harvested course
 * packs under content/engineering/academy/, validates them once through the
 * canonical Zod schemas, and serves them through the shared LRU ContentCache
 * (maxEntries: 32 — the whole curriculum fits with room to spare). Courses
 * carry a `discipline` tag (electrical | mechanical | civil | chemical |
 * general) powering the academy explorer filters and search summaries.
 */

import { ContentCache } from "@/core/cache/content-cache";
import controlJson from "../../../../content/engineering/academy/control-systems.json";
import econJson from "../../../../content/engineering/academy/engineering-economics-management.json";
import elecJson from "../../../../content/engineering/academy/electronics.json";
import chemJson from "../../../../content/engineering/academy/engineering-chemistry.json";
import mechJson from "../../../../content/engineering/academy/engineering-mechanics.json";
import circuitsJson from "../../../../content/engineering/academy/electrical-circuits.json";
import digitalJson from "../../../../content/engineering/academy/digital-logic-design.json";
import hydroJson from "../../../../content/engineering/academy/hydraulics-and-hydrology.json";
import physicsJson from "../../../../content/engineering/academy/engineering-physics.json";
import environmentalJson from "../../../../content/engineering/academy/environmental-engineering.json";
import fluidJson from "../../../../content/engineering/academy/fluid-mechanics.json";
import geoJson from "../../../../content/engineering/academy/geotechnical-engineering.json";
import heatJson from "../../../../content/engineering/academy/heat-transfer.json";
import machineJson from "../../../../content/engineering/academy/machine-design.json";
import materialsJson from "../../../../content/engineering/academy/materials-science.json";
import medJson from "../../../../content/engineering/academy/mechanical-engineering-design.json";
import vibrationsJson from "../../../../content/engineering/academy/mechanical-vibrations.json";
import momJson from "../../../../content/engineering/academy/mechanics-of-materials.json";
import structJson from "../../../../content/engineering/academy/structural-analysis.json";
import surveyingJson from "../../../../content/engineering/academy/surveying.json";
import thermoJson from "../../../../content/engineering/academy/thermodynamics.json";
import transportJson from "../../../../content/engineering/academy/transportation-engineering.json";
import { AcademyPackSchema, type AcademyDiscipline, type AcademyPack } from "./types";

const RAW_PACKS: ReadonlyArray<{ file: string; json: unknown }> = [
  { file: "thermodynamics.json", json: thermoJson },
  { file: "hydraulics-and-hydrology.json", json: hydroJson },
  { file: "electrical-circuits.json", json: circuitsJson },
  { file: "digital-logic-design.json", json: digitalJson },
  { file: "engineering-chemistry.json", json: chemJson },
  { file: "control-systems.json", json: controlJson },
  { file: "electronics.json", json: elecJson },
  { file: "engineering-economics-management.json", json: econJson },
  { file: "engineering-mechanics.json", json: mechJson },
  { file: "engineering-physics.json", json: physicsJson },
  { file: "environmental-engineering.json", json: environmentalJson },
  { file: "fluid-mechanics.json", json: fluidJson },
  { file: "geotechnical-engineering.json", json: geoJson },
  { file: "heat-transfer.json", json: heatJson },
  { file: "machine-design.json", json: machineJson },
  { file: "materials-science.json", json: materialsJson },
  { file: "mechanical-engineering-design.json", json: medJson },
  { file: "mechanical-vibrations.json", json: vibrationsJson },
  { file: "mechanics-of-materials.json", json: momJson },
  { file: "structural-analysis.json", json: structJson },
  { file: "surveying.json", json: surveyingJson },
  { file: "transportation-engineering.json", json: transportJson },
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

const cache = new ContentCache<AcademyPack>({ name: "eng-academy-packs", maxEntries: 32 });

const PACKS: ReadonlyMap<string, AcademyPack> = new Map(
  RAW_PACKS.map(({ file, json }) => [file.replace(".json", ""), validatePack(file, json)]),
);

const cacheGetOrLoad = (slug: string): AcademyPack => cache.getOrLoad(slug, () => PACKS.get(slug)!);

/** All academy courses (canonical registry order: foundational batch, then P2-A). */
export function listAcademyCourses(): AcademyPack["course"][] {
  return [...PACKS.values()].map((pack) => pack.course);
}

/** Courses of one discipline; undefined returns everything. */
export function listAcademyCoursesByDiscipline(discipline?: AcademyDiscipline): AcademyPack["course"][] {
  return discipline ? listAcademyCourses().filter((course) => course.discipline === discipline) : listAcademyCourses();
}

/** One full course pack (lessons + quiz), served through the LRU cache. */
export function getAcademyCourse(slug: string): AcademyPack | undefined {
  if (!PACKS.has(slug)) return undefined;
  return cacheGetOrLoad(slug);
}

export function getAcademyLesson(slug: string, lessonSlug: string) {
  return getAcademyCourse(slug)?.lessons.find((lesson) => lesson.slug === lessonSlug) ?? null;
}

/**
 * Search summary for the academy explorer: course meta plus lesson titles
 * (Arabic + English) so the client search bar can match lessons too. Light
 * payload — titles only, no blocks.
 */
export interface AcademyCourseSummary {
  course: AcademyPack["course"];
  lessonTitlesAr: string[];
  lessonTitlesEn: string[];
}

const SUMMARIES: ReadonlyMap<string, AcademyCourseSummary> = new Map(
  [...PACKS.values()].map((pack) => [
    pack.course.slug,
    {
      course: pack.course,
      lessonTitlesAr: pack.lessons.map((lesson) => lesson.titleAr),
      lessonTitlesEn: pack.lessons.map((lesson) => lesson.titleEn),
    },
  ]),
);

/** Search/filter payload for the academy explorer UI. */
export function listAcademySummaries(): AcademyCourseSummary[] {
  return [...SUMMARIES.values()];
}

export function getAcademyCacheStats() {
  return cache.stats();
}

export * from "./types";
