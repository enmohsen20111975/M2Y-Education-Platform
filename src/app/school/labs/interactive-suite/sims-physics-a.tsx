"use client";

import { useMemo, useState } from "react";
import { magnetismEngine, opticsEngine, frictionEngine, FRICTION_SURFACES } from "@/domains/school/interactive-suite/engines-physics";
import type { OpticElement } from "@/domains/school/interactive-suite/engines-physics";
import { SimFrame, SimSlider, SimToggle, Readout } from "./sim-shell";

const SCI = (value: number, digits = 2) => {
  if (value === 0) return "0";
  const exp = Math.floor(Math.log10(Math.abs(value)));
  if (exp >= -2 && exp <= 3) return value.toFixed(digits);
  return `${(value / 10 ** exp).toFixed(digits)}×10^${exp}`;
};

/** 1) MagnetismSimulator — field of a wire/coil & force on a conductor. */
export function MagnetismSim() {
  const [current, setCurrent] = useState(5);
  const [distance, setDistance] = useState(10);
  const [turns, setTurns] = useState(20);
  const [angle, setAngle] = useState(90);
  const out = useMemo(() => magnetismEngine({ currentA: current, distanceM: distance / 100, coilTurns: turns, angleDeg: angle }), [current, distance, turns, angle]);
  const wireY = 30 + Math.min(70, distance * 0.6);
  return (
    <SimFrame titleAr="محاكي المغناطيسية — مجال سلك ووشيعة والقوة على ناقل" titleEn="Magnetism: wire & coil field, force on conductor"
      noteAr="قاعدة اليد اليمنى: الإبهام مع التيار والأصابع مع خطوط المجال. قلّب زاوية الوضعية ولاحظ القوة F = BIL·sinθ تنعدم عند التوازي مع المجال."
      visual={(
        <svg viewBox="0 0 360 160" className="h-auto w-full text-foreground" aria-hidden="true">
          <circle cx="180" cy="80" r="9" className="fill-primary text-primary" />
          <text x="180" y="84" fontSize="9" textAnchor="middle" fill="white">I⊙</text>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const r1 = 18, r2 = 18 + 14 + out.fieldLines[deg / 45].strength * 80;
            return (<line key={deg} x1={180 + r1 * Math.cos(rad)} y1={80 + r1 * Math.sin(rad)} x2={180 + r2 * Math.cos(rad)} y2={80 + r2 * Math.sin(rad)} stroke="currentColor" className="stroke-emerald-500" strokeDasharray="4 3" strokeWidth="1.5" />);
          })}
          <rect x="0" y={wireY} width="360" height="3" className="fill-amber-500 text-amber-500" />
          <text x="8" y={wireY - 5} fontSize="9" className="fill-current opacity-70">سلك ناقل (B = μ₀I/2πr)</text>
        </svg>
      )}
      controls={(
        <>
          <SimSlider label="تيار السلك I" unit="أ" min={0} max={20} value={current} onChange={setCurrent} />
          <SimSlider label="المسافة r من السلك" unit="سم" min={2} max={40} value={distance} onChange={setDistance} />
          <SimSlider label="لفات الوشيعة N" unit="" min={1} max={60} value={turns} onChange={setTurns} />
          <SimSlider label="زاوية الوضعية مع المجال θ" unit="°" min={0} max={180} value={angle} onChange={setAngle} />
          <Readout items={[
            { label: "مجال السلك B", value: `${SCI(out.wireFieldT, 2)} T` },
            { label: "مجال الوشيعة B", value: `${SCI(out.coilFieldT, 2)} T` },
            { label: "القوة F = BIL sinθ", value: `${SCI(out.forcePerMeter, 2)} N/m`, accent: true },
          ]} />
        </>
      )}
    />
  );
}

/** 2) OpticsSimulator — thin lens/mirror image formation. */
export function OpticsSim() {
  const [element, setElement] = useState<OpticElement>("convex-lens");
  const [focal, setFocal] = useState(15);
  const [objDist, setObjDist] = useState(30);
  const [objHeight, setObjHeight] = useState(18);
  const out = useMemo(() => opticsEngine({ element, focalLengthCm: focal, objectDistanceCm: objDist, objectHeightCm: objHeight }), [element, focal, objDist, objHeight]);
  const axis = 80, opticX = 180;
  const scale = 3;
  const imgX = out.imageDistanceCm !== null ? opticX + out.imageDistanceCm * scale * 0.6 : null;
  const imgY = axis + Math.max(-60, Math.min(60, out.imageHeightCm * scale));
  return (
    <SimFrame titleAr="محاكي البصريات — العدسات والمرايا" titleEn="Optics: thin lens & mirror imaging"
      noteAr="المعادلة البصرية 1/f = 1/د₁ + 1/د₂ والتكبير م = −د₂/د₁. قرّب الجسم من البؤرة ولاحظ انقلاب نوع الصورة من حقيقية إلى وهمية."
      visual={(
        <svg viewBox="0 0 360 160" className="h-auto w-full text-foreground" aria-hidden="true">
          <line x1="10" y1={axis} x2="350" y2={axis} stroke="currentColor" className="stroke-muted-foreground" strokeDasharray="4 3" />
          <ellipse cx={opticX} cy={axis} rx="8" ry="34" className={element === "convex-lens" ? "fill-sky-500/30 stroke-sky-500" : "fill-amber-500/30 stroke-amber-500"} fillOpacity={element.includes("mirror") ? 0 : undefined} />
          {element.includes("mirror") ? (<path d={element === "concave-mirror" ? `M ${opticX} ${axis - 34} Q ${opticX - 12} ${axis} ${opticX} ${axis + 34}` : `M ${opticX} ${axis - 34} Q ${opticX + 12} ${axis} ${opticX} ${axis + 34}`} className="stroke-sky-500" fill="none" strokeWidth="3" />) : null}
          <line x1={opticX - objDist * scale * 0.6} y1={axis} x2={opticX - objDist * scale * 0.6} y2={axis - objHeight * scale} className="stroke-rose-500" strokeWidth="3" />
          <polygon points={`${opticX - objDist * scale * 0.6},${axis - objHeight * scale} ${opticX - objDist * scale * 0.6 - 5},${axis - objHeight * scale + 8} ${opticX - objDist * scale * 0.6 + 5},${axis - objHeight * scale + 8}`} className="fill-rose-500" />
          {out.rays.map((ray, index) => (<line key={index} x1={opticX - objDist * scale * 0.6} y1={axis - objHeight * scale} x2={ray.x2} y2={axis - (index === 0 ? 60 : index === 1 ? 0 : 60)} stroke="currentColor" className="stroke-amber-500" strokeDasharray={out.imageDistanceCm !== null && out.imageDistanceCm < 0 ? "4 3" : undefined} opacity={index === 2 ? 0.5 : 1} />))}
          {imgX !== null ? (<line x1={imgX} y1={axis} x2={imgX} y2={imgY} className={out.magnification < 0 ? "stroke-emerald-500" : "stroke-emerald-500"} strokeWidth="3" strokeDasharray={out.imageDistanceCm !== null && out.imageDistanceCm < 0 ? "4 3" : undefined} />) : null}
          <text x="6" y="14" fontSize="10" className="fill-current opacity-70">{out.imageTypeAr}</text>
        </svg>
      )}
      controls={(
        <>
          <SimToggle label="العنصر البصري" value={element} onChange={(id) => setElement(id as OpticElement)} options={[
            { id: "convex-lens", label: "عدسة مقعرة (مجمّعة)" }, { id: "concave-lens", label: "عدسة محدبة" },
            { id: "concave-mirror", label: "مرآة مقعرة" }, { id: "convex-mirror", label: "مرآة محدبة" },
          ]} />
          <SimSlider label="البعد البؤري f" unit="سم" min={5} max={40} value={focal} onChange={setFocal} />
          <SimSlider label="بعد الجسم د₁" unit="سم" min={6} max={90} value={objDist} onChange={setObjDist} />
          <SimSlider label="ارتفاع الجسم" unit="سم" min={5} max={30} value={objHeight} onChange={setObjHeight} />
          <Readout items={[
            { label: "بعد الصورة د₂", value: out.imageDistanceCm === null ? "∞ / لا صورة" : `${out.imageDistanceCm.toFixed(1)} سم` },
            { label: "التكبير م", value: out.magnification.toFixed(2) },
            { label: "نوع الصورة", value: out.imageTypeAr, accent: true },
          ]} />
        </>
      )}
    />
  );
}

/** 3) FrictionSimulator — static/kinetic friction with incline. */
export function FrictionSim() {
  const [surfaceId, setSurfaceId] = useState("wood");
  const [mass, setMass] = useState(10);
  const [force, setForce] = useState(30);
  const [incline, setIncline] = useState(0);
  const out = useMemo(() => frictionEngine({ surfaceId, massKg: mass, appliedForceN: force, inclineDeg: incline }), [surfaceId, mass, force, incline]);
  const inclineRad = (incline * Math.PI) / 180;
  const blockX = 40 + Math.min(70, 30 * (out.acceleration > 0 ? 1 : 0.3));
  return (
    <SimFrame titleAr="محاكي الاحتكاك — ساكن وحركي على مستوٍ مائل" titleEn="Friction: static vs kinetic on an incline"
      noteAr="الاحتكاك السكوني يوازن حتى الحد الأقصى μₛ·N ثم يبدأ الانزلاق — بعد ذلك الاحتكاك الحركي μₖ·N ثابت يعاكس الحركة. زاوية الانزلاق: tan λ = μₛ."
      visual={(
        <svg viewBox="0 0 360 160" className="h-auto w-full text-foreground" aria-hidden="true">
          <path d={incline > 0 ? `M 20 140 L 340 140 L 340 ${140 - 100 * Math.tan(inclineRad)}` : "M 20 140 L 340 140 L 340 115 L 20 115 Z"} className="fill-muted stroke-muted-foreground" strokeWidth="2" />
          <g transform={incline > 0 ? `rotate(${-incline} ${blockX} ${135 - Math.sin(inclineRad) * 18})` : undefined}>
            <rect x={blockX} y={incline > 0 ? 118 : 96} width="42" height="24" rx="3" className="fill-primary/25 stroke-primary" />
          </g>
          <line x1={blockX + 46} y1={incline > 0 ? 126 : 108} x2={blockX + 46 + Math.min(90, force)} y2={incline > 0 ? 126 : 108} className="stroke-rose-500" strokeWidth="3" />
          <polygon points={`${blockX + 46 + Math.min(90, force)},${incline > 0 ? 126 : 108} ${blockX + 38 + Math.min(90, force)},${(incline > 0 ? 126 : 108) - 5} ${blockX + 38 + Math.min(90, force)},${(incline > 0 ? 126 : 108) + 5}`} className="fill-rose-500" />
          <text x="8" y="18" fontSize="10" className="fill-current opacity-80">{out.stateAr}</text>
          <text x="8" y={150} fontSize="10" className="fill-current opacity-70">fₛ ≤ μₛN · fₖ = μₖN</text>
        </svg>
      )}
      controls={(
        <>
          <SimToggle label="نوع السطح" value={surfaceId} onChange={setSurfaceId} options={FRICTION_SURFACES.map((surface) => ({ id: surface.id, label: surface.labelAr }))} />
          <SimSlider label="الكتلة m" unit="كجم" min={1} max={50} value={mass} onChange={setMass} />
          <SimSlider label="القوة المبذولة F" unit="نيوتن" min={0} max={200} value={force} onChange={setForce} />
          <SimSlider label="زاوية الميل θ" unit="°" min={0} max={45} value={incline} onChange={setIncline} />
          <Readout items={[
            { label: "رد الفعل N", value: `${out.normalForceN.toFixed(1)} ن` },
            { label: "حد الاحتكاك السكوني", value: `${out.maxStaticN.toFixed(1)} ن` },
            { label: "الاحتكاك الحركي", value: `${out.kineticN.toFixed(1)} ن` },
            { label: "المحصلة", value: `${out.netForceN.toFixed(1)} ن`, accent: true },
            { label: "التسارع", value: `${out.acceleration.toFixed(2)} م/ث²`, accent: true },
          ]} />
        </>
      )}
    />
  );
}
