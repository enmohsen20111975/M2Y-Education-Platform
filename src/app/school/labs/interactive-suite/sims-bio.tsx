"use client";

import { useMemo, useState } from "react";
import { cellEngine, dnaEngine, photosynthesisEngine } from "@/domains/school/interactive-suite/engines-chembio";
import { SimFrame, SimSlider, Readout } from "./sim-shell";

/** 14) CellSimulator — diffusion & osmosis across the membrane. */
export function CellSim() {
  const [outside, setOutside] = useState(3);
  const [inside, setInside] = useState(1);
  const [minutes, setMinutes] = useState(5);
  const out = useMemo(() => cellEngine({ outsideConcPct: outside, cellConcPct: inside, minutes }), [outside, inside, minutes]);
  const toY = (conc: number) => 140 - Math.min(6, conc) * 18;
  return (
    <SimFrame titleAr="محاكي الخلية — الانتشار والانتقال المائي عبر الغشاء" titleEn="Cell: diffusion & osmosis"
      noteAr="الماء ينتقل شبه نفاذ عبر الغشاء من المحلول الأقل تركيزًا إلى الأكثف حتى يتساوى التركيزان — لذلك تنكمش الخلية في محلول ملحي مركز وتنتفخ في الماء النقي."
      visual={(
        <svg viewBox="0 0 360 160" className="h-auto w-full text-foreground" aria-hidden="true">
          <rect x="20" y="10" width="150" height="130" rx="10" className="fill-sky-500/10 stroke-sky-500" strokeDasharray="6 4" />
          <ellipse cx="95" cy="75" rx={34 + Math.max(-14, Math.min(14, -out.volumeChangePct * 6))} ry="34" className="fill-rose-500/20 stroke-rose-500" />
          <circle cx="82" cy="68" r="2.5" className="fill-rose-500" /><circle cx="104" cy="84" r="2.5" className="fill-rose-500" /><circle cx="98" cy="60" r="2.5" className="fill-rose-500" />
          {Array.from({ length: 6 }, (_, i) => (<circle key={i} cx={40 + i * 24} cy={140 - (i % 2) * 12} r="2.5" className="fill-sky-500" />))}
          <path d={out.outsideCurve.map((value, index) => `${index === 0 ? "M" : "L"} ${200 + (index / out.outsideCurve.length) * 140} ${toY(value)}`).join(" ")} className="stroke-sky-500" fill="none" strokeWidth="2" />
          <path d={out.insideCurve.map((value, index) => `${index === 0 ? "M" : "L"} ${200 + (index / out.insideCurve.length) * 140} ${toY(value)}`).join(" ")} className="stroke-rose-500" fill="none" strokeWidth="2" />
          <text x="200" y="14" fontSize="9" className="fill-current opacity-75">— خارج الخلية · — داخلها</text>
          <text x="200" y="152" fontSize="9" className="fill-current opacity-80">{out.directionAr.slice(0, 40)}</text>
        </svg>
      )}
      controls={(
        <>
          <SimSlider label="تركيز المحلول الخارج" unit="%" min={0} max={6} step={0.1} value={outside} onChange={setOutside} />
          <SimSlider label="تركيز داخل الخلية" unit="%" min={0} max={6} step={0.1} value={inside} onChange={setInside} />
          <SimSlider label="الزمن" unit="دقيقة" min={1} max={30} value={minutes} onChange={setMinutes} />
          <Readout items={[
            { label: "فرق التركيز النهائي", value: `${out.volumeChangePct.toFixed(2)}%` },
            { label: "الاتجاه", value: out.equilibriumReached ? "اتزان — توقف الانتقال الصافي" : "انتقال مستمر", accent: true },
          ]} />
        </>
      )}
    />
  );
}

/** 15) DNASimulator — complementary pairing, mRNA & GC content. */
export function DNASim() {
  const [sequence, setSequence] = useState("ATGCCGTA");
  const out = useMemo(() => dnaEngine(sequence), [sequence]);
  const color = (base: string) => ({ A: "#10b981", T: "#f59e0b", C: "#3b82f6", G: "#ef4444" }[base] ?? "#94a3b8");
  return (
    <SimFrame titleAr="محاكي DNA — الاقتران التكاملي والنسخ إلى mRNA" titleEn="DNA: pairing & transcription"
      noteAr="القاعدة الذهبية: A يقترن بـ T و C بـ G. عند النسخ يستبدل U مكان T في الرنا الرسول. نسبة GC أعلى تعني روابط هيدروجينية أكثر وثباتًا أكبر للحرارة."
      visual={(
        <svg viewBox="0 0 360 160" className="h-auto w-full text-foreground" aria-hidden="true">
          {out.pairs.slice(0, 12).map((pair, index) => {
            const x = 30 + index * 26;
            return (<g key={index}>
              <circle cx={x} cy="45" r="9" fill={color(pair.base)} opacity="0.85" />
              <text x={x} y="49" fontSize="9" textAnchor="middle" fill="white" className="font-bold">{pair.base}</text>
              <line x1={x} y1="54" x2={x} y2="106" className="stroke-muted-foreground" strokeWidth="1.5" strokeDasharray="2 2" />
              <circle cx={x} cy="115" r="9" fill={color(pair.pair)} opacity="0.85" />
              <text x={x} y="119" fontSize="9" textAnchor="middle" fill="white" className="font-bold">{pair.pair}</text>
            </g>);
          })}
          <text x="30" y="20" fontSize="9" className="fill-current opacity-70">الخيط الأصلي</text>
          <text x="30" y="140" fontSize="9" className="fill-current opacity-70">الخيط المكمل</text>
        </svg>
      )}
      controls={(
        <>
          <label className="block space-y-1">
            <span className="text-xs font-bold">أدخل متتابعة (A, T, C, G فقط)</span>
            <input
              value={sequence}
              onChange={(event) => setSequence(event.target.value.toUpperCase().replace(/[^ACGT]/g, "").slice(0, 16))}
              className="w-full rounded-lg border bg-card px-2 py-1.5 font-mono text-sm outline-none"
              dir="ltr"
              maxLength={16}
              aria-label="DNA sequence"
            />
          </label>
          <div className="rounded-lg border bg-muted/40 px-2 py-1.5" dir="ltr">
            <p className="text-[10px] text-muted-foreground">mRNA</p>
            <p className="font-mono text-sm font-bold break-all">{out.mrna || "—"}</p>
          </div>
          <Readout items={[
            { label: "طول المتتابعة", value: String(out.complement.length) },
            { label: "نسبة GC", value: `${out.gcPercent.toFixed(1)}%`, accent: true },
            { label: "المكمل", value: out.complement || "—" },
          ]} />
        </>
      )}
    />
  );
}

/** 16) PhotosynthesisSimulator — rate vs limiting factors. */
export function PhotosynthesisSim() {
  const [light, setLight] = useState(60);
  const [co2, setCo2] = useState(0.1);
  const [temperature, setTemperature] = useState(28);
  const out = useMemo(() => photosynthesisEngine({ lightIntensityPct: light, co2Pct: co2, temperatureC: temperature }), [light, co2, temperature]);
  const toY = (rate: number) => 140 - (rate / 100) * 110;
  return (
    <SimFrame titleAr="محاكي البناء الضوئي — العوامل المحددة للمعدل" titleEn="Photosynthesis: limiting factors"
      noteAr="معدل البناء الضوئي يتبع العامل الأقل توفرًا: زد الإضاءة ولاحظ استواء المنحنى — حينها صار ثاني أكسيد الكربون أو الحرارة هو المحدد، وهذه هي تجربة الامتحان الكلاسيكية."
      visual={(
        <svg viewBox="0 0 360 160" className="h-auto w-full text-foreground" aria-hidden="true">
          <line x1="30" y1="140" x2="345" y2="140" className="stroke-muted-foreground" />
          <line x1="30" y1="140" x2="30" y2="20" className="stroke-muted-foreground" />
          <path d={out.curve.map((point, index) => `${index === 0 ? "M" : "L"} ${30 + (point.light / 100) * 300} ${toY(point.rate)}`).join(" ")} className="stroke-emerald-500" fill="none" strokeWidth="2.5" />
          <circle cx={30 + (light / 100) * 300} cy={toY(out.ratePercent)} r="5" className="fill-rose-500 text-rose-500" />
          <text x="40" y="20" fontSize="10" className="fill-current opacity-85">{out.limitingAr}</text>
          <text x="330" y="152" fontSize="9" className="fill-current opacity-70">الإضاءة %</text>
          <text x="36" y="155" fontSize="9" className="fill-current opacity-70">المعدل</text>
        </svg>
      )}
      controls={(
        <>
          <SimSlider label="شدة الإضاءة" unit="%" min={0} max={100} value={light} onChange={setLight} />
          <SimSlider label="تركيز CO₂" unit="%" min={0.01} max={1} step={0.01} value={co2} onChange={setCo2} />
          <SimSlider label="درجة الحرارة" unit="°C" min={5} max={45} value={temperature} onChange={setTemperature} />
          <Readout items={[
            { label: "معدل البناء الضوئي", value: `${out.ratePercent.toFixed(1)}%`, accent: true },
            { label: "العامل المحدد", value: out.limitingAr.split(":")[1]?.trim() ?? "—" },
          ]} />
        </>
      )}
    />
  );
}
