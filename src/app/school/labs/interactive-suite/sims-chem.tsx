"use client";

import { useMemo, useState } from "react";
import { ELEMENTS_36, elementBySymbol, shellOccupancy, acidsBasesEngine, equilibriumEngine } from "@/domains/school/interactive-suite/engines-chembio";
import { SimFrame, SimSlider, SimToggle, Readout } from "./sim-shell";

/** 11) PeriodicTableSimulator — element explorer (Grade-10 scope). */
export function PeriodicTableSim() {
  const [symbol, setSymbol] = useState("Na");
  const element = elementBySymbol(symbol);
  const shells = element ? shellOccupancy(element.z) : [];
  return (
    <SimFrame titleAr="محاكي الجدول الدوري — مستكشف العناصر" titleEn="Periodic table explorer"
      noteAr="اختر عنصرًا ولاحظ رقمه الذري ووزنه ومجموعته ودوره وتوزيع الإلكترونات على المستويات — العناصر في المجموعة نفسها تتشابه كيميائيًا لأن إلكترونات المستوى الأخير متساوية."
      visual={(
        <svg viewBox="0 0 360 160" className="h-auto w-full text-foreground" aria-hidden="true">
          <ellipse cx="180" cy="80" rx="46" ry="46" className="stroke-muted-foreground" fill="none" strokeDasharray="3 3" />
          <ellipse cx="180" cy="80" rx="66" ry="66" className="stroke-muted-foreground" fill="none" strokeDasharray="3 3" />
          <ellipse cx="180" cy="80" rx="70" ry="18" className="stroke-muted-foreground" fill="none" strokeDasharray="3 3" transform="rotate(-24 180 80)" />
          <circle cx="180" cy="80" r="14" className="fill-primary/25 stroke-primary" />
          <text x="180" y="84" fontSize="11" textAnchor="middle" className="fill-current font-bold">{element?.symbol ?? "?"}</text>
          {shells.map((count, shellIndex) => {
            const radius = shellIndex === 0 ? 46 : shellIndex === 1 ? 66 : 70;
            return Array.from({ length: count }, (_, k) => {
              const angle = (2 * Math.PI * k) / count + shellIndex * 0.6;
              const rx = 180 + radius * Math.cos(angle);
              const ry = 80 + (shellIndex === 2 ? radius * 0.28 : radius) * Math.sin(angle);
              return (<circle key={`${shellIndex}-${k}`} cx={rx} cy={ry} r="3.4" className="fill-sky-500 text-sky-500" />);
            });
          })}
          <text x="10" y="150" fontSize="10" className="fill-current opacity-80">المستويات: {shells.join("، ")}</text>
        </svg>
      )}
      controls={(
        <>
          <SimToggle label="اختر عنصرًا" value={symbol} onChange={setSymbol} options={ELEMENTS_36.slice(0, 12).map((entry) => ({ id: entry.symbol, label: entry.symbol }))} />
          <SimToggle label="المزيد" value={symbol} onChange={setSymbol} options={ELEMENTS_36.slice(12).map((entry) => ({ id: entry.symbol, label: entry.symbol }))} />
          <Readout items={[
            { label: "العدد الذري Z", value: String(element?.z ?? "—"), accent: true },
            { label: "الوزن الذري", value: String(element?.mass ?? "—") },
            { label: "الاسم", value: element?.nameAr ?? "—" },
            { label: "المجموعة", value: String(element?.group ?? "—") },
            { label: "الدور", value: String(element?.period ?? "—") },
            { label: "النوع", value: element?.categoryAr ?? "—" },
          ]} />
        </>
      )}
    />
  );
}

/** 12) AcidsBasesSimulator — neutralization & live pH. */
export function AcidsBasesSim() {
  const [acidM, setAcidM] = useState(0.1);
  const [acidV, setAcidV] = useState(50);
  const [baseM, setBaseM] = useState(0.1);
  const [baseV, setBaseV] = useState(50);
  const out = useMemo(() => acidsBasesEngine({ acidConcentrationM: acidM, acidVolumeMl: acidV, baseConcentrationM: baseM, baseVolumeMl: baseV }), [acidM, acidV, baseM, baseV]);
  const phColor = out.ph < 6.9 ? "#ef4444" : out.ph > 7.1 ? "#3b82f6" : "#10b981";
  return (
    <SimFrame titleAr="محاكي الحمضيات والقواعد — التعادل وقياس pH" titleEn="Acids & bases: neutralization"
      noteAr="حمض + قاعدة → ملح + ماء. pH = −log[H⁺] فكل خطوة على المقياس تعني عشرة أضعاف الحموضة — نقطة التعادل عندما تتساوى عدد مولات H⁺ و OH⁻."
      visual={(
        <svg viewBox="0 0 360 160" className="h-auto w-full text-foreground" aria-hidden="true">
          <rect x="40" y="60" width="60" height="70" className="fill-rose-500/25 stroke-rose-500" />
          <text x="70" y="145" fontSize="9" textAnchor="middle" className="fill-current">حمض {acidV} مل</text>
          <rect x="260" y="60" width="60" height="70" className="fill-sky-500/25 stroke-sky-500" />
          <text x="290" y="145" fontSize="9" textAnchor="middle" className="fill-current">قاعدة {baseV} مل</text>
          <rect x="130" y="75" width="100" height="45" rx="8" fill={phColor} opacity="0.35" stroke={phColor} />
          <text x="180" y="105" fontSize="18" textAnchor="middle" className="fill-current font-black">{out.ph.toFixed(2)}</text>
          <text x="180" y="30" fontSize="11" textAnchor="middle" className="fill-current opacity-85">{out.stateAr}</text>
          <text x="180" y="145" fontSize="9" textAnchor="middle" className="fill-current opacity-70">pH = −log[H⁺]</text>
        </svg>
      )}
      controls={(
        <>
          <SimSlider label="تركيز الحمض" unit="مولاري" min={0.01} max={1} step={0.01} value={acidM} onChange={setAcidM} />
          <SimSlider label="حجم الحمض" unit="مل" min={10} max={100} value={acidV} onChange={setAcidV} />
          <SimSlider label="تركيز القاعدة" unit="مولاري" min={0.01} max={1} step={0.01} value={baseM} onChange={setBaseM} />
          <SimSlider label="حجم القاعدة" unit="مل" min={0} max={100} value={baseV} onChange={setBaseV} />
          <Readout items={[
            { label: "مولات H⁺", value: out.acidMoles.toFixed(4) },
            { label: "مولات OH⁻", value: out.baseMoles.toFixed(4) },
            { label: "قيمة pH", value: out.ph.toFixed(2), accent: true },
            { label: "الحالة", value: out.stateAr },
          ]} />
        </>
      )}
    />
  );
}

/** 13) ChemicalEquilibriumSimulator — Kc, reaction quotient & shift. */
export function ChemicalEquilibriumSim() {
  const [initialA, setInitialA] = useState(1);
  const [initialB, setInitialB] = useState(0);
  const [kc, setKc] = useState(2);
  const out = useMemo(() => equilibriumEngine({ initialAMol: initialA, initialBMol: initialB, kc }), [initialA, initialB, kc]);
  const maxConc = Math.max(initialA, initialB, 0.001);
  const toY = (conc: number) => 140 - (conc / maxConc) * 110;
  return (
    <SimFrame titleAr="محاكي الاتزان الكيميائي — ثابت الاتزان وإزاحة التوازن" titleEn="Chemical equilibrium: Kc & shift"
      noteAr="عند الاتزان تتساوى سرعة التفاعل الأمامي مع العكسي، وKc = [النواتج]/[المتفاعلات]. إذا كانت Q أصغر من Kc يتقدم التفاعل، وأكبر فيرجع — مبدأ لوشاتلييه في العمل."
      visual={(
        <svg viewBox="0 0 360 160" className="h-auto w-full text-foreground" aria-hidden="true">
          <line x1="25" y1="140" x2="345" y2="140" className="stroke-muted-foreground" />
          <path d={out.curve.map((point, index) => `${index === 0 ? "M" : "L"} ${30 + (point.step / 24) * 310} ${toY(point.concA)}`).join(" ")} className="stroke-rose-500" fill="none" strokeWidth="2" />
          <path d={out.curve.map((point, index) => `${index === 0 ? "M" : "L"} ${30 + (point.step / 24) * 310} ${toY(point.concB)}`).join(" ")} className="stroke-emerald-500" fill="none" strokeWidth="2" />
          <text x="35" y="20" fontSize="10" className="fill-current opacity-80">A ↔ B — Q = {out.quotientQ.toFixed(2)} · Kc = {kc.toFixed(2)}</text>
          <text x="35" y="36" fontSize="10" className="fill-current opacity-85">{out.shiftAr}</text>
          <text x="240" y="55" fontSize="9" className="fill-current opacity-70">— [A]</text>
          <text x="240" y="70" fontSize="9" className="fill-current opacity-70">— [B]</text>
        </svg>
      )}
      controls={(
        <>
          <SimSlider label="التركيز الابتدائي A" unit="مول/ل" min={0} max={3} step={0.1} value={initialA} onChange={setInitialA} />
          <SimSlider label="التركيز الابتدائي B" unit="مول/ل" min={0} max={3} step={0.1} value={initialB} onChange={setInitialB} />
          <SimSlider label="ثابت الاتزان Kc" unit="" min={0.2} max={8} step={0.1} value={kc} onChange={setKc} />
          <Readout items={[
            { label: "[A] عند الاتزان", value: out.finalA.toFixed(3) },
            { label: "[B] عند الاتزان", value: out.finalB.toFixed(3) },
            { label: "حاصل Q", value: out.quotientQ.toFixed(3), accent: true },
          ]} />
        </>
      )}
    />
  );
}
