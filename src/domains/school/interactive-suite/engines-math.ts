/**
 * Interactive Suite — deterministic math engines (S3-FOX Part 3).
 * Ported & cleaned from staging (Derivatives, AreaUnderCurve, Vectors, TrigFunctions).
 */
export type MathFnId = "poly" | "sine" | "parabola" | "exp" | "reciprocal";
export interface MathFnMeta { id: MathFnId; labelAr: string; labelEn: string; latex: string }
export const MATH_FUNCTIONS: MathFnMeta[] = [
  { id: "poly", labelAr: "متعدد حدود", labelEn: "Polynomial", latex: "f(x) = 0.5x^3 - 4x^2 + 2x" },
  { id: "sine", labelAr: "جيبية", labelEn: "Sine", latex: "f(x) = 3\\sin(x)" },
  { id: "parabola", labelAr: "قطع مكافئ", labelEn: "Parabola", latex: "f(x) = x^2 - 3x" },
  { id: "exp", labelAr: "أسية", labelEn: "Exponential", latex: "f(x) = e^{0.5x}" },
  { id: "reciprocal", labelAr: "مقلوب", labelEn: "Reciprocal", latex: "f(x) = \\frac{6}{x}" },
];

export function mathFnValue(id: MathFnId, x: number): number {
  switch (id) {
    case "poly": return 0.5 * x * x * x - 4 * x * x + 2 * x;
    case "sine": return 3 * Math.sin(x);
    case "parabola": return x * x - 3 * x;
    case "exp": return Math.exp(0.5 * x);
    case "reciprocal": return Math.abs(x) < 1e-6 ? NaN : 6 / x;
  }
}
/** Numerical derivative (central difference, h → 0). */
export function numericalDerivative(id: MathFnId, x: number, h = 0.001): number {
  return (mathFnValue(id, x + h) - mathFnValue(id, x - h)) / (2 * h);
}
export interface DerivativePoint { x: number; f: number; slope: number }
export function derivativeScan(id: MathFnId, from: number, to: number, steps = 40): DerivativePoint[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / steps;
    return { x, f: mathFnValue(id, x), slope: numericalDerivative(id, x) };
  });
}

// ─── Area under curve (Riemann sums) ───
export type RiemannMethod = "left" | "right" | "midpoint" | "trapezoid";
export interface RiemannInput { fnId: MathFnId; from: number; to: number; rectangles: number; method: RiemannMethod }
export interface RiemannOutput {
  area: number; exactAreaHintAr: string;
  bars: Array<{ x1: number; x2: number; height: number }>;
}
export function riemannEngine({ fnId, from, to, rectangles, method }: RiemannInput): RiemannOutput {
  const n = Math.max(1, Math.min(200, Math.round(rectangles)));
  const dx = (to - from) / n;
  let area = 0;
  const bars: Array<{ x1: number; x2: number; height: number }> = [];
  for (let i = 0; i < n; i++) {
    const x1 = from + i * dx;
    const x2 = x1 + dx;
    let height: number;
    if (method === "left") height = mathFnValue(fnId, x1);
    else if (method === "right") height = mathFnValue(fnId, x2);
    else if (method === "midpoint") height = mathFnValue(fnId, (x1 + x2) / 2);
    else height = (mathFnValue(fnId, x1) + mathFnValue(fnId, x2)) / 2;
    if (!Number.isFinite(height)) height = 0;
    area += height * dx;
    bars.push({ x1, x2, height });
  }
  return { area, exactAreaHintAr: "زد عدد المستطيلات لتقترب القيمة من التكامل الدقيق", bars };
}

// ─── Vectors ───
export interface Vector2 { x: number; y: number }
export interface VectorsInput { magnitudeA: number; angleADeg: number; magnitudeB: number; angleBDeg: number }
export interface VectorsOutput {
  aComponents: Vector2; bComponents: Vector2; resultant: Vector2;
  resultantMag: number; resultantAngleDeg: number; dotProduct: number;
}
export function vectorsEngine({ magnitudeA, angleADeg, magnitudeB, angleBDeg }: VectorsInput): VectorsOutput {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const aComponents: Vector2 = { x: magnitudeA * Math.cos(toRad(angleADeg)), y: magnitudeA * Math.sin(toRad(angleADeg)) };
  const bComponents: Vector2 = { x: magnitudeB * Math.cos(toRad(angleBDeg)), y: magnitudeB * Math.sin(toRad(angleBDeg)) };
  const resultant: Vector2 = { x: aComponents.x + bComponents.x, y: aComponents.y + bComponents.y };
  const resultantMag = Math.hypot(resultant.x, resultant.y);
  const resultantAngleDeg = (Math.atan2(resultant.y, resultant.x) * 180) / Math.PI;
  const dotProduct = aComponents.x * bComponents.x + aComponents.y * bComponents.y;
  return { aComponents, bComponents, resultant, resultantMag, resultantAngleDeg, dotProduct };
}

// ─── Trig functions & unit circle ───
export interface TrigState { angleDeg: number }
export interface TrigOutput {
  angleDeg: number; angleRad: number;
  sin: number; cos: number; tan: number | null;
  quadrantAr: string; referenceDeg: number;
}
export function trigEngine({ angleDeg }: TrigState): TrigOutput {
  const rad = (angleDeg * Math.PI) / 180;
  const sin = Math.sin(rad);
  const cos = Math.cos(rad);
  const tan = Math.abs(cos) < 1e-12 ? null : sin / cos;
  const normalized = ((angleDeg % 360) + 360) % 360;
  const quadrantAr =
    normalized === 0 || normalized === 90 || normalized === 180 || normalized === 270
      ? "على المحور"
      : normalized < 90 ? "الربع الأول — كل الدوال موجبة"
      : normalized < 180 ? "الربع الثاني — جا موجبة فقط"
      : normalized < 270 ? "الربع الثالث — جتا و ظا موجبتان"
      : "الربع الرابع — جا موجبة فقط";
  const referenceDeg = normalized <= 90 ? normalized : normalized <= 180 ? 180 - normalized : normalized <= 270 ? normalized - 180 : 360 - normalized;
  return { angleDeg, angleRad: rad, sin, cos, tan, quadrantAr, referenceDeg };
}
export function trigCurveSamples(waves: number = 2, points = 72): Array<{ x: number; sin: number; cos: number }> {
  return Array.from({ length: points + 1 }, (_, i) => {
    const x = (waves * 360 * i) / points;
    const rad = (x * Math.PI) / 180;
    return { x, sin: Math.sin(rad), cos: Math.cos(rad) };
  });
}
