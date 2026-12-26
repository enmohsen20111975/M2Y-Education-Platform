"use client";

import { useMemo, useState } from "react";
import {
  MATH_FUNCTIONS, mathFnValue, derivativeScan, numericalDerivative, riemannEngine,
  vectorsEngine, trigEngine, trigCurveSamples,
} from "@/domains/school/interactive-suite/engines-math";
import type { MathFnId, RiemannMethod } from "@/domains/school/interactive-suite/engines-math";
import { SimFrame, SimSlider, SimToggle, Readout } from "./sim-shell";

const W = 360, H = 160;

/** 7) DerivativesSimulator — tangent slope at a moving point. */
export function DerivativesSim() {
  const [fnId, setFnId] = useState<MathFnId>("poly");
  const [point, setPoint] = useState(2);
  const out = useMemo(() => {
    const scan = derivativeScan(fnId, -4, 4, 60);
    const f = numericalDerivative(fnId, point);
    return { scan, slope: f };
  }, [fnId, point]);
  const toSvg = (x: number, y: number) => ({ cx: W / 2 + x * 36, cy: H / 2 - y * 14 });
  const pt = toSvg(point, Math.max(-9, Math.min(9, out.slope * 1)));
  return (
    <SimFrame titleAr="محاكي المشتقات — المماس والميل اللحظي" titleEn="Derivatives: tangent slope"
      noteAr="المشتقة ميل المماس = معدل التغير اللحظي. حرّك النقطة على المنحنى ولاحظ إشارة الميل: موجبة على التزايد وسالبة على التناقص وصفرًا عند القمم والوديان."
      visual={(
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full text-foreground" aria-hidden="true">
          <line x1="0" y1={H / 2} x2={W} y2={H / 2} className="stroke-muted-foreground" strokeDasharray="4 3" />
          <line x1={W / 2} y1="0" x2={W / 2} y2={H} className="stroke-muted-foreground" strokeDasharray="4 3" />
          <path d={out.scan.map((p, i) => `${i === 0 ? "M" : "L"} ${toSvg(p.x, Math.max(-9, Math.min(9, p.f))).cx} ${toSvg(p.x, Math.max(-9, Math.min(9, p.f))).cy}`).join(" ")} className="stroke-primary" fill="none" strokeWidth="2" />
          <line x1={pt.cx - 60} y1={pt.cy - out.slope * 14} x2={pt.cx + 60} y2={pt.cy + out.slope * 14} className="stroke-amber-500" strokeWidth="2" />
          <circle cx={pt.cx} cy={pt.cy} r="5" className="fill-rose-500 text-rose-500" />
          <text x="8" y="16" fontSize="11" className="fill-current opacity-80">f′({point.toFixed(1)}) = {out.slope.toFixed(2)}</text>
        </svg>
      )}
      controls={(
        <>
          <SimToggle label="الدالة" value={fnId} onChange={(id) => setFnId(id as MathFnId)} options={MATH_FUNCTIONS.map((fn) => ({ id: fn.id, label: fn.labelAr }))} />
          <SimSlider label="موضع النقطة x" unit="" min={-4} max={4} step={0.1} value={point} onChange={setPoint} />
          <Readout items={[
            { label: "المشتقة f′(x)", value: out.slope.toFixed(3), accent: true },
            { label: "السلوك", value: out.slope > 0.01 ? "تزايد" : out.slope < -0.01 ? "تناقص" : "قيمة قصوى محتملة" },
          ]} />
        </>
      )}
    />
  );
}

/** 8) AreaUnderCurveSimulator — Riemann sums converge to the integral. */
export function AreaUnderCurveSim() {
  const [fnId, setFnId] = useState<MathFnId>("parabola");
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(3);
  const [rectangles, setRectangles] = useState(10);
  const [method, setMethod] = useState<RiemannMethod>("midpoint");
  const out = useMemo(() => riemannEngine({ fnId, from, to, rectangles, method }), [fnId, from, to, rectangles, method]);
  const domain = Math.max(0.001, to - from);
  const toSvg = (x: number, y: number) => ({ cx: 20 + ((x - from) / domain) * 320, cy: H - 20 - Math.max(-8, Math.min(8, y)) * 12 });
  return (
    <SimFrame titleAr="محاكي المساحة تحت المنحنى — مجاميع ريمان" titleEn="Area under curve: Riemann sums"
      noteAr="التكامل المحدد = حد مجموع مساحات المستطيلات عندما يؤول عددُها للانهاية. جرّب الطرق الأربع ولاحظ أيها يلتصق بالمنحنى أسرع."
      visual={(
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full text-foreground" aria-hidden="true">
          <line x1="0" y1={H - 20} x2={W} y2={H - 20} className="stroke-muted-foreground" />
          {out.bars.map((bar, index) => {
            const p1 = toSvg(bar.x1, bar.height);
            const p2 = toSvg(bar.x2, 0);
            return (<rect key={index} x={p1.cx} y={p1.cy} width={Math.max(1, p2.cx - p1.cx)} height={Math.max(0, H - 20 - p1.cy)} className="fill-primary/20 stroke-primary" strokeWidth="1" />);
          })}
          <path d={Array.from({ length: 61 }, (_, i) => {
            const x = from + (domain * i) / 60;
            const p = toSvg(x, Math.max(-8, Math.min(8, mathFnValue(fnId, x))));
            return `${i === 0 ? "M" : "L"} ${p.cx} ${p.cy}`;
          }).join(" ")} className="stroke-rose-500" fill="none" strokeWidth="2" />
          <text x="8" y="16" fontSize="11" className="fill-current opacity-80">المساحة ≈ {out.area.toFixed(3)}</text>
        </svg>
      )}
      controls={(
        <>
          <SimToggle label="الدالة" value={fnId} onChange={(id) => setFnId(id as MathFnId)} options={MATH_FUNCTIONS.slice(0, 4).map((fn) => ({ id: fn.id, label: fn.labelAr }))} />
          <SimToggle label="طريقة التقريب" value={method} onChange={(id) => setMethod(id as RiemannMethod)} options={[
            { id: "left", label: "يسار" }, { id: "right", label: "يمين" }, { id: "midpoint", label: "منتصف" }, { id: "trapezoid", label: "شبه منحرف" },
          ]} />
          <SimSlider label="من x" unit="" min={-4} max={3} step={0.5} value={from} onChange={setFrom} />
          <SimSlider label="إلى x" unit="" min={-3} max={4} step={0.5} value={to} onChange={setTo} />
          <SimSlider label="عدد المستطيلات" unit="" min={2} max={120} value={rectangles} onChange={setRectangles} />
          <Readout items={[{ label: "المساحة التقريبية", value: out.area.toFixed(4), accent: true }, { label: "عرض المستطيل", value: (domain / rectangles).toFixed(3) }]} />
        </>
      )}
    />
  );
}
/** 9) VectorsSimulator — components, resultant & dot product. */
export function VectorsSim() {
  const [magA, setMagA] = useState(8);
  const [angleA, setAngleA] = useState(30);
  const [magB, setMagB] = useState(6);
  const [angleB, setAngleB] = useState(110);
  const out = useMemo(() => vectorsEngine({ magnitudeA: magA, angleADeg: angleA, magnitudeB: magB, angleBDeg: angleB }), [magA, angleA, magB, angleB]);
  const scale = 9;
  const cx = 180, cy = 90;
  const toSvg = (x: number, y: number) => ({ ex: cx + x * scale, ey: cy - y * scale });
  const a = toSvg(out.aComponents.x, out.aComponents.y);
  const b = toSvg(out.bComponents.x, out.bComponents.y);
  const r = toSvg(out.resultant.x, out.resultant.y);
  return (
    <SimFrame titleAr="محاكي المتجهات — المركبات والمحصلة والجداء القياسي" titleEn="Vectors: components & resultant"
      noteAr="أي متجه يتحلل إلى مركبتين: الأفقية بالجيب تمام والرأسية بالجيب — والمحصلة تجمع المركبات لا المقدارات. الجداء القياسي يكشف التعامد عندما يساوي صفرًا."
      visual={(
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full text-foreground" aria-hidden="true">
          <line x1="0" y1={cy} x2={W} y2={cy} className="stroke-muted-foreground" strokeDasharray="4 3" />
          <line x1={cx} y1="0" x2={cx} y2={H} className="stroke-muted-foreground" strokeDasharray="4 3" />
          <line x1={cx} y1={cy} x2={a.ex} y2={a.ey} className="stroke-sky-500" strokeWidth="3" />
          <line x1={cx} y1={cy} x2={b.ex} y2={b.ey} className="stroke-violet-500" strokeWidth="3" />
          <line x1={cx} y1={cy} x2={r.ex} y2={r.ey} className="stroke-rose-500" strokeWidth="3.5" strokeDasharray="7 4" />
          <text x="8" y="16" fontSize="11" className="fill-current opacity-80">R = {out.resultantMag.toFixed(2)} بزاوية {out.resultantAngleDeg.toFixed(1)}°</text>
          <text x="8" y="30" fontSize="10" className="fill-current opacity-70">A·B = {out.dotProduct.toFixed(2)}</text>
        </svg>
      )}
      controls={(
        <>
          <SimSlider label="مقدار المتجه A" unit="وحدة" min={0} max={12} step={0.5} value={magA} onChange={setMagA} />
          <SimSlider label="زاوية A" unit="°" min={0} max={360} value={angleA} onChange={setAngleA} />
          <SimSlider label="مقدار المتجه B" unit="وحدة" min={0} max={12} step={0.5} value={magB} onChange={setMagB} />
          <SimSlider label="زاوية B" unit="°" min={0} max={360} value={angleB} onChange={setAngleB} />
          <Readout items={[
            { label: "محصلة R", value: out.resultantMag.toFixed(2), accent: true },
            { label: "زاوية R", value: `${out.resultantAngleDeg.toFixed(1)}°` },
            { label: "Aₓ + Bₓ", value: (out.aComponents.x + out.bComponents.x).toFixed(2) },
            { label: "Aᵧ + Bᵧ", value: (out.aComponents.y + out.bComponents.y).toFixed(2) },
            { label: "الجداء القياسي", value: out.dotProduct.toFixed(2) },
          ]} />
        </>
      )}
    />
  );
}

/** 10) TrigFunctionsSimulator — unit circle + sin/cos curves. */
export function TrigFunctionsSim() {
  const [angle, setAngle] = useState(60);
  const out = useMemo(() => trigEngine({ angleDeg: angle }), [angle]);
  const curve = useMemo(() => trigCurveSamples(2), []);
  const cx = 80, cy = 80, r = 52;
  const px = cx + r * out.cos, py = cy - r * out.sin;
  return (
    <SimFrame titleAr="محاكي حساب المثلثات — دائرة الوحدة والمنحنيات" titleEn="Trig functions: unit circle"
      noteAr="دائرة الوحدة تعمّم الدوال لكل الزوايا: إحداثيا نقطة النهاية هما (جتا، جا) والإشارة تتبع الربع. شاهد القيم تتنقل بين الموجب والسالب مع الدوران."
      visual={(
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full text-foreground" aria-hidden="true">
          <circle cx={cx} cy={cy} r={r} className="stroke-sky-500" fill="none" strokeWidth="2" />
          <line x1={cx - r - 10} y1={cy} x2={cx + r + 10} y2={cy} className="stroke-muted-foreground" strokeDasharray="4 3" />
          <line x1={cx} y1={cy - r - 10} x2={cx} y2={cy + r + 10} className="stroke-muted-foreground" strokeDasharray="4 3" />
          <line x1={cx} y1={cy} x2={px} y2={py} className="stroke-primary" strokeWidth="2.5" />
          <circle cx={px} cy={py} r="5" className="fill-rose-500 text-rose-500" />
          <path d={curve.map((p, i) => `${i === 0 ? "M" : "L"} ${170 + (p.x / 720) * 180} ${H / 2 - p.sin * 45}`).join(" ")} className="stroke-violet-500" fill="none" strokeWidth="1.6" />
          <path d={curve.map((p, i) => `${i === 0 ? "M" : "L"} ${170 + (p.x / 720) * 180} ${H / 2 - p.cos * 45}`).join(" ")} className="stroke-amber-500" fill="none" strokeWidth="1.6" />
          <line x1="170" y1={H / 2} x2="350" y2={H / 2} className="stroke-muted-foreground" strokeDasharray="3 3" />
          <text x="8" y="14" fontSize="10" className="fill-current opacity-80">{out.quadrantAr}</text>
        </svg>
      )}
      controls={(
        <>
          <SimSlider label="الزاوية θ" unit="°" min={0} max={360} value={angle} onChange={setAngle} />
          <Readout items={[
            { label: "جا θ", value: out.sin.toFixed(4), accent: true },
            { label: "جتا θ", value: out.cos.toFixed(4), accent: true },
            { label: "ظا θ", value: out.tan === null ? "غير معرف" : out.tan.toFixed(4) },
            { label: "θ بالراديان", value: out.angleRad.toFixed(3) },
            { label: "الزاوية المرجعية", value: `${out.referenceDeg}°` },
          ]} />
        </>
      )}
    />
  );
}
