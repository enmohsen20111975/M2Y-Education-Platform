/**
 * Foundations Bootcamp — service (S3-FOX Part 1).
 * Level registry, module lookup, and progress-free helpers.
 */
import { MODULES_PART1, type FoundationModule, type FoundationsLevel } from "./module-data-1";
import { MODULES_PART2 } from "./module-data-2";

export type { FoundationModule, FoundationsLevel };

export const ALL_MODULES: FoundationModule[] = [...MODULES_PART1, ...MODULES_PART2];

export const LEVELS: Array<{ id: FoundationsLevel; labelAr: string; labelEn: string; hintAr: string }> = [
  { id: "elementary", labelAr: "ابتدائي", labelEn: "Elementary", hintAr: "الأساسيات التي يبدأ منها كل شيء: كسور، نسب، مساحات" },
  { id: "preparatory", labelAr: "إعدادي", labelEn: "Preparatory", hintAr: "قوانين الأسس والجبر والهندسة التي بنيت عليها الثانوي" },
  { id: "secondary", labelAr: "أولى وثانية ثانوي", labelEn: "Early Secondary", hintAr: "اللوغاريتمات وحساب المثلثات والوحدات والمتجهات" },
];

export function modulesByLevel(level: FoundationsLevel): FoundationModule[] {
  return ALL_MODULES.filter((mod) => mod.level === level).sort((a, b) => a.order - b.order);
}

export function moduleById(id: string): FoundationModule | undefined {
  return ALL_MODULES.find((mod) => mod.id === id);
}

export function totalModules(): number {
  return ALL_MODULES.length;
}

export function totalMinutes(): number {
  return ALL_MODULES.reduce((sum, mod) => sum + mod.minutes, 0);
}
