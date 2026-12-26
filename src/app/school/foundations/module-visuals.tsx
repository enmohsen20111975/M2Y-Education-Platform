import type { ReactNode } from "react";

/**
 * SVG schematics for the 12 foundations modules (S3-FOX Part 1).
 * Pure React SVG in a 200×120 viewBox — labeled, deterministic, theme-safe.
 */
const S = { stroke: "currentColor", strokeWidth: 2, fill: "none" } as const;
const T = ({ x, y, children, size = 11 }: { x: number; y: number; children: ReactNode; size?: number }) => (
  <text x={x} y={y} fontSize={size} textAnchor="middle" fill="currentColor" className="fill-current opacity-85">{children}</text>
);

const VISUALS: Record<string, ReactNode> = {
  "fractions-pie": (<g><circle cx="60" cy="58" r="32" {...S} className="stroke-sky-500" /><path d="M 60 58 L 60 26 A 32 32 0 0 1 90 47 Z" className="fill-sky-500/40" /><circle cx="140" cy="58" r="32" {...S} className="stroke-amber-500" /><path d="M 140 58 L 140 26 A 32 32 0 0 1 172 58 Z" className="fill-amber-500/40" /><T x={60} y={102} size={10}>2/3</T><T x={140} y={102} size={10}>1/4</T></g>),
  "exponents-ladder": (<g><T x={45} y={40} size={15}>2³ = 8</T><T x={110} y={40} size={15}>2⁴ = 16</T><T x={45} y={72} size={12}>×2</T><path d="M 62 35 h 30" {...S} className="stroke-emerald-500" /><T x={145} y={70} size={12}>n+m</T><line x1="35" y1="85" x2="165" y2="85" {...S} className="stroke-muted-foreground" strokeDasharray="4 3" /><T x={100} y={105} size={10}>a⁻ⁿ = 1/aⁿ</T></g>),
  "factoring-boxes": (<g><rect x="40" y="28" width="55" height="36" {...S} className="stroke-sky-500" /><rect x="95" y="28" width="50" height="36" {...S} className="stroke-amber-500" /><rect x="40" y="64" width="55" height="26" {...S} className="stroke-amber-500" /><rect x="95" y="64" width="50" height="26" {...S} className="stroke-sky-500" /><T x={100} y={105} size={10}>(a+b)² ≠ a²+b²</T></g>),
  "balance-scale": (<g><line x1="100" y1="30" x2="100" y2="70" {...S} className="stroke-muted-foreground" /><line x1="45" y1="45" x2="155" y2="45" {...S} className="stroke-primary" strokeWidth="3" /><rect x="35" y="58" width="26" height="14" className="fill-sky-500/25 stroke-sky-500" /><rect x="140" y="58" width="26" height="14" className="fill-amber-500/25 stroke-amber-500" /><path d="M 100 70 l 0 0" {...S} /><T x={100} y={100} size={10}>ما تفعل بالطرف تفعله بالآخر</T></g>),
  "log-scale": (<g><line x1="25" y1="90" x2="180" y2="90" {...S} className="stroke-muted-foreground" /><path d="M 40 86 Q 90 80 130 50 T 172 22" {...S} className="stroke-violet-500" /><circle cx="130" cy="50" r="4" className="fill-violet-500" /><T x={105} y={35} size={10}>2^x = 40 → x ≈ 5.32</T><T x={100} y={105} size={10}>log(MN) = log M + log N</T></g>),
  "solids-family": (<g><path d="M 30 40 L 70 40 L 85 52 L 45 52 Z" className="fill-sky-500/15 stroke-sky-500" /><path d="M 30 40 L 30 75 L 45 85 L 45 52 Z" className="fill-sky-500/30 stroke-sky-500" /><ellipse cx="140" cy="42" rx="22" ry="8" {...S} className="stroke-emerald-500" /><line x1="118" y1="42" x2="118" y2="72" {...S} className="stroke-emerald-500" /><path d="M 118 72 A 22 8 0 0 0 162 72" {...S} className="stroke-emerald-500" /><path d="M 75 95 L 120 95 L 128 88 L 83 88 Z" className="fill-amber-500/15 stroke-amber-500" /><path d="M 75 95 L 100 62 L 128 88" {...S} className="stroke-amber-500" /><T x={100} y={110} size={9}>أسطوانة ×3 = مخروط</T></g>),
  "similar-triangles": (<g><path d="M 25 95 L 95 95 L 70 40 Z" {...S} className="stroke-sky-500" /><path d="M 110 95 L 175 95 L 155 55 Z" {...S} className="stroke-amber-500" /><line x1="25" y1="95" x2="175" y2="95" {...S} className="stroke-muted-foreground" /><T x={55} y={108} size={9}>ظل العمود</T><T x={142} y={108} size={9}>ظل العصا</T><T x={98} y={30} size={9}>أز زاوية</T></g>),
  "circle-laws": (<g><circle cx="95" cy="60" r="40" {...S} className="stroke-sky-500" /><line x1="95" y1="60" x2="135" y2="60" {...S} className="stroke-muted-foreground" /><line x1="95" y1="20" x2="95" y2="60" {...S} className="stroke-amber-500" /><path d="M 95 60 A 40 40 0 0 1 123 32" {...S} className="stroke-rose-500" /><line x1="135" y1="60" x2="160" y2="60" {...S} className="stroke-emerald-500" /><T x={146} y={52} size={9}>مماس ⊥</T><T x={95} y={108} size={9}>مركزي = 2 × منعكسة</T></g>),
  "unit-circle-visual": (<g><circle cx="95" cy="58" r="38" {...S} className="stroke-sky-500" /><line x1="57" y1="58" x2="133" y2="58" {...S} className="stroke-muted-foreground" /><line x1="95" y1="20" x2="95" y2="96" {...S} className="stroke-muted-foreground" /><line x1="95" y1="58" x2="120" y2="28" {...S} className="stroke-primary" /><T x={128} y={24} size={9}>(جتا، جا)</T><T x={62} y={85} size={9}>كل الدوال موجبة</T></g>),
  "slope-plane": (<g><line x1="25" y1="92" x2="180" y2="92" {...S} className="stroke-muted-foreground" /><line x1="35" y1="95" x2="35" y2="25" {...S} className="stroke-muted-foreground" /><line x1="45" y1="85" x2="165" y2="30" {...S} className="stroke-primary" /><path d="M 60 85 L 85 85 L 85 78" {...S} className="stroke-amber-500" /><T x={115} y={60} size={9}>m = Δy/Δx</T><T x={100} y={108} size={9}>المساحة تحت v-t = الإزاحة</T></g>),
  "si-prefix-ladder": (<g>{[0, 1, 2, 3].map((i) => (<g key={i}><rect x="40" y={30 + i * 18} width="120" height="12" rx="3" className={i < 2 ? "fill-sky-500/20 stroke-sky-500" : "fill-amber-500/20 stroke-amber-500"} /><T x={100} y={40 + i * 18} size={8}>{["نانو 10⁻⁹", "ميكرو 10⁻⁶", "كيلو 10³", "ميجا 10⁶"][i]}</T></g>))}<T x={100} y={105} size={9}>خطوة سلم واحدة = ×10³</T></g>),
  "vector-resolve": (<g><line x1="40" y1="85" x2="140" y2="30" {...S} className="stroke-primary" strokeWidth="3" /><line x1="40" y1="85" x2="140" y2="85" {...S} className="stroke-amber-500" /><line x1="140" y1="85" x2="140" y2="30" {...S} strokeDasharray="4 3" className="stroke-emerald-500" /><path d="M 65 72 A 25 25 0 0 0 62 66" {...S} className="stroke-rose-500" /><T x={75} y={62} size={9}>θ</T><T x={90} y={100} size={9}>Fx = F cosθ · Fy = F sinθ</T></g>),
};

export function ModuleVisual({ visual, className }: { visual: string; className?: string }) {
  const drawing = VISUALS[visual];
  if (!drawing) return null;
  return (
    <svg viewBox="0 0 200 120" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      {drawing}
    </svg>
  );
}
