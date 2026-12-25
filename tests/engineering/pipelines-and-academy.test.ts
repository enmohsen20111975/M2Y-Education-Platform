import { describe, expect, it } from "vitest";
import { AcademyPackSchema, ACADEMY_DISCIPLINES } from "@/domains/engineering/academy/types";
import {
  getAcademyCacheStats,
  getAcademyCourse,
  getAcademyLesson,
  listAcademyCourses,
  listAcademyCoursesByDiscipline,
  listAcademySummaries,
} from "@/domains/engineering/academy/academy-service";
import {
  ENGINEERING_PIPELINES,
  getPipeline,
  runPipeline,
  validateStepInputs,
} from "@/domains/engineering/pipelines";
import {
  STANDARD_TABLES,
  filterRows,
  getTable,
  listTableCategories,
  searchTables,
  totalTableRowCount,
} from "@/domains/engineering/tables/tables-service";

/**
 * ENG-PIPELINES-AND-ACADEMY verification: chained pipeline execution with
 * independently recomputed engineering values, IEC/NEC table lookups, and the
 * five harvested academy packs through the canonical zod contract.
 */

describe("engineering pipelines registry & engine", () => {
  it("registers at least 6 real multi-step pipelines across disciplines", () => {
    expect(ENGINEERING_PIPELINES.length).toBeGreaterThanOrEqual(6);
    const domains = new Set(ENGINEERING_PIPELINES.map((pipeline) => pipeline.domain));
    expect(domains.has("electrical")).toBe(true);
    expect(domains.has("civil")).toBe(true);
    expect(domains.has("hvac")).toBe(true);
  });

  it("every pipeline is a genuine chain: ≥2 steps, pure calculators, declared outputs", () => {
    for (const pipeline of ENGINEERING_PIPELINES) {
      expect(pipeline.steps.length, pipeline.id).toBeGreaterThanOrEqual(2);
      for (const step of pipeline.steps) {
        expect(typeof step.calculate).toBe("function");
        expect(step.outputs.length, `${pipeline.id}/${step.stepNumber}`).toBeGreaterThanOrEqual(1);
        expect(step.standardRef.length, `${pipeline.id}/${step.stepNumber}`).toBeGreaterThan(3);
        expect(step.formulaDisplay.length, `${pipeline.id}/${step.stepNumber}`).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it("runs every pipeline end-to-end on defaults and aggregates a status", () => {
    for (const pipeline of ENGINEERING_PIPELINES) {
      const result = runPipeline(pipeline);
      expect(result.steps.length, pipeline.id).toBe(pipeline.steps.length);
      for (const step of result.steps) {
        expect(Object.keys(step.outputs).length, `${pipeline.id}/${step.stepNumber}`).toBeGreaterThanOrEqual(1);
      }
      expect(["pass", "warn", "fail"]).toContain(result.status);
    }
  });

  it("auto-feeds declared outputs of step N into step N+1", () => {
    const pipeline = getPipeline("lv-cable-sizing");
    expect(pipeline).toBeDefined();
    const result = runPipeline(pipeline!);
    const step2 = result.steps.find((step) => step.stepNumber === 2);
    const step3 = result.steps.find((step) => step.stepNumber === 3);
    expect(step2?.autoFed["current_a"]).toBe(1);
    expect(step3?.autoFed["cable_size_mm2"]).toBe(2);
    expect(step3?.autoFed["current_a"]).toBe(1);
    // Auto-fed value equals the produced output of the source step.
    expect(step3?.resolvedInputs["current_a"]).toBe(result.outputs.current_a);
  });

  it("lv-cable-sizing chain: 50 kVA @ 0.85 pf, 400V → I_b ≈ 72.2A → 16mm² → VD ≈ 1.94% (independently recomputed)", () => {
    const result = runPipeline(getPipeline("lv-cable-sizing")!, {
      kva_load: 50,
      power_factor: 0.85,
      phase_config: "3phase",
      voltage_ll: 400,
      cable_length_m: 50,
    });
    const expectedIb = 50000 / (Math.sqrt(3) * 400);
    expect(result.outputs.current_a).toBeCloseTo(Math.round(expectedIb * 10) / 10, 1);
    expect(result.outputs.cable_size_mm2).toBe(16); // first B2 size with 76A ≥ 72.2A
    const vdPct = Number(result.outputs.voltage_drop_pct);
    const recomputed =
      (Math.sqrt(3) * expectedIb * 50 * ((0.0225 / 16) * 0.85 + 0.00008 * Math.sqrt(1 - 0.85 * 0.85))) /
      400 *
      100;
    expect(vdPct).toBeCloseTo(Math.round(recomputed * 100) / 100, 1);
    expect(result.outputs.compliant).toBe(true);
  });

  it("steel-beam-design chain: 10G+15Q @ 6m → M_Ed = 162 kN·m → UB 356×171×45 → deflection ≈ 1.66mm ≤ 24mm", () => {
    const result = runPipeline(getPipeline("steel-beam-design")!, {
      dead_load_kn_m: 10,
      live_load_kn_m: 15,
      span_m: 6,
      deflection_limit: "250",
    });
    expect(result.outputs.max_moment_kn_m).toBeCloseTo(162, 0);
    expect(result.outputs.selected_section).toBe("UB 356×171×45"); // Zx 688 ≥ 589.1 required
    expect(result.outputs.max_deflection_mm).toBeCloseTo(16.64, 1);
    expect(result.outputs.deflection_compliant).toBe(true);
    expect(result.status).toBe("pass");
  });

  it("fails loudly on out-of-range inputs and reports Arabic issues", () => {
    const pipeline = getPipeline("lv-cable-sizing")!;
    const issues = validateStepInputs(pipeline.steps[0], { kva_load: 999999, power_factor: 0.85, phase_config: "3phase", voltage_ll: 400 });
    expect(issues.some((issue) => issue.reasonAr.includes("الحد الأقصى"))).toBe(true);
    const result = runPipeline(pipeline, { kva_load: 999999 });
    expect(result.status).toBe("fail");
  });
});

describe("IEC/NEC standard reference tables", () => {
  it("ships ≥12 normalized tables with real rows", () => {
    expect(STANDARD_TABLES.length).toBeGreaterThanOrEqual(12);
    for (const table of STANDARD_TABLES) {
      expect(table.rows.filter((row) => !row.isSectionHeader).length, table.id).toBeGreaterThanOrEqual(4);
      expect(table.columns.length, table.id).toBeGreaterThanOrEqual(2);
      expect(table.standardRef.length, table.id).toBeGreaterThan(3);
    }
  });

  it("search finds cable ampacity, motor ratings and utilization categories", () => {
    expect(searchTables("192").map((table) => table.id)).toContain("cable-ampacity-b2");
    expect(searchTables("AC-3").map((table) => table.id)).toContain("iec-utilization-categories");
    expect(searchTables("Class T").map((table) => table.id)).toContain("standard-fuse-classes");
    expect(searchTables("IK10").map((table) => table.id)).toContain("protection-classes");
  });

  it("filters rows within a table while keeping section headers", () => {
    const table = getTable("standard-motor-power-ratings")!;
    expect(table).toBeDefined();
    const rows = filterRows(table, "132");
    expect(rows.filter((row) => !row.isSectionHeader).length).toBe(1);
    const voltageTable = getTable("standard-motor-voltages")!;
    const empty = filterRows(voltageTable, "480V");
    expect(empty.some((row) => row.isSectionHeader)).toBe(true);
    expect(totalTableRowCount()).toBeGreaterThan(100);
    expect(listTableCategories().length).toBe(3);
  });

  it("cable ampacity table matches the IEC B2 values used by the pipeline engine", () => {
    const table = getTable("cable-ampacity-b2")!;
    const row16 = table.rows.find((row) => row.cells[0] === "16");
    expect(row16?.cells[1]).toBe("76");
    const row70 = table.rows.find((row) => row.cells[0] === "70");
    expect(row70?.cells[1]).toBe("192");
  });
});

describe("engineering academy packs (22 harvested courses, P2-Academy-22)", () => {
  const courses = listAcademyCourses();
  const EXPECTED = [
    // foundational batch (eng-pipelines-ref, preserved)
    "thermodynamics",
    "hydraulics-and-hydrology",
    "electrical-circuits",
    "digital-logic-design",
    "engineering-chemistry",
    // batch P2-A (staging-sources/p2-academy-17)
    "control-systems",
    "electronics",
    "engineering-economics-management",
    "engineering-mechanics",
    "engineering-physics",
    "environmental-engineering",
    "fluid-mechanics",
    "geotechnical-engineering",
    "heat-transfer",
    "machine-design",
    "materials-science",
    "mechanical-engineering-design",
    "mechanical-vibrations",
    "mechanics-of-materials",
    "structural-analysis",
    "surveying",
    "transportation-engineering",
  ] as const;

  it("serves exactly the 22 harvested courses", () => {
    expect(courses.map((course) => course.slug).sort()).toEqual([...EXPECTED].sort());
  });

  it("tags every course with one of the five engineering disciplines in the right proportions", () => {
    const byDiscipline = new Map<string, number>();
    for (const course of courses) {
      expect(ACADEMY_DISCIPLINES).toContain(course.discipline);
      byDiscipline.set(course.discipline, (byDiscipline.get(course.discipline) ?? 0) + 1);
    }
    expect(byDiscipline.get("electrical")).toBe(4); // circuits, digital logic, control, electronics
    expect(byDiscipline.get("mechanical")).toBe(7); // thermo, fluid, heat, machine, MED, vibrations, MoM
    expect(byDiscipline.get("civil")).toBe(5); // hydraulics, structural, geotech, transport, surveying
    expect(byDiscipline.get("chemical")).toBe(3); // chem eng, environmental, materials
    expect(byDiscipline.get("general")).toBe(3); // physics, mechanics, economics
    expect(listAcademyCoursesByDiscipline("electrical").map((course) => course.slug)).toEqual(
      expect.arrayContaining(["control-systems", "electronics", "electrical-circuits", "digital-logic-design"]),
    );
  });

  it("each pack validates through the canonical zod schema with rich lessons", () => {
    for (const slug of EXPECTED) {
      const pack = getAcademyCourse(slug);
      expect(pack, slug).toBeDefined();
      const parsed = AcademyPackSchema.safeParse(pack);
      expect(parsed.success, slug).toBe(true);
      expect(pack!.lessons.length, slug).toBeGreaterThanOrEqual(3);
      for (const lesson of pack!.lessons) {
        expect(lesson.blocks.length, `${slug}/${lesson.slug}`).toBeGreaterThanOrEqual(6);
        expect(lesson.quiz.length, `${slug}/${lesson.slug}`).toBeGreaterThanOrEqual(3);
        expect(lesson.references.length, `${slug}/${lesson.slug}`).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it("pack totals match the harvest report: 67 lessons / 268 questions / ≥1,600 university minutes", () => {
    const totalLessons = courses.reduce((sum, course) => sum + course.lessonCount, 0);
    const totalQuestions = courses.reduce((sum, course) => sum + course.questionCount, 0);
    const totalMinutes = courses.reduce((sum, course) => sum + course.estimatedMinutes, 0);
    expect(totalLessons).toBe(67);
    expect(totalQuestions).toBe(268);
    expect(totalMinutes).toBeGreaterThanOrEqual(1600);
  });

  it("lesson slugs are unique across the entire 22-course curriculum", () => {
    const allSlugs = getAcademyCourse("control-systems")!.lessons.map((lesson) => lesson.slug);
    for (const slug of EXPECTED) {
      for (const lesson of getAcademyCourse(slug)!.lessons) allSlugs.push(`${slug}::${lesson.slug}`);
    }
    const rawSlugs = courses.flatMap((course) => getAcademyCourse(course.slug)!.lessons.map((lesson) => lesson.slug));
    expect(new Set(rawSlugs).size).toBe(rawSlugs.length);
    expect(new Set(allSlugs).size).toBe(allSlugs.length);
  });

  it("every question is gradable: valid correctIndex, explanation and distractor notes", () => {
    for (const slug of EXPECTED) {
      const pack = getAcademyCourse(slug)!;
      for (const lesson of pack.lessons) {
        for (const question of lesson.quiz) {
          expect(question.correctIndex, question.id).toBeGreaterThanOrEqual(0);
          expect(question.correctIndex, question.id).toBeLessThan(question.options.length);
          expect(new Set(question.options).size, question.id).toBe(question.options.length);
          expect(question.explanation.length, question.id).toBeGreaterThan(10);
          expect(question.whyOthersWrong.length, question.id).toBeGreaterThanOrEqual(1);
        }
      }
    }
  });

  it("every course cites ≥6 real academic sources with citations", () => {
    for (const course of courses) {
      expect(course.sources.length, course.slug).toBeGreaterThanOrEqual(6);
      for (const source of course.sources) {
        expect(source.citation.length, source.title).toBeGreaterThan(10);
      }
    }
  });

  it("explorer summaries feed search & discipline filters with lesson titles", () => {
    const summaries = listAcademySummaries();
    expect(summaries.length).toBe(22);
    const control = summaries.find((summary) => summary.course.slug === "control-systems")!;
    expect(control.lessonTitlesEn.length).toBe(3);
    expect(control.lessonTitlesEn.join(" ")).toContain("PID");
    expect(control.lessonTitlesAr.length).toBe(3);
  });

  it("lesson lookup + LRU ContentCache both work (all 22 fit within maxEntries=32)", () => {
    const lesson = getAcademyLesson("thermodynamics", "thermo-laws-properties");
    expect(lesson?.titleAr).toContain("الديناميكا");
    expect(getAcademyLesson("thermodynamics", "missing-lesson")).toBeNull();
    for (const slug of EXPECTED) getAcademyCourse(slug);
    const afterFirstPass = getAcademyCacheStats();
    expect(afterFirstPass.misses).toBeGreaterThanOrEqual(22);
    expect(afterFirstPass.size).toBe(22);
    expect(afterFirstPass.evictions).toBe(0); // 22 ≤ 32: no LRU pressure
    for (const slug of EXPECTED) getAcademyCourse(slug);
    const stats = getAcademyCacheStats();
    expect(stats.hits).toBeGreaterThanOrEqual(22); // second pass: all cache hits
    expect(stats.name).toBe("eng-academy-packs");
    expect(stats.maxEntries).toBe(32);
  });

  it("rejects a malformed pack through the canonical schema", () => {
    const broken = { course: { slug: "", titleAr: "" }, lessons: [] };
    expect(AcademyPackSchema.safeParse(broken).success).toBe(false);
  });
});
