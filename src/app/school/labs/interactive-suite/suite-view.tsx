"use client";

import { useState } from "react";
import { Atom, FlaskConical, Sigma, Dna, Info } from "lucide-react";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { MagnetismSim, OpticsSim, FrictionSim } from "./sims-physics-a";
import { ElectricPotentialSim, TransformerSim, DoubleSlitSim } from "./sims-physics-b";
import { DerivativesSim, AreaUnderCurveSim, VectorsSim, TrigFunctionsSim } from "./sims-math";
import { PeriodicTableSim, AcidsBasesSim, ChemicalEquilibriumSim } from "./sims-chem";
import { CellSim, DNASim, PhotosynthesisSim } from "./sims-bio";

type TabId = "physics" | "math" | "chemistry" | "biology";

interface TabMeta {
  id: TabId;
  icon: React.ReactNode;
  labelAr: string;
  labelEn: string;
  sims: Array<{ id: string; nameAr: string; nameEn: string; source: string; render: () => React.ReactNode }>;
}

const TABS: TabMeta[] = [
  {
    id: "physics", icon: <Atom className="h-4 w-4" aria-hidden="true" />, labelAr: "الفيزياء", labelEn: "Physics",
    sims: [
      { id: "magnetism", nameAr: "المغناطيسية", nameEn: "Magnetism", source: "MagnetismSimulator", render: () => <MagnetismSim /> },
      { id: "optics", nameAr: "البصريات", nameEn: "Optics", source: "OpticsSimulator", render: () => <OpticsSim /> },
      { id: "friction", nameAr: "الاحتكاك", nameEn: "Friction", source: "FrictionSimulator", render: () => <FrictionSim /> },
      { id: "potential", nameAr: "الجهد الكهربائي", nameEn: "Electric Potential", source: "ElectricPotentialSimulator", render: () => <ElectricPotentialSim /> },
      { id: "transformer", nameAr: "المحول الكهربائي", nameEn: "Transformer", source: "TransformerSimulator", render: () => <TransformerSim /> },
      { id: "double-slit", nameAr: "شق يونغ المزدوج", nameEn: "Double Slit", source: "DoubleSlitSimulator", render: () => <DoubleSlitSim /> },
    ],
  },
  {
    id: "math", icon: <Sigma className="h-4 w-4" aria-hidden="true" />, labelAr: "الرياضيات", labelEn: "Math",
    sims: [
      { id: "derivatives", nameAr: "المشتقات والمماس", nameEn: "Derivatives", source: "DerivativesSimulator", render: () => <DerivativesSim /> },
      { id: "area-curve", nameAr: "المساحة تحت المنحنى", nameEn: "Area Under Curve", source: "AreaUnderCurveSimulator", render: () => <AreaUnderCurveSim /> },
      { id: "vectors", nameAr: "المتجهات", nameEn: "Vectors", source: "VectorsSimulator", render: () => <VectorsSim /> },
      { id: "trig", nameAr: "حساب المثلثات", nameEn: "Trig Functions", source: "TrigFunctionsSimulator", render: () => <TrigFunctionsSim /> },
    ],
  },
  {
    id: "chemistry", icon: <FlaskConical className="h-4 w-4" aria-hidden="true" />, labelAr: "الكيمياء المدمجة", labelEn: "Integrated Chemistry",
    sims: [
      { id: "periodic", nameAr: "الجدول الدوري", nameEn: "Periodic Table", source: "PeriodicTableSimulator", render: () => <PeriodicTableSim /> },
      { id: "acids-bases", nameAr: "الحمضيات والقواعد", nameEn: "Acids & Bases", source: "AcidsBasesSimulator", render: () => <AcidsBasesSim /> },
      { id: "equilibrium", nameAr: "الاتزان الكيميائي", nameEn: "Chemical Equilibrium", source: "ChemicalEquilibriumSimulator", render: () => <ChemicalEquilibriumSim /> },
    ],
  },
  {
    id: "biology", icon: <Dna className="h-4 w-4" aria-hidden="true" />, labelAr: "الأحياء المدمجة", labelEn: "Integrated Biology",
    sims: [
      { id: "cell", nameAr: "الخلية والانتشار", nameEn: "Cell & Diffusion", source: "CellSimulator", render: () => <CellSim /> },
      { id: "dna", nameAr: "DNA والنسخ", nameEn: "DNA", source: "DNASimulator", render: () => <DNASim /> },
      { id: "photosynthesis", nameAr: "البناء الضوئي", nameEn: "Photosynthesis", source: "PhotosynthesisSimulator", render: () => <PhotosynthesisSim /> },
    ],
  },
];

const AR_COPY = {
  kicker: "جناح المحاكيات التفاعلية",
  lead: "16 محاكيًا تفاعليًا حتميًا موزعة على 4 تخصصات: حرّك مؤشرات التحكم وشاهد القوانين تعمل أمامك — محركات رياضية نظيفة 100% تعمل في متصفحك بلا اشتراكات ولا خدمات خارجية.",
  sims: "محاكيًا",
  fromStaging: "مُنقّى من الكنز الجاهز في staging-sources بمحركات TypeScript حتمية",
};
const EN_COPY = {
  kicker: "Interactive Simulators Suite",
  lead: "16 deterministic interactive simulators across 4 disciplines: move the sliders and watch the laws work — clean math engines, 100% in your browser, no subscriptions.",
  sims: "simulators",
  fromStaging: "cleanly ported from the staging treasure into deterministic TypeScript engines",
};

export function InteractiveSuiteView() {
  const { locale } = useLocale();
  const copy = locale === "ar" ? AR_COPY : EN_COPY;
  const [tabId, setTabId] = useState<TabId>("physics");
  const [simIndex, setSimIndex] = useState(0);
  const tab = TABS.find((entry) => entry.id === tabId) ?? TABS[0];
  const sim = tab.sims[Math.min(simIndex, tab.sims.length - 1)];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-5">
        <p className="flex items-center gap-2 text-sm font-bold text-primary"><Atom className="h-4 w-4" aria-hidden="true" />{copy.kicker}</p>
        <h1 className="mt-1 text-2xl font-black sm:text-3xl">{locale === "ar" ? "مختبر المحاكيات المدرسية التفاعلي" : "School Interactive Simulators Lab"}</h1>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">{copy.lead}</p>
        <p className="mt-2 flex flex-wrap gap-3 text-xs font-bold text-muted-foreground">
          <span>16 {copy.sims}</span><span className="flex items-center gap-1"><Info className="h-3.5 w-3.5" aria-hidden="true" />{copy.fromStaging}</span>
        </p>
      </header>

      <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
        {TABS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => { setTabId(entry.id); setSimIndex(0); }}
            className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-bold transition-colors ${tabId === entry.id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-accent"}`}
          >
            {entry.icon}
            {locale === "ar" ? entry.labelAr : entry.labelEn}
            <span className={`rounded-full px-1.5 text-[10px] ${tabId === entry.id ? "bg-primary-foreground/20" : "bg-muted"}`}>{entry.sims.length}</span>
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {tab.sims.map((entry, index) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => setSimIndex(index)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${index === simIndex ? "border-primary bg-primary/10 text-primary" : "bg-card text-muted-foreground hover:bg-accent"}`}
          >
            {locale === "ar" ? entry.nameAr : entry.nameEn}
          </button>
        ))}
      </div>

      {sim?.render() ?? null}
      <p className="mt-4 text-center text-[11px] text-muted-foreground">
        {locale === "ar" ? `المصدر المرجعي في staging: ${sim?.source}` : `staging source: ${sim?.source}`} · S3-FOX deterministic engines
      </p>
    </div>
  );
}
