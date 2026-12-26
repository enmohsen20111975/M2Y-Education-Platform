import { fmt } from "./ac-pipe-fmt";
import {
  G, WATER_NU, type FlowRegime, type LabSummaryItem, type PipeInput,
  type PipeProfilePoint, type PipeResult, type PipeSegmentInput, type PipeSegmentResult,
} from "./types";

/**
 * Multi-pipe hydraulic network engine (S3-OPERA MEGA-F). Darcy-Weisbach with
 * explicit Swamee-Jain friction (turbulent), Hagen-Poiseuille 64/Re (laminar)
 * and a documented linear blend across the 2300–4000 transitional band, plus
 * minor K-losses. Series mode chains 2–3 segments; parallel mode solves the
 * 2-branch flow split with 80 bisection iterations until both branches share
 * the SAME head loss — flow conservation Q₁+Q₂=Q_total holds by construction.
 */

const BISECTION_ITERATIONS = 80;
const LAMINAR_LIMIT = 2300;
const TURBULENT_LIMIT = 4000;

function swameeJain(re: number, epsM: number, dM: number): number {
  return 0.25 / Math.log10(epsM / (3.7 * dM) + 5.74 / re ** 0.9) ** 2;
}

export function segmentHydraulics(q: number, seg: PipeSegmentInput, roughnessMm: number): PipeSegmentResult {
  const dM = seg.diameterMm / 1000;
  const epsM = roughnessMm / 1000;
  if (dM <= 0 || seg.lengthM <= 0) throw new Error("Pipe diameter and length must be positive.");
  if (q <= 0) throw new Error("Flow rate must be strictly positive.");
  const area = (Math.PI * dM * dM) / 4;
  const v = q / area;
  const re = (v * dM) / WATER_NU;
  let f: number;
  let regime: FlowRegime;
  if (re < LAMINAR_LIMIT) {
    f = 64 / re;
    regime = "laminar";
  } else if (re <= TURBULENT_LIMIT) {
    const fLam = 64 / LAMINAR_LIMIT;
    const fTur = swameeJain(TURBULENT_LIMIT, epsM, dM);
    f = fLam + ((re - LAMINAR_LIMIT) / (TURBULENT_LIMIT - LAMINAR_LIMIT)) * (fTur - fLam);
    regime = "transitional";
  } else {
    f = swameeJain(re, epsM, dM);
    regime = "turbulent";
  }
  const vHead = (v * v) / (2 * G);
  const hfFriction = f * (seg.lengthM / dM) * vHead;
  const hfMinor = seg.minorK * vHead;
  return {
    lengthM: seg.lengthM,
    flowQ: q, velocity: v, reynolds: re, regime, friction: f,
    frictionHeadLoss: hfFriction, minorHeadLoss: hfMinor, headLoss: hfFriction + hfMinor, velocityHead: vHead,
  };
}

function balanceParallel(input: PipeInput): { q1: number; q2: number } {
  const qTotal = input.qTotalLps / 1000;
  let lo = 1e-9;
  let hi = qTotal - 1e-9;
  for (let i = 0; i < BISECTION_ITERATIONS; i += 1) {
    const mid = (lo + hi) / 2;
    const g =
      segmentHydraulics(mid, input.seg1, input.roughnessMm).headLoss -
      segmentHydraulics(qTotal - mid, input.seg2, input.roughnessMm).headLoss;
    if (g > 0) hi = mid;
    else lo = mid;
  }
  const q1 = (lo + hi) / 2;
  return { q1, q2: qTotal - q1 };
}

function profileSeries(segments: PipeSegmentResult[], startEgl: number): PipeProfilePoint[] {
  const points: PipeProfilePoint[] = [];
  let egl = startEgl;
  let x = 0;
  for (const segment of segments) {
    const eglStart = egl;
    const eglEnd = egl - segment.headLoss;
    const hgl = (level: number) => level - segment.velocityHead;
    points.push({ x, egl: eglStart, hgl: hgl(eglStart) });
    points.push({ x, egl: eglStart - segment.minorHeadLoss, hgl: hgl(eglStart - segment.minorHeadLoss) });
    x += segment.lengthM;
    points.push({ x, egl: eglEnd, hgl: hgl(eglEnd) });
    egl = eglEnd;
  }
  return points;
}

function regimeLabel(regime: FlowRegime): { ar: string; en: string } {
  if (regime === "laminar") return { ar: "صفائحي", en: "laminar" };
  if (regime === "transitional") return { ar: "انتقالي", en: "transitional" };
  return { ar: "مضطرب", en: "turbulent" };
}

export function runPipeNetworkEngine(input: PipeInput): PipeResult {
  if (input.qTotalLps <= 0) throw new Error("Total flow must be strictly positive.");
  if (input.inletHeadM <= 0) throw new Error("Inlet head must be strictly positive.");

  if (input.mode === 1) {
    const qTotal = input.qTotalLps / 1000;
    const active: PipeSegmentInput[] = [input.seg1, input.seg2];
    if (input.seg3Enabled) active.push(input.seg3);
    const segments = active.map((segment) => segmentHydraulics(qTotal, segment, input.roughnessMm));
    const totalHeadLoss = segments.reduce((sum, segment) => sum + segment.headLoss, 0);
    const points = profileSeries(segments, input.inletHeadM);
    const summary: LabSummaryItem[] = segments.map((segment, index) => ({
      key: `seg${index + 1}`,
      labelAr: `الخط ${index + 1}: ${regimeLabel(segment.regime).ar}`,
      labelEn: `Segment ${index + 1}: ${regimeLabel(segment.regime).en}`,
      value: `V=${fmt(segment.velocity, 2)} m/s · Re=${fmt(segment.reynolds, 0)} · f=${fmt(segment.friction, 4)} · hf=${fmt(segment.headLoss, 2)} m`,
    }));
    summary.push({ key: "total", labelAr: "الفقد الكلي للموقع", labelEn: "Total head loss", value: `${fmt(totalHeadLoss, 2)} m` });
    return {
      mode: 1,
      segments,
      qBranch1: null,
      qBranch2: null,
      totalHeadLoss,
      series: [
        { key: "egl", nameAr: "خط الطاقة EGL", nameEn: "Energy Grade Line (EGL)", yAxisIndex: 0, points: points.map((point) => ({ x: point.x, y: point.egl })) },
        { key: "hgl", nameAr: "الخط الهيدروليكي HGL", nameEn: "Hydraulic Grade Line (HGL)", yAxisIndex: 0, points: points.map((point) => ({ x: point.x, y: point.hgl })) },
      ],
      summary,
      profiles: [{ branchAr: "الخط التسلسلي", branchEn: "Series line", points }],
    };
  }

  const { q1, q2 } = balanceParallel(input);
  const branch1 = segmentHydraulics(q1, input.seg1, input.roughnessMm);
  const branch2 = segmentHydraulics(q2, input.seg2, input.roughnessMm);
  const totalHeadLoss = branch1.headLoss;
  const egl0 = input.inletHeadM;
  const branchProfile = (segment: PipeSegmentInput, segmentResult: PipeSegmentResult): PipeProfilePoint[] => [
    { x: 0, egl: egl0, hgl: egl0 - segmentResult.velocityHead },
    { x: segment.lengthM, egl: egl0 - segmentResult.headLoss, hgl: egl0 - segmentResult.headLoss - segmentResult.velocityHead },
  ];
  const summary: LabSummaryItem[] = [
    {
      key: "split",
      labelAr: "توزيع التدفق Q₁/Q₂",
      labelEn: "Flow split Q₁/Q₂",
      value: `${fmt(q1 * 1000, 2)} / ${fmt(q2 * 1000, 2)} L/s (${fmt((q1 / (q1 + q2)) * 100, 1)}%)`,
    },
    {
      key: "b1",
      labelAr: `الفرع 1: ${regimeLabel(branch1.regime).ar}`,
      labelEn: `Branch 1: ${regimeLabel(branch1.regime).en}`,
      value: `V=${fmt(branch1.velocity, 2)} m/s · Re=${fmt(branch1.reynolds, 0)} · f=${fmt(branch1.friction, 4)} · hf=${fmt(branch1.headLoss, 3)} m`,
    },
    {
      key: "b2",
      labelAr: `الفرع 2: ${regimeLabel(branch2.regime).ar}`,
      labelEn: `Branch 2: ${regimeLabel(branch2.regime).en}`,
      value: `V=${fmt(branch2.velocity, 2)} m/s · Re=${fmt(branch2.reynolds, 0)} · f=${fmt(branch2.friction, 4)} · hf=${fmt(branch2.headLoss, 3)} m`,
    },
    { key: "balance", labelAr: "توازن الفقد بين الفرعين", labelEn: "Head-loss balance", value: `${fmt(Math.abs(branch1.headLoss - branch2.headLoss), 9)} m` },
    { key: "total", labelAr: "فقد المسار المتوازي", labelEn: "Parallel path loss", value: `${fmt(totalHeadLoss, 3)} m` },
  ];
  return {
    mode: 2,
    segments: [branch1, branch2],
    qBranch1: q1,
    qBranch2: q2,
    totalHeadLoss,
    series: [
      { key: "egl1", nameAr: "EGL فرع 1", nameEn: "EGL branch 1", yAxisIndex: 0, points: branchProfile(input.seg1, branch1).map((point) => ({ x: point.x, y: point.egl })) },
      { key: "hgl1", nameAr: "HGL فرع 1", nameEn: "HGL branch 1", yAxisIndex: 0, points: branchProfile(input.seg1, branch1).map((point) => ({ x: point.x, y: point.hgl })) },
      { key: "egl2", nameAr: "EGL فرع 2", nameEn: "EGL branch 2", yAxisIndex: 0, points: branchProfile(input.seg2, branch2).map((point) => ({ x: point.x, y: point.egl })) },
      { key: "hgl2", nameAr: "HGL فرع 2", nameEn: "HGL branch 2", yAxisIndex: 0, points: branchProfile(input.seg2, branch2).map((point) => ({ x: point.x, y: point.hgl })) },
    ],
    summary,
    profiles: [
      { branchAr: "الفرع 1", branchEn: "Branch 1", points: branchProfile(input.seg1, branch1) },
      { branchAr: "الفرع 2", branchEn: "Branch 2", points: branchProfile(input.seg2, branch2) },
    ],
  };
}
