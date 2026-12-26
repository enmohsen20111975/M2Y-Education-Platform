/**
 * Unified Visual Formula Encyclopedia — service (S3-FOX).
 * Registry of 9 branches, instant bilingual search, branch filtering, counts.
 */
import { FORMULAS_PART1, type FormulaBranch, type FormulaEntry } from "./formula-data-1";
import { FORMULAS_PART2 } from "./formula-data-2";

/** Trig & coordinate-geometry laws complete the Foundations branch. */
const FORMULAS_EXTRA: FormulaEntry[] = [
  { id: "f-sine-law", branch: "foundations", group: "حساب المثلثات", titleAr: "قانون الجيب", titleEn: "Law of sines", latex: "\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R", variables: [{ symbol: "R", meaningAr: "نصف قطر الدائرة المحيطة", unit: "m" }], whenToUseAr: "زاويتان وضلع، أو ضلعان وزاوية مقابلة لأحدهما", visual: "triangle-general" },
  { id: "f-cosine-law", branch: "foundations", group: "حساب المثلثات", titleAr: "قانون جيب التمام", titleEn: "Law of cosines", latex: "a^2 = b^2 + c^2 - 2bc\\cos A", variables: [{ symbol: "A", meaningAr: "الزاوية المحصورة بين b و c", unit: "°" }], whenToUseAr: "ضلعان وزاوية محصورة، أو الأضلاع الثلاثة لإيجاد زاوية", visual: "triangle-general" },
  { id: "f-trig-values", branch: "foundations", group: "حساب المثلثات", titleAr: "قيم الزوايا الخاصة", titleEn: "Special angle values", latex: "\\sin 30^\\circ = \\tfrac{1}{2}, \\; \\sin 45^\\circ = \\tfrac{\\sqrt{2}}{2}, \\; \\sin 60^\\circ = \\tfrac{\\sqrt{3}}{2}", variables: [{ symbol: "\\theta", meaningAr: "الزوايا 30° و 45° و 60°", unit: "°" }], whenToUseAr: "من المثلثين الخاصين — بدون آلة حاسبة في الامتحان", visual: "unit-circle" },
  { id: "f-pythagorean-id", branch: "foundations", group: "المتطابقات", titleAr: "المتطابقة الفيثاغورية", titleEn: "Pythagorean identity", latex: "\\sin^2\\theta + \\cos^2\\theta = 1", variables: [{ symbol: "\\theta", meaningAr: "أي زاوية", unit: "°" }], whenToUseAr: "مصدر كل التبسيط المثلثي — ومنها 1+tan²=sec²", visual: "unit-circle" },
  { id: "f-double-angle", branch: "foundations", group: "المتطابقات", titleAr: "متطابقات الضعف", titleEn: "Double angle identities", latex: "\\sin 2\\theta = 2\\sin\\theta\\cos\\theta, \\quad \\cos 2\\theta = 1 - 2\\sin^2\\theta", variables: [{ symbol: "2\\theta", meaningAr: "ضعف الزاوية", unit: "°" }], whenToUseAr: "عندما تظهر زاوية مضاعفة — ولحساب sin2θ من قيم فردية", visual: "unit-circle" },
  { id: "f-slope-line", branch: "foundations", group: "الهندسة التحليلية", titleAr: "ميل المستقيم ومعادلته", titleEn: "Slope & line equation", latex: "m = \\frac{y_2 - y_1}{x_2 - x_1}, \\quad y = mx + c", variables: [{ symbol: "c", meaningAr: "مقطع المحور الرأسي", unit: "" }], whenToUseAr: "أي خط مستقيم — الميل يقيس التغير والانحدار يحدد النوع", visual: "slope-line" },
];

export const ALL_FORMULAS: FormulaEntry[] = [...FORMULAS_PART1, ...FORMULAS_PART2, ...FORMULAS_EXTRA];

export interface BranchMeta {
  id: FormulaBranch;
  labelAr: string;
  labelEn: string;
  accent: string;
}

export const BRANCHES: BranchMeta[] = [
  { id: "foundations", labelAr: "التأسيس", labelEn: "Foundations", accent: "#0ea5e9" },
  { id: "calculus", labelAr: "التفاضل والتكامل", labelEn: "Calculus", accent: "#8b5cf6" },
  { id: "algebra", labelAr: "الجبر", labelEn: "Algebra", accent: "#f59e0b" },
  { id: "solid-geometry", labelAr: "الهندسة الفراغية", labelEn: "Solid Geometry", accent: "#10b981" },
  { id: "statics", labelAr: "الاستاتيكا", labelEn: "Statics", accent: "#ef4444" },
  { id: "dynamics", labelAr: "الديناميكا", labelEn: "Dynamics", accent: "#f97316" },
  { id: "electricity", labelAr: "الكهربية التيارية", labelEn: "Current Electricity", accent: "#eab308" },
  { id: "electromagnetism", labelAr: "المغناطيسية والتيار المتردد", labelEn: "Electromagnetism & AC", accent: "#06b6d4" },
  { id: "modern-physics", labelAr: "الفيزياء الحديثة", labelEn: "Modern Physics", accent: "#ec4899" },
];

const searchIndex = ALL_FORMULAS.map((entry) => ({
  entry,
  haystack: [entry.titleAr, entry.titleEn, entry.group, entry.whenToUseAr, entry.latex, entry.variables.map((v) => v.symbol).join(" ")]
    .join(" ")
    .toLowerCase(),
}));

/** Instant search across Arabic titles, English titles, symbols & LaTeX. */
export function searchFormulas(query: string, branch: FormulaBranch | "all"): FormulaEntry[] {
  const q = query.trim().toLowerCase();
  return searchIndex
    .filter(({ entry, haystack }) => {
      if (branch !== "all" && entry.branch !== branch) return false;
      if (!q) return true;
      return haystack.includes(q);
    })
    .map(({ entry }) => entry);
}

export function branchCount(branch: FormulaBranch): number {
  return ALL_FORMULAS.filter((entry) => entry.branch === branch).length;
}

export function groupsOf(branch: FormulaBranch): string[] {
  return [...new Set(ALL_FORMULAS.filter((entry) => entry.branch === branch).map((entry) => entry.group))];
}

export function totalFormulas(): number {
  return ALL_FORMULAS.length;
}
