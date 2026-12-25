#!/usr/bin/env node
/**
 * P2-EQUATIONS-SCIENTIFIC harvest script.
 *
 * Extracts every equation array from the read-only staged corpus:
 *   - staging-sources/p2-equations-ref/prisma-equations/*.ts (10 batches,
 *     verified single-assignment engineering equations with typed inputs)
 *   - staging-sources/p2-equations-ref/full-calculator/equations/*.ts
 *     (supplementary equations — only single-assignment solvable ones kept)
 *
 * Normalizes each record into the canonical encyclopedia schema
 * (id/nameAr/nameEn/discipline/category/latex/descriptionAr/variables/formula),
 * validates EVERY kept equation by actually parsing & solving it with the
 * shipped safe evaluator (no eval/new Function anywhere), and writes one JSON
 * per discipline under content/engineering/equations/.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import url from "node:url";
import ts from "typescript";

const REPO = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), "..");
const PRISMA = path.join(REPO, "staging-sources", "p2-equations-ref", "prisma-equations");
const FULLCALC = path.join(REPO, "staging-sources", "p2-equations-ref", "full-calculator", "equations");
const OUT = path.join(REPO, "content", "engineering", "equations");
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "eng-equations-"));

// ── Safe evaluator import (transpiled from the shipped domain module) ──

const evaluatorSource = fs.readFileSync(path.join(REPO, "src", "domains", "engineering", "equations", "evaluator.ts"), "utf8");
const evaluatorJs = ts.transpileModule(evaluatorSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  // fileName must end in .ts so TypeScript strips type annotations.
  fileName: "evaluator.ts",
}).outputText;
const evaluatorPath = path.join(TMP, "evaluator.mjs");
fs.writeFileSync(evaluatorPath, evaluatorJs);
const { evaluateExpression, extractIdentifiers, splitAssignment } = await import(url.pathToFileURL(evaluatorPath).href);

// ── Normalization ──

const UNICODE_TOKENS = [
  [/×/g, "*"], [/·/g, "*"], [/÷/g, "/"], [/√/g, "sqrt"], [/\*\*/g, "^"],
  [/₀/g, "0"], [/₁/g, "1"], [/₂/g, "2"], [/₃/g, "3"], [/₄/g, "4"], [/₅/g, "5"],
  [/₆/g, "6"], [/₇/g, "7"], [/₈/g, "8"], [/₉/g, "9"], [/ₐ/g, "a"], [/ᵢ/g, "i"],
  [/ṁ/g, "m"], [/Ṁ/g, "M"], [/ⁿ/g, "n"],
  [/π/g, "pi"], [/Σ/g, "sum_symskip"], [/∑/g, "sum_symskip"],
  [/²/g, "^2"], [/³/g, "^3"], [/⁴/g, "^4"], [/⁻¹/g, "^-1"], [/⁻²/g, "^-2"], [/⁻³/g, "^-3"],
  [/Δ/g, "Delta"], [/δ/g, "delta"], [/ρ/g, "rho"], [/σ/g, "sigma"], [/θ/g, "theta"],
  [/ε/g, "eps"], [/μ/g, "mu"], [/λ/g, "lambda"], [/α/g, "alpha"], [/β/g, "beta"],
  [/γ/g, "gamma"], [/η/g, "eta"], [/ν/g, "nu"], [/φ/g, "phi"], [/ω/g, "omega"],
  [/τ/g, "tau"], [/Ω/g, "Ohm"], [/°/g, "_deg"], [/∞/g, "inf"],
];

const FUNCTION_NAMES = new Set(Object.keys({
  sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1, sinh: 1, cosh: 1, tanh: 1,
  sqrt: 1, cbrt: 1, log: 1, log10: 1, log2: 1, ln: 1, exp: 1, abs: 1,
  floor: 1, ceil: 1, round: 1, sign: 1, min: 1, max: 1, pow: 1,
}));

/** Normalizes a harvested formula into evaluator grammar. */
function normalizeFormula(formula) {
  let text = String(formula);
  for (const [pattern, replacement] of UNICODE_TOKENS) text = text.replace(pattern, replacement);
  text = text.replace(/\bLn\b/g, "ln").replace(/\bLOG\b/g, "log").replace(/\bLog\b/g, "log");
  text = text.replace(/\bSqrt\b/g, "sqrt").replace(/\bSQRT\b/g, "sqrt").replace(/\bExp\b/g, "exp");
  text = text.replace(/\bAbs\b/g, "abs").replace(/\bMin\b/g, "min").replace(/\bMax\b/g, "max");
  return text.replace(/\s+/g, " ").trim();
}

/** Normalizes an identifier: unicode→ASCII, keeps [A-Za-z0-9_]. */
function normalizeName(name) {
  let text = String(name).trim();
  for (const [pattern, replacement] of UNICODE_TOKENS) text = text.replace(pattern, replacement);
  return text.replace(/[^\w]/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "");
}

/**
 * Loose identifier matching: case-insensitive, ignores underscores/dashes —
 * bridges `delta_T` ↔ `DeltaT` style gaps between formula text and input names.
 * Returns { rhs, names } with the formula rewritten to canonical symbols.
 */
function canonicalizeIdentifiers(rhs, inputNames) {
  const key = (name) => name.toLowerCase().replace(/[\s_-]/g, "");
  const lookup = new Map(inputNames.map((name) => [key(name), name]));
  let failure = null;
  const rewritten = rhs.replace(/[A-Za-z_\u0370-\u03FF][A-Za-z0-9_\u0370-\u03FF]*/g, (token) => {
    if (FUNCTION_NAMES.has(token)) return token;
    if (["pi", "e", "tau", "phi"].includes(token.toLowerCase())) return token;
    const match = lookup.get(key(token));
    if (match) return match;
    failure = token;
    return token;
  });
  if (failure) return null;
  return { rhs: rewritten };
}

const CATEGORY_AR = {
  "cable-sizing": "تكييس الكابلات", "voltage-drop": "هبوط الجهد", "power-calculations": "حسابات القدرة",
  "three-phase": "الأنظمة ثلاثية الأطوار", "transformers": "المحولات", "motors": "المحركات",
  "power-factor": "معامل القدرة", "lighting": "الإنارة", "earthing": "التأريض",
  "protection": "الحماية", "batteries": "البطاريات", "ups": "أنظمة UPS",
  "fault-calculations": "تيارات الأعطال", "harmonics": "التوافقيات", "capacitors": "المكثفات",
  "generators": "المولدات", "solar": "الطاقة الشمسية", "control": "التحكم",
  "beam-design": "تصميم الجسور", "column-design": "تصميم الأعمدة", "reinforcement": "التسليح",
  "concrete": "الخرسانة", "steel-structures": "المنشآت الفولاذية", "soil-mechanics": "ميكانيكا التربة",
  "foundations": "الأساسات", "surveying": "المساحة", "roads": "الطرق", "hydraulics-civil": "الهيدروليكا المدنية",
  "stress-strain": "الإجهاد والانفعال", "thermodynamics": "الديناميكا الحرارية", "fluid-mechanics": "ميكانيكا الموائع",
  "machine-design": "تصميم الماكينات", "gears": "التروس", "shafts": "الأعمدة الدوارة",
  "bearings": "الرومان البلي", "springs": "الياي", "vibration": "الاهتزازات", "welding": "اللحام",
  "heat-transfer": "انتقال الحرارة", "hvac": "التكييف", "pumps": "المضخات",
  "algebra-geometry": "الجبر والهندسة", "calculus": "التفاضل والتكامل", "trigonometry": "المثلثات",
  "statistics": "الإحصاء", "numerical-methods": "الطرق العددية", "matrices": "المصفوفات",
  "chemistry-general": "كيمياء عامة", "electrochemistry": "الكيمياء الكهربائية", "thermochemistry": "الكيمياء الحرارية",
  "acids-bases": "الحموض والقواعد", "gas-laws": "قوانين الغازات", "solutions": "المحاليل",
  "physics": "الفيزياء العامة", "kinematics": "الحركة", "energy": "الطاقة والقدرة",
};

function categoryAr(slug) {
  if (CATEGORY_AR[slug]) return CATEGORY_AR[slug];
  const fallback = CATEGORY_AR[String(slug).split("-")[0]];
  return fallback ?? "معادلات هندسية";
}

// ── AST extraction of module-level array/object literals ──

function extractArrayLiterals(sourcePath) {
  const raw = fs.readFileSync(sourcePath, "utf8");
  const source = ts.createSourceFile(sourcePath, raw, ts.ScriptTarget.ES2022, true);
  const literals = {};
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (!declaration.initializer) continue;
      if (ts.isArrayLiteralExpression(declaration.initializer)) {
        literals[declaration.name.getText()] = declaration.initializer.getFullText();
      } else if (ts.isObjectLiteralExpression(declaration.initializer)) {
        // full-calculator category maps: { "SubCategory": [ {equation...} ] }
        literals[declaration.name.getText()] = declaration.initializer.getFullText();
      }
    }
  }
  return literals;
}

async function evalLiteral(literalText, tag) {
  const fragment = `const __value = ${literalText};\nexport default __value;\n`;
  const js = ts.transpileModule(fragment, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    fileName: `${tag}.mjs`,
  }).outputText;
  const file = path.join(TMP, `${tag.replace(/[^\w]/g, "_")}.mjs`);
  fs.writeFileSync(file, js);
  return (await import(url.pathToFileURL(file).href)).default;
}

// ── Record normalization & solvability validation ──

const seen = new Set();
const rejected = [];
const disciplines = {
  electrical: [], mechanical: [], civil: [], chemical: [], mathematics: [],
};

function pushRecord(record, source) {
  if (seen.has(record.id)) return;
  seen.add(record.id);
  disciplines[record.discipline].push({ ...record, source });
}

function normalizePrismaEquation(entry, batchDiscipline) {
  const id = String(entry.equation_id ?? "").trim();
  if (!id || !entry.inputs?.length || !entry.outputs?.length) return null;
  const formula = normalizeFormula(entry.equation ?? "");
  const assignment = splitAssignment(formula);
  if (!assignment) return null;
  const outputSymbol = normalizeName(entry.outputs[0]?.name ?? "");
  if (assignment.output !== outputSymbol) return null;

  const inputNames = [];
  const variables = [];
  for (const input of [...entry.inputs].sort((a, b) => Number(a.input_order ?? 0) - Number(b.input_order ?? 0))) {
    const symbol = normalizeName(input.symbol ?? input.name);
    if (!symbol || inputNames.includes(symbol)) return null;
    inputNames.push(symbol);
    variables.push({
      symbol,
      nameEn: String(input.description ?? symbol),
      unit: String(input.unit ?? ""),
      defaultValue: Number(input.default_value ?? 1),
      min: input.min_value !== undefined && input.min_value !== null ? Number(input.min_value) : undefined,
      max: input.max_value !== undefined && input.max_value !== null ? Number(input.max_value) : undefined,
    });
  }

  const canonical = canonicalizeIdentifiers(assignment.rhs, inputNames);
  if (!canonical) return null;
  assignment.rhs = canonical.rhs;
  const freeIdentifiers = extractIdentifiers(assignment.rhs);
  const unknown = freeIdentifiers.filter((name) => !inputNames.includes(name) && !["pi", "e", "tau", "phi"].includes(name));
  if (unknown.length > 0) return null;

  // The decisive check: actually solve with default inputs through the safe evaluator.
  const scope = Object.fromEntries(variables.map((variable) => [variable.symbol, variable.defaultValue]));
  let result;
  try {
    result = evaluateExpression(assignment.rhs, scope);
  } catch {
    return null;
  }
  if (!Number.isFinite(result)) return null;

  const discipline = ["electrical", "mechanical", "civil", "chemical", "mathematics"].includes(batchDiscipline) ? batchDiscipline : "mathematics";
  const categorySlug = String(entry.category_slug ?? "general");
  const nameEn = String(entry.name ?? id);
  return {
    id,
    nameAr: `${categoryAr(categorySlug)} — ${nameEn}`,
    nameEn,
    discipline,
    category: categorySlug,
    categoryAr: categoryAr(categorySlug),
    latex: String(entry.equation_latex ?? nameEn),
    descriptionAr: String(entry.description ?? nameEn),
    difficulty: String(entry.difficulty_level ?? "intermediate"),
    tags: (entry.tags ?? []).map((tag) => String(tag)).slice(0, 8),
    variables,
    formula: assignment.rhs,
    output: {
      symbol: outputSymbol,
      unit: String(entry.outputs[0]?.unit ?? ""),
      precision: Number(entry.outputs[0]?.precision ?? 2),
    },
    defaultResult: result,
  };
}

function normalizeFullCalcEquation(name, subCategory, entry, discipline) {
  if (!entry?.equation || !entry?.variables) return null;
  const formula = normalizeFormula(entry.equation);
  const assignment = splitAssignment(formula);
  if (!assignment) return null;
  const variableNames = Object.keys(entry.variables).map((key) => normalizeName(key));
  const outputSymbol = normalizeName(assignment.output);
  if (!variableNames.includes(outputSymbol)) return null;
  const variables = variableNames
    .filter((symbol) => symbol !== outputSymbol)
    .map((symbol) => ({
      symbol,
      nameEn: String(entry.variables[Object.keys(entry.variables).find((key) => normalizeName(key) === symbol)] ?? symbol),
      unit: "",
      defaultValue: 1,
    }));
  const canonical = canonicalizeIdentifiers(assignment.rhs, variables.map((variable) => variable.symbol));
  if (!canonical) return null;
  assignment.rhs = canonical.rhs;
  const scope = Object.fromEntries(variables.map((variable) => [variable.symbol, variable.defaultValue]));
  try {
    const result = evaluateExpression(assignment.rhs, scope);
    if (!Number.isFinite(result)) return null;
    const id = `fc_${normalizeName(name).toLowerCase()}`;
    if (seen.has(id)) return null;
    seen.add(id);
    const nameEn = String(name);
    return {
      id,
      nameAr: `${categoryAr(subCategory)} — ${nameEn}`,
      nameEn,
      discipline,
      category: normalizeName(subCategory).toLowerCase(),
      categoryAr: categoryAr(subCategory),
      latex: nameEn,
      descriptionAr: String(entry.description ?? nameEn),
      difficulty: "beginner",
      tags: [],
      variables,
      formula: assignment.rhs,
      output: { symbol: outputSymbol, unit: "", precision: 2 },
      defaultResult: result,
    };
  } catch {
    return null;
  }
}

// ── Harvest prisma batches ──

const PRISMA_DISCIPLINE = {
  "electrical-batch1": "electrical", "electrical-batch2": "electrical", "electrical-batch3": "electrical",
  "electrical-ups-battery": "electrical", "mechanical-batch1": "mechanical", "mechanical-batch2": "mechanical",
  "civil-batch1": "civil", "civil-batch2": "civil", "chemical-batch1": "chemical", "mathematics-batch1": "mathematics",
};

let prismaTotal = 0;
for (const fileName of fs.readdirSync(PRISMA).filter((name) => name.endsWith(".ts")).sort()) {
  const batchKey = fileName.replace(".ts", "");
  const literals = extractArrayLiterals(path.join(PRISMA, fileName));
  for (const [constName, literalText] of Object.entries(literals)) {
    const entries = await evalLiteral(literalText, `prisma-${batchKey}-${constName}`);
    if (!Array.isArray(entries)) continue;
    for (const entry of entries) {
      prismaTotal += 1;
      const record = normalizePrismaEquation(entry, PRISMA_DISCIPLINE[batchKey] ?? "mathematics");
      if (record) pushRecord(record, "prisma-equations");
      else rejected.push(`${batchKey}: ${entry?.equation_id ?? "?"} — ${entry?.equation}`);
    }
  }
}

// ── Harvest full-calculator supplements ──

const FC_DISCIPLINE = {
  "math": "mathematics", "stats": "mathematics", "vector": "mathematics",
  "physics": "mechanical", "mechanical": "mechanical", "civil": "civil",
  "electrical": "electrical", "chemistry": "chemical",
};

let fcTotal = 0;
for (const fileName of fs.readdirSync(FULLCALC).filter((name) => name.endsWith(".ts") && name !== "index.ts").sort()) {
  const base = fileName.replace(".ts", "");
  const literals = extractArrayLiterals(path.join(FULLCALC, fileName));
  for (const [, literalText] of Object.entries(literals)) {
    const categoryMap = await evalLiteral(literalText, `fc-${base}`);
    for (const [subCategory, entries] of Object.entries(categoryMap ?? {})) {
      if (!Array.isArray(entries)) continue;
      for (const entry of entries) {
        fcTotal += 1;
        const record = normalizeFullCalcEquation(entry?.name ?? "", subCategory, entry, FC_DISCIPLINE[base] ?? "mathematics");
        if (record) pushRecord(record, "full-calculator");
        else rejected.push(`fc/${base}: ${entry?.name ?? "?"} — ${entry?.equation}`);
      }
    }
  }
}

// ── Write discipline packs ──

fs.mkdirSync(OUT, { recursive: true });
const report = [];
for (const [discipline, equations] of Object.entries(disciplines)) {
  if (equations.length === 0) continue;
  const categories = [...new Set(equations.map((equation) => equation.category))].sort();
  const pack = { discipline, total: equations.length, categories, equations };
  fs.writeFileSync(path.join(OUT, `${discipline}.json`), JSON.stringify(pack, null, 2) + "\n", "utf8");
  report.push(`${discipline.padEnd(12)} equations=${String(equations.length).padStart(3)} categories=${categories.length}`);
}

const grandTotal = Object.values(disciplines).reduce((sum, list) => sum + list.length, 0);
console.log("── ENG-EQUATIONS harvest report ──");
for (const line of report) console.log(line);
console.log(`prisma scanned=${prismaTotal}  full-calc scanned=${fcTotal}  kept=${grandTotal}  rejected=${rejected.length}`);
if (grandTotal < 100) throw new Error(`Only ${grandTotal} equations harvested — need ≥100`);
console.log("── rejected samples (up to 10) ──");
for (const line of rejected.slice(0, 10)) console.log("  ", line.slice(0, 140));
console.log("All discipline packs written & every kept equation solved via the safe evaluator.");
