"use client";

import { useMemo, useState } from "react";
import { potentialEngine, transformerEngine, doubleSlitEngine } from "@/domains/school/interactive-suite/engines-physics";
import { SimFrame, SimSlider, Readout } from "./sim-shell";

const SCI = (value: number, digits = 2) => {
  if (value === 0) return "0";
  const exp = Math.floor(Math.log10(Math.abs(value)));
  if (exp >= -2 && exp <= 4) return value.toFixed(digits);
  return `${(value / 10 ** exp).toFixed(digits)}×10^${exp}`;
};

/** 4) ElectricPotentialSimulator — point-charge potential & field superposition. */
export function ElectricPotentialSim() {
  const [q1, setQ1] = useState(5);
  const [q2, setQ2] = useState(-3);
  const [probeX, setProbeX] = useState(60);
  const [probeY, setProbeY] = useState(50);
  const out = useMemo(() => potentialEngine({
    charges: [{ xCm: 30, yCm: 50, chargeNanoC: q1 }, { xCm: 70, yCm: 50, chargeNanoC: q2 }],
    probeXCm: probeX, probeYCm: probeY,
  }), [q1, q2, probeX, probeY]);
  const probeSvgX = (probeX / 100) * 360;
  const probeSvgY = 160 - (probeY / 100) * 160;
  return (
    <SimFrame titleAr="محاكي الجهد الكهربائي — تراكب شحنتين نقطيتين" titleEn="Electric potential: two point charges"
      noteAr="V = kq/r تُجمع جبريًا (موجبة وسالبة) بينما المجال E متجه يُجمع شعاعيًا — حرّك مجسّ الاختبار وشاهد إشارة الجهد تتقلب بين الشحنتين."
      visual={(
        <svg viewBox="0 0 360 160" className="h-auto w-full text-foreground" aria-hidden="true">
          <circle cx="108" cy="80" r="14" className="fill-rose-500/30 stroke-rose-500" />
          <text x="108" y="84" fontSize="9" textAnchor="middle" className="fill-current">+{q1}nC</text>
          <circle cx="252" cy="80" r="14" className="fill-sky-500/30 stroke-sky-500" />
          <text x="252" y="84" fontSize="9" textAnchor="middle" className="fill-current">{q2}nC</text>
          {Array.from({ length: 9 }, (_, i) => {
            const x = 122 + i * 14;
            return (<path key={i} d={`M ${x} 80 Q ${(x + 252) / 2} ${80 + (i - 4) * 9} 238 80`} className="stroke-emerald-500" fill="none" strokeWidth="1.2" strokeDasharray="3 3" opacity={0.7} />);
          })}
          <circle cx={probeSvgX} cy={probeSvgY} r="7" className="fill-primary text-primary" />
          <text x="6" y="16" fontSize="10" className="fill-current opacity-80">V عند المجسّ = {SCI(out.potentialV)} فولت</text>
        </svg>
      )}
      controls={(
        <>
          <SimSlider label="الشحنة الأولى q₁" unit="نانو كولوم" min={-10} max={10} value={q1} onChange={setQ1} />
          <SimSlider label="الشحنة الثانية q₂" unit="نانو كولوم" min={-10} max={10} value={q2} onChange={setQ2} />
          <SimSlider label="موضع المجسّ x" unit="سم" min={5} max={95} value={probeX} onChange={setProbeX} />
          <SimSlider label="موضع المجسّ y" unit="سم" min={5} max={95} value={probeY} onChange={setProbeY} />
          <Readout items={[
            { label: "الجهد الكلي V", value: `${SCI(out.potentialV)} فولت`, accent: true },
            { label: "مقدار المجال E", value: `${SCI(out.fieldMag)} ن/ك` },
            { label: "مركبة Eₓ", value: `${SCI(out.fieldEx)}` },
            { label: "مركبة Eᵧ", value: `${SCI(out.fieldEy)}` },
          ]} />
        </>
      )}
    />
  );
}

/** 5) TransformerSimulator — turns ratio, load & efficiency. */
export function TransformerSim() {
  const [primaryV, setPrimaryV] = useState(220);
  const [primaryTurns, setPrimaryTurns] = useState(1000);
  const [secondaryTurns, setSecondaryTurns] = useState(100);
  const [loadOhm, setLoadOhm] = useState(22);
  const [efficiency, setEfficiency] = useState(95);
  const out = useMemo(() => transformerEngine({ primaryVoltageV: primaryV, primaryTurns, secondaryTurns, secondaryLoadOhm: loadOhm, efficiencyPct: efficiency }), [primaryV, primaryTurns, secondaryTurns, loadOhm, efficiency]);
  const coreH = 40 + Math.min(50, secondaryTurns / 12);
  return (
    <SimFrame titleAr="محاكي المحول الكهربائي — الرفع والخفض والكفاءة" titleEn="Transformer: turns ratio & efficiency"
      noteAr="Vs/Vp = Ns/Np — المحول يعمل بالمتردد فقط. الرفع يزيد الجهد ويقلل التيار (حفظ القدرة تقريبًا) ولهذا تنقل الكهرباء بجهود عالية لتقليل فقدان الأسلاك I²R."
      visual={(
        <svg viewBox="0 0 360 160" className="h-auto w-full text-foreground" aria-hidden="true">
          <rect x="60" y={160 - coreH} width="26" height={coreH} className="fill-amber-500/25 stroke-amber-500" />
          <rect x="130" y={160 - coreH} width="26" height={coreH} className="fill-emerald-500/25 stroke-emerald-500" />
          <text x="73" y="152" fontSize="9" textAnchor="middle" className="fill-current">Np={primaryTurns}</text>
          <text x="143" y="152" fontSize="9" textAnchor="middle" className="fill-current">Ns={secondaryTurns}</text>
          <path d="M 30 130 H 60 M 156 130 H 200" className="stroke-muted-foreground" strokeWidth="2" fill="none" />
          <text x="30" y="122" fontSize="10" className="fill-current opacity-80">Vp={primaryV}V</text>
          <text x="205" y="122" fontSize="10" className="fill-current opacity-80">Vs={out.secondaryVoltageV.toFixed(1)}V</text>
          <text x="90" y="26" fontSize="12" className="fill-current font-bold">{out.typeAr}</text>
        </svg>
      )}
      controls={(
        <>
          <SimSlider label="الجهد الابتدائي Vp" unit="فولت" min={10} max={400} value={primaryV} onChange={setPrimaryV} />
          <SimSlider label="لفات الابتدائي Np" unit="" min={100} max={2000} step={50} value={primaryTurns} onChange={setPrimaryTurns} />
          <SimSlider label="لفات الثانوي Ns" unit="" min={20} max={2000} step={10} value={secondaryTurns} onChange={setSecondaryTurns} />
          <SimSlider label="مقاومة الحمل" unit="أوم" min={2} max={200} value={loadOhm} onChange={setLoadOhm} />
          <SimSlider label="الكفاءة" unit="%" min={50} max={100} value={efficiency} onChange={setEfficiency} />
          <Readout items={[
            { label: "نسبة التحويل", value: out.idealRatio.toFixed(3) },
            { label: "الجهد الثانوي Vs", value: `${out.secondaryVoltageV.toFixed(1)} فولت`, accent: true },
            { label: "تيار الثانوي", value: `${out.secondaryCurrentA.toFixed(2)} أمبير` },
            { label: "قدرة الدخل", value: `${out.inputPowerW.toFixed(1)} واط` },
            { label: "قدرة الخرج", value: `${out.outputPowerW.toFixed(1)} واط`, accent: true },
          ]} />
        </>
      )}
    />
  );
}

/** 6) DoubleSlitSimulator — Young interference fringes. */
export function DoubleSlitSim() {
  const [wavelength, setWavelength] = useState(550);
  const [separation, setSeparation] = useState(25);
  const [screenDist, setScreenDist] = useState(120);
  const [fringeIndex, setFringeIndex] = useState(2);
  const out = useMemo(() => doubleSlitEngine({ wavelengthNm: wavelength, slitSeparationUm: separation, screenDistanceCm: screenDist, fringeIndex }), [wavelength, separation, screenDist, fringeIndex]);
  const lambdaColor = wavelength < 480 ? "#60a5fa" : wavelength < 560 ? "#34d399" : wavelength < 600 ? "#fbbf24" : "#f87171";
  return (
    <SimFrame titleAr="محاكي شق يونغ المزدوج — تداخل الضوء" titleEn="Double slit interference"
      noteAr="المسافة بين فرينجات الإضاءة Δy = λL/d — الأطول موجيًا يوسّع الفرينجات والفصل الأكبر بين الشقين يضيّقها. الفرق المساري لفرينج م = مλ."
      visual={(
        <svg viewBox="0 0 360 160" className="h-auto w-full text-foreground" aria-hidden="true">
          {out.intensityProfile.map((point, index) => (
            <rect key={index} x="230" y={10 + index * 2.3} height="2.3" fill={lambdaColor} opacity={0.15 + point.intensity * 0.85} style={{ width: 8 + point.intensity * 110 }} />
          ))}
          <rect x="215" y="8" width="6" height="144" className="fill-muted stroke-muted-foreground" />
          <rect x="215" y="66" width="6" height="5" className="fill-card" />
          <rect x="215" y="89" width="6" height="5" className="fill-card" />
          <circle cx="180" cy="80" r="4" className="fill-primary text-primary" />
          <line x1="184" y1="80" x2="215" y2="68" className="stroke-current opacity-40" strokeWidth="1" />
          <line x1="184" y1="80" x2="215" y2="92" className="stroke-current opacity-40" strokeWidth="1" />
          <text x="6" y="16" fontSize="10" className="fill-current opacity-80">λ={wavelength}nm · d={separation}μm</text>
          <text x="6" y="150" fontSize="10" className="fill-current opacity-80">Δy = {out.fringeSpacingMm.toFixed(2)} مم</text>
        </svg>
      )}
      controls={(
        <>
          <SimSlider label="الطول الموجي λ" unit="نانومتر" min={380} max={720} step={5} value={wavelength} onChange={setWavelength} />
          <SimSlider label="التباعد بين الشقين d" unit="ميكرومتر" min={5} max={100} value={separation} onChange={setSeparation} />
          <SimSlider label="مسافة الحائل L" unit="سم" min={40} max={300} value={screenDist} onChange={setScreenDist} />
          <SimSlider label="رقم الفرينج م" unit="" min={0} max={6} value={fringeIndex} onChange={setFringeIndex} />
          <Readout items={[
            { label: "تباعد الفرينجات Δy", value: `${out.fringeSpacingMm.toFixed(2)} مم`, accent: true },
            { label: "موضع الفرينج م", value: `${out.fringePositionMm.toFixed(2)} مم` },
            { label: "الفرق المساري", value: `${SCI(out.pathDifferenceM)} م` },
          ]} />
        </>
      )}
    />
  );
}
