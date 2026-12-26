import type { ReactNode } from "react";

/**
 * Technical SVG diagram presets (S2-FOX) — pure React SVG elements only
 * (zero dangerouslySetInnerHTML). Each preset is a fixed, labeled illustration
 * inside a 400×240 viewBox; DiagramBlock renders it responsively and RTL-safe
 * (absolute coordinates are direction-neutral, <text> shapes Arabic natively).
 */
const S = { stroke: "currentColor", strokeWidth: 2, fill: "none" } as const;
const Arrow = ({ id }: { id: string }) => (
  <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" /></marker>
);
const T = ({ x, y, children, size = 12 }: { x: number; y: number; children: ReactNode; size?: number }) => (<text x={x} y={y} fontSize={size} textAnchor="middle" fill="currentColor" className="fill-current opacity-90">{children}</text>);

const P: Record<string, ReactNode> = {
  argand: (<g>
    <Arrow id="ax-a" /><line x1="30" y1="120" x2="370" y2="120" {...S} markerEnd="url(#ax-a)" />
    <line x1="200" y1="220" x2="200" y2="30" {...S} markerEnd="url(#ax-a)" />
    <line x1="200" y1="120" x2="330" y2="50" {...S} strokeDasharray="5 4" className="stroke-primary" markerEnd="url(#ax-a)" />
    <circle cx="330" cy="50" r="6" className="fill-primary text-primary" /><T x={345} y={42}>z = a + bi</T>
    <path d="M 240 120 A 40 40 0 0 0 232 96" {...S} className="stroke-amber-500" /><T x={262} y={102} size={11}>θ</T>
    <T x={355} y={132}>Re</T><T x={212} y={40}>Im</T>
  </g>),
  "vector-3d": (<g>
    <Arrow id="ax-v" /><line x1="60" y1="200" x2="340" y2="200" {...S} markerEnd="url(#ax-v)" />
    <line x1="60" y1="200" x2="60" y2="40" {...S} markerEnd="url(#ax-v)" />
    <line x1="60" y1="200" x2="170" y2="140" {...S} markerEnd="url(#ax-v)" />
    <line x1="60" y1="200" x2="280" y2="60" {...S} strokeDasharray="6 4" className="stroke-primary" markerEnd="url(#ax-v)" />
    <line x1="280" y1="60" x2="280" y2="200" {...S} strokeDasharray="4 4" className="stroke-muted-foreground" />
    <line x1="280" y1="60" x2="170" y2="140" {...S} strokeDasharray="4 4" className="stroke-muted-foreground" />
    <T x={345} y={215}>x</T><T x={50} y={40}>z</T><T x={180} y={150}>y</T><T x={295} y={55} size={11}>v⃗</T>
  </g>),
  parabola: (<g>
    <Arrow id="ax-p" /><line x1="30" y1="210" x2="370" y2="210" {...S} markerEnd="url(#ax-p)" />
    <line x1="200" y1="220" x2="200" y2="25" {...S} markerEnd="url(#ax-p)" />
    <path d="M 80 60 Q 200 320 320 60" {...S} className="stroke-primary" />
    <circle cx="122" cy="210" r="5" className="fill-emerald-500 text-emerald-500" /><circle cx="278" cy="210" r="5" className="fill-emerald-500 text-emerald-500" />
    <T x={122} y={235} size={11}>x₁</T><T x={278} y={235} size={11}>x₂</T><T x={200} y={45} size={11}>الرأس</T>
    <T x={90} y={180} size={11}>Δ &gt; 0: قطعان</T>
  </g>),
  "limits-tangent": (<g>
    <Arrow id="ax-l" /><line x1="30" y1="210" x2="370" y2="210" {...S} markerEnd="url(#ax-l)" />
    <line x1="60" y1="220" x2="60" y2="25" {...S} markerEnd="url(#ax-l)" />
    <path d="M 60 190 Q 180 200 260 100 T 360 50" {...S} className="stroke-primary" />
    <line x1="140" y1="176" x2="330" y2="38" {...S} strokeDasharray="5 4" className="stroke-amber-500" />
    <line x1="150" y1="175" x2="250" y2="112" {...S} className="stroke-rose-500" />
    <circle cx="150" cy="175" r="5" className="fill-primary text-primary" />
    <T x={215} y={140} size={11}>قاطع</T><T x={320} y={70} size={11}>مماس</T><T x={160} y={205} size={11}>a</T>
  </g>),
  "extrema-curve": (<g>
    <line x1="30" y1="120" x2="370" y2="120" {...S} className="stroke-muted-foreground" />
    <path d="M 40 80 Q 110 40 170 120 T 300 70 T 370 110" {...S} className="stroke-primary" />
    <circle cx="110" cy="65" r="6" className="fill-emerald-500 text-emerald-500" /><circle cx="237" cy="105" r="6" className="fill-rose-500 text-rose-500" />
    <T x={110} y={45} size={11}>عظمى f″ &lt; 0</T><T x={240} y={135} size={11}>دنيا f″ &gt; 0</T>
    <T x={345} y={100} size={11}>انقلاب</T>
  </g>),
  "area-curve": (<g>
    <Arrow id="ax-ar" /><line x1="30" y1="190" x2="370" y2="190" {...S} markerEnd="url(#ax-ar)" />
    <path d="M 70 190 Q 200 40 330 170 L 330 190 Z" className="fill-primary/20 stroke-primary" strokeWidth="2" />
    <line x1="70" y1="190" x2="70" y2="170" {...S} className="stroke-amber-500" /><line x1="330" y1="190" x2="330" y2="172" {...S} className="stroke-amber-500" />
    <T x={70} y={212} size={11}>a</T><T x={330} y={212} size={11}>b</T><T x={200} y={105} size={12}>∫ f(x) dx</T>
  </g>),
  "unit-circle": (<g>
    <circle cx="200" cy="120" r="80" {...S} className="stroke-primary" />
    <line x1="110" y1="120" x2="290" y2="120" {...S} className="stroke-muted-foreground" /><line x1="200" y1="30" x2="200" y2="210" {...S} className="stroke-muted-foreground" />
    <line x1="200" y1="120" x2="257" y2="63" {...S} className="stroke-amber-500" /><circle cx="257" cy="63" r="5" className="fill-primary text-primary" />
    <path d="M 230 120 A 30 30 0 0 0 221 99" {...S} className="stroke-rose-500" /><T x={248} y={103} size={11}>θ</T>
    <T x={277} y={58} size={11}>(cosθ, sinθ)</T>
  </g>),
  "sine-law": (<g>
    <path d="M 80 190 L 320 190 L 250 55 Z" {...S} className="stroke-primary" fill="none" />
    <circle cx="185" cy="120" r="78" {...S} strokeDasharray="4 5" className="stroke-amber-500" />
    <T x={70} y={208} size={12}>B</T><T x={330} y={208} size={12}>C</T><T x={250} y={45} size={12}>A</T>
    <T x={200} y={208} size={11}>b</T><T x={295} y={125} size={11}>a</T><T x={150} y={115} size={11}>c</T>
    <T x={300} y={40} size={11}>R محيطة</T>
  </g>),
  "direction-cosines": (<g>
    <Arrow id="ax-d" /><line x1="200" y1="120" x2="370" y2="120" {...S} markerEnd="url(#ax-d)" />
    <line x1="200" y1="120" x2="200" y2="30" {...S} markerEnd="url(#ax-d)" />
    <line x1="200" y1="120" x2="60" y2="200" {...S} markerEnd="url(#ax-d)" />
    <line x1="200" y1="120" x2="330" y2="55" {...S} className="stroke-primary" markerEnd="url(#ax-d)" />
    <T x={375} y={125}>x</T><T x={200} y={25}>y</T><T x={50} y={212}>z</T>
    <T x={280} y={70} size={11}>α</T><T x={215} y={70} size={11}>β</T><T x={115} y={150} size={11}>γ</T>
  </g>),
  "normal-curve": (<g>
    <line x1="30" y1="190" x2="370" y2="190" {...S} className="stroke-muted-foreground" /><line x1="200" y1="190" x2="200" y2="40" {...S} className="stroke-muted-foreground" />
    <path d="M 40 185 Q 130 180 160 120 Q 200 30 240 120 Q 270 180 360 185" {...S} className="stroke-primary" />
    <line x1="200" y1="60" x2="200" y2="190" {...S} strokeDasharray="4 4" className="stroke-amber-500" />
    <T x={200} y={52} size={11}>μ</T><T x={140} y={212} size={11}>−σ</T><T x={265} y={212} size={11}>+σ</T>
    <T x={200} y={230} size={11}>68% بين ±σ</T>
  </g>),
  "incline-friction": (<g>
    <Arrow id="ax-i" /><path d="M 40 200 L 360 200 L 360 80 Z" {...S} className="stroke-muted-foreground" />
    <rect x="200" y="110" width="44" height="26" className="fill-primary/15 stroke-primary" transform="rotate(18 222 123)" />
    <line x1="222" y1="123" x2="290" y2="150" {...S} className="stroke-rose-500" markerEnd="url(#ax-i)" />
    <line x1="222" y1="123" x2="200" y2="180" {...S} className="stroke-emerald-500" markerEnd="url(#ax-i)" />
    <T x={315} y={165} size={11}>mg sinθ</T><T x={180} y={195} size={11}>N</T>
    <T x={120} y={120} size={11}>θ</T><T x={255} y={95} size={11}>الاحتكاك μN</T>
  </g>),
  "lever-moment": (<g>
    <line x1="60" y1="120" x2="340" y2="120" {...S} className="stroke-primary" strokeWidth="4" />
    <path d="M 195 120 L 185 145 L 205 145 Z" className="fill-amber-500 text-amber-500" />
    <line x1="90" y1="120" x2="90" y2="70" {...S} className="stroke-emerald-500" markerEnd="url(#ax-a)" />
    <line x1="310" y1="120" x2="310" y2="170" {...S} className="stroke-rose-500" markerEnd="url(#ax-a)" />
    <T x={90} y={60} size={11}>F₁</T><T x={310} y={188} size={11}>F₂</T><T x={195} y={165} size={11}>ارتكاز</T>
    <T x={140} y={105} size={11}>d₁</T><T x={255} y={105} size={11}>d₂</T><T x={195} y={215} size={11}>F₁d₁ = F₂d₂</T>
  </g>),
  "newton-blocks": (<g>
    <rect x="80" y="100" width="70" height="55" className="fill-primary/15 stroke-primary" />
    <rect x="220" y="100" width="70" height="55" className="fill-primary/15 stroke-primary" />
    <line x1="150" y1="127" x2="220" y2="127" {...S} className="stroke-amber-500" />
    <line x1="290" y1="127" x2="355" y2="127" {...S} markerEnd="url(#ax-a)" /><T x={335} y={115} size={11}>F</T>
    <T x={185} y={115} size={11}>T</T><T x={115} y={135} size={11}>m₁</T><T x={255} y={135} size={11}>m₂</T>
    <T x={200} y={205} size={11}>a = F / (m₁ + m₂)</T>
  </g>),
  pulley: (<g>
    <circle cx="200" cy="60" r="28" {...S} className="stroke-primary" />
    <line x1="128" y1="60" x2="128" y2="190" {...S} className="stroke-amber-500" /><line x1="272" y1="60" x2="272" y2="120" {...S} className="stroke-amber-500" />
    <rect x="100" y="190" width="56" height="30" className="fill-primary/15 stroke-primary" />
    <rect x="244" y="120" width="56" height="30" className="fill-primary/15 stroke-primary" />
    <T x={128} y={210} size={11}>m₁</T><T x={272} y={140} size={11}>m₂</T><T x={245} y={42} size={11}>بكرة</T>
    <T x={200} y={225} size={11}>a = m₂g / (m₁ + m₂)</T>
  </g>),
  collision: (<g>
    <circle cx="90" cy="120" r="26" className="fill-emerald-500/20 stroke-emerald-500" /><circle cx="300" cy="120" r="20" className="fill-rose-500/20 stroke-rose-500" />
    <Arrow id="ax-c" /><line x1="118" y1="120" x2="180" y2="120" {...S} className="stroke-emerald-500" markerEnd="url(#ax-c)" />
    <line x1="278" y1="120" x2="230" y2="120" {...S} className="stroke-rose-500" markerEnd="url(#ax-c)" />
    <T x={90} y={160} size={11}>m₁ u₁</T><T x={300} y={160} size={11}>m₂ u₂</T>
    <T x={200} y={60} size={12}>m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂</T><T x={200} y={215} size={11}>قبل → بعد (الزخم محفوظ)</T>
  </g>),
  "motion-graphs": (<g>
    <Arrow id="ax-m" /><line x1="50" y1="190" x2="360" y2="190" {...S} markerEnd="url(#ax-m)" /><line x1="50" y1="190" x2="50" y2="35" {...S} markerEnd="url(#ax-m)" />
    <line x1="50" y1="160" x2="200" y2="80" {...S} className="stroke-primary" /><line x1="200" y1="80" x2="330" y2="80" {...S} className="stroke-emerald-500" />
    <path d="M 200 80 L 200 190" {...S} strokeDasharray="4 4" className="stroke-muted-foreground" />
    <T x={345} y={205}>t</T><T x={35} y={45}>v</T><T x={150} y={110} size={11}>الميل = a</T><T x={270} y={140} size={11}>المساحة = Δx</T>
  </g>),
  projectile: (<g>
    <Arrow id="ax-j" /><line x1="30" y1="200" x2="370" y2="200" {...S} markerEnd="url(#ax-j)" />
    <path d="M 40 200 Q 200 20 360 200" {...S} className="stroke-primary" strokeDasharray="7 5" />
    <circle cx="40" cy="200" r="6" className="fill-primary text-primary" />
    <line x1="40" y1="200" x2="90" y2="160" {...S} className="stroke-emerald-500" markerEnd="url(#ax-j)" />
    <line x1="40" y1="200" x2="90" y2="200" {...S} className="stroke-amber-500" markerEnd="url(#ax-j)" />
    <T x={110} y={150} size={11}>v₀</T><T x={105} y={215} size={11}>vx ثابتة</T><T x={200} y={55} size={11}>vy تتغير بـ g</T>
    <T x={200} y={225} size={11}>المسار: قطع مكافئ</T>
  </g>),
  centripetal: (<g>
    <circle cx="200" cy="125" r="80" {...S} className="stroke-primary" strokeDasharray="6 5" />
    <circle cx="280" cy="125" r="7" className="fill-primary text-primary" />
    <line x1="280" y1="125" x2="352" y2="125" {...S} className="stroke-amber-500" markerEnd="url(#ax-a)" />
    <line x1="280" y1="125" x2="215" y2="125" {...S} className="stroke-rose-500" markerEnd="url(#ax-a)" />
    <T x={365} y={130} size={11}>v مماس</T><T x={185} y={112} size={11}>F نحو المركز</T>
    <T x={200} y={230} size={11}>a = v²/r</T>
  </g>),
  "continuity-pipe": (<g>
    <path d="M 40 80 L 160 80 L 260 105 L 360 105 M 40 160 L 160 160 L 260 145 L 360 145" {...S} className="stroke-primary" />
    <Arrow id="ax-co" /><line x1="70" y1="120" x2="130" y2="120" {...S} className="stroke-emerald-500" markerEnd="url(#ax-co)" />
    <line x1="290" y1="125" x2="345" y2="125" {...S} className="stroke-rose-500" markerEnd="url(#ax-co)" />
    <T x={100} y={60} size={11}>A₁ واسع — v₁ أقل</T><T x={310} y={90} size={11}>A₂ ضيق — v₂ أكبر</T>
    <T x={200} y={215} size={12}>A₁v₁ = A₂v₂</T>
  </g>),
  pendulum: (<g>
    <line x1="120" y1="40" x2="280" y2="40" {...S} className="stroke-muted-foreground" />
    <line x1="200" y1="40" x2="200" y2="170" {...S} className="stroke-amber-500" />
    <line x1="200" y1="40" x2="270" y2="140" {...S} className="stroke-primary" /><circle cx="270" cy="140" r="10" className="fill-primary text-primary" />
    <path d="M 240 40 A 60 60 0 0 1 240 90" {...S} className="stroke-rose-500" />
    <T x={205} y={185} size={11}>التوازن</T><T x={292} y={130} size={11}>l</T><T x={255} y={60} size={11}>θ</T>
    <T x={200} y={220} size={11}>T = 2π√(l/g)</T>
  </g>),
  "wave-anatomy": (<g>
    <line x1="30" y1="120" x2="370" y2="120" {...S} className="stroke-muted-foreground" />
    <path d="M 40 120 Q 80 50 120 120 T 200 120 T 280 120 T 360 120" {...S} className="stroke-primary" />
    <line x1="80" y1="72" x2="160" y2="72" {...S} strokeDasharray="4 4" className="stroke-amber-500" />
    <line x1="80" y1="120" x2="80" y2="74" {...S} className="stroke-rose-500" />
    <T x={122} y={62} size={11}>λ</T><T x={60} y={95} size={11}>A</T><T x={122} y={45} size={11}>قمة</T><T x={122} y={140} size={11}>قاع</T>
    <T x={200} y={220} size={11}>v = f λ</T>
  </g>),
  refraction: (<g>
    <line x1="40" y1="130" x2="360" y2="130" {...S} className="stroke-muted-foreground" /><T x={350} y={150} size={10}>وسطان</T>
    <line x1="200" y1="30" x2="200" y2="230" {...S} strokeDasharray="4 4" className="stroke-muted-foreground" />
    <line x1="110" y1="40" x2="200" y2="130" {...S} className="stroke-primary" markerEnd="url(#ax-a)" />
    <line x1="200" y1="130" x2="252" y2="235" {...S} className="stroke-emerald-500" markerEnd="url(#ax-a)" />
    <line x1="200" y1="130" x2="140" y2="40" {...S} strokeDasharray="3 4" className="stroke-amber-500" />
    <T x={160} y={70} size={11}>θ₁</T><T x={232} y={180} size={11}>θ₂</T>
    <T x={290} y={60} size={11}>منعكس</T><T x={200} y={252} size={11}>n₁ sinθ₁ = n₂ sinθ₂</T>
  </g>),
  "ohm-circuit": (<g>
    <rect x="60" y="40" width="280" height="160" {...S} className="stroke-muted-foreground" />
    <rect x="230" y="95" width="60" height="30" className="fill-primary/15 stroke-primary" /><T x={260} y={115} size={11}>R</T>
    <path d="M 100 80 h 20 m 10 0 h 20 m 10 0 h 20" {...S} className="stroke-amber-500" /><T x={135} y={70} size={11}>بطارية V</T>
    <circle cx="160" cy="170" r="10" {...S} className="stroke-emerald-500" /><T x={160} y={192} size={10}>A</T>
    <T x={200} y={30} size={12}>I = V / R</T>
  </g>),
  "series-parallel": (<g>
    <line x1="50" y1="60" x2="160" y2="60" {...S} className="stroke-amber-500" /><rect x="160" y="45" width="70" height="30" className="fill-primary/15 stroke-primary" /><T x={195} y={65} size={11}>R₁</T>
    <line x1="230" y1="60" x2="340" y2="60" {...S} className="stroke-amber-500" /><rect x="340" y="60" width="14" height="100" {...S} className="stroke-amber-500" /><rect x="340" y="70" width="14" height="80" {...S} className="stroke-amber-500" />
    <line x1="160" y1="140" x2="290" y2="140" {...S} className="stroke-emerald-500" /><rect x="290" y="125" width="70" height="30" className="fill-primary/15 stroke-emerald-500" /><T x={325} y={145} size={11}>R₂</T>
    <line x1="50" y1="60" x2="50" y2="140" {...S} className="stroke-amber-500" /><line x1="50" y1="140" x2="160" y2="140" {...S} className="stroke-emerald-500" />
    <T x={195} y={105} size={11}>توالي: R = R₁ + R₂</T><T x={175} y={180} size={11}>توازي: الجهد مشترك</T>
  </g>),
  "flux-wire": (<g>
    <circle cx="200" cy="120" r="12" className="fill-primary text-primary" />
    <circle cx="200" cy="120" r="45" {...S} strokeDasharray="5 5" className="stroke-emerald-500" />
    <circle cx="200" cy="120" r="75" {...S} strokeDasharray="5 5" className="stroke-emerald-500" />
    <circle cx="200" cy="120" r="100" {...S} strokeDasharray="5 5" className="stroke-emerald-500" />
    <T x={200} y={124} size={11}>I ⊙</T><T x={262} y={70} size={11}>B</T><T x={315} y={120} size={11}>r</T>
    <T x={200} y={232} size={11}>B = μ₀I / 2πr</T>
  </g>),
  "faraday-coil": (<g>
    <path d="M 150 190 q 12 -35 0 -70 q -12 -35 0 -70" {...S} className="stroke-primary" />
    <path d="M 170 190 q 12 -35 0 -70 q -12 -35 0 -70" {...S} className="stroke-primary" />
    <path d="M 190 190 q 12 -35 0 -70 q -12 -35 0 -70" {...S} className="stroke-primary" />
    <rect x="90" y="95" width="70" height="55" rx="26" className="fill-rose-500/25 stroke-rose-500" /><T x={125} y={127} size={11}>N</T>
    <Arrow id="ax-f" /><line x1="80" y1="122" x2="45" y2="122" {...S} className="stroke-rose-500" markerEnd="url(#ax-f)" />
    <T x={200} y={60} size={11}>ΔΦ → ε = −N ΔΦ/Δt</T><T x={250} y={215} size={11}>لنز: يعاكس التغير</T>
  </g>),
  "dynamo-transformer": (<g>
    <circle cx="110" cy="110" r="45" {...S} className="stroke-primary" /><line x1="110" y1="110" x2="145" y2="85" {...S} className="stroke-amber-500" />
    <T x={110} y={180} size={11}>ملف دوار — e=NBAω</T>
    <circle cx="285" cy="80" r="28" {...S} className="stroke-emerald-500" /><circle cx="285" cy="145" r="28" {...S} className="stroke-rose-500" />
    <line x1="285" y1="108" x2="285" y2="117" {...S} className="stroke-amber-500" />
    <T x={285} y={70} size={11}>Np</T><T x={285} y={140} size={11}>Ns</T>
    <T x={285} y={195} size={11}>Vs/Vp = Ns/Np</T>
  </g>),
  "rlc-phasor": (<g>
    <Arrow id="ax-r" /><line x1="200" y1="130" x2="360" y2="130" {...S} markerEnd="url(#ax-r)" /><line x1="200" y1="130" x2="200" y2="35" {...S} markerEnd="url(#ax-r)" />
    <line x1="200" y1="130" x2="330" y2="130" {...S} className="stroke-amber-500" /><T x={265} y={145} size={11}>R</T>
    <line x1="330" y1="130" x2="330" y2="60" {...S} className="stroke-emerald-500" /><T x={345} y={90} size={11}>X_L</T>
    <line x1="330" y1="130" x2="330" y2="195" {...S} className="stroke-rose-500" strokeDasharray="5 4" /><T x={345} y={185} size={11}>X_C</T>
    <T x={150} y={60} size={12}>Z = √(R² + (X_L−X_C)²)</T>
  </g>),
  "resonance-curve": (<g>
    <Arrow id="ax-re" /><line x1="40" y1="180" x2="360" y2="180" {...S} markerEnd="url(#ax-re)" /><line x1="40" y1="180" x2="40" y2="40" {...S} markerEnd="url(#ax-re)" />
    <path d="M 60 170 Q 180 165 200 60 Q 220 165 340 170" {...S} className="stroke-primary" />
    <line x1="200" y1="60" x2="200" y2="180" {...S} strokeDasharray="4 4" className="stroke-amber-500" />
    <T x={200} y={50} size={11}>f₀</T><T x={55} y={50}>I</T><T x={345} y={205}>f</T>
    <T x={200} y={228} size={11}>عند الرنين: Z = R</T>
  </g>),
  photoelectric: (<g>
    <rect x="60" y="70" width="26" height="110" className="fill-primary/20 stroke-primary" /><T x={73} y={205} size={11}>معدن</T>
    <Arrow id="ax-ph" />
    {[70, 95, 120].map((y) => (<line key={y} x1="150" y1={y} x2="92" y2="118" {...S} className="stroke-amber-500" markerEnd="url(#ax-ph)" />))}
    <circle cx="230" cy="90" r="6" className="fill-emerald-500 text-emerald-500" /><Arrow id="ax-ph2" />
    <line x1="238" y1="88" x2="330" y2="55" {...S} className="stroke-emerald-500" markerEnd="url(#ax-ph2)" />
    <T x={255} y={40} size={11}>e⁻ (Ek)</T><T x={150} y={240} size={11}>hf = W₀ + Ek</T>
  </g>),
  "bohr-levels": (<g>
    <line x1="120" y1="45" x2="280" y2="45" {...S} className="stroke-muted-foreground" /><T x={295} y={50} size={11}>n=∞ 0</T>
    <line x1="150" y1="95" x2="280" y2="95" {...S} className="stroke-muted-foreground" /><T x={295} y={100} size={11}>n=3</T>
    <line x1="170" y1="145" x2="280" y2="145" {...S} className="stroke-muted-foreground" /><T x={295} y={150} size={11}>n=2</T>
    <line x1="200" y1="200" x2="280" y2="200" {...S} className="stroke-muted-foreground" /><T x={295} y={205} size={11}>n=1 −13.6</T>
    <Arrow id="ax-b" /><line x1="190" y1="145" x2="190" y2="200" {...S} className="stroke-rose-500" markerEnd="url(#ax-b)" />
    <T x={130} y={180} size={11}>انبعاث hf</T><T x={190} y={60} size={10}>Eₙ = −13.6/n²</T>
  </g>),
  "laser-levels": (<g>
    <line x1="120" y1="70" x2="260" y2="70" {...S} className="stroke-rose-500" /><T x={280} y={75} size={11}>N₂ (مضخوخ)</T>
    <line x1="120" y1="160" x2="260" y2="160" {...S} className="stroke-emerald-500" /><T x={280} y={165} size={11}>N₁</T>
    <Arrow id="ax-ls" /><line x1="180" y1="70" x2="180" y2="160" {...S} className="stroke-primary" markerEnd="url(#ax-ls)" />
    <line x1="120" y1="115" x2="90" y2="115" {...S} className="stroke-amber-500" markerEnd="url(#ax-ls)" /><line x1="240" y1="115" x2="280" y2="115" {...S} className="stroke-amber-500" markerEnd="url(#ax-ls)" />
    <T x={145} y={105} size={10}>hf</T><T x={200} y={205} size={11}>N₂ &gt; N₁ → تضخم</T>
  </g>),
  "pn-junction": (<g>
    <rect x="60" y="80" width="130" height="80" className="fill-sky-500/15 stroke-sky-500" />
    <rect x="210" y="80" width="130" height="80" className="fill-rose-500/15 stroke-rose-500" />
    <T x={125} y={115} size={13}>النوع N</T><T x={275} y={115} size={13}>النوع P</T>
    <T x={125} y={140} size={11}>إلكترونات</T><T x={275} y={140} size={11}>ثقوب</T>
    <rect x="185" y="80" width="30" height="80" className="fill-amber-500/25 stroke-amber-500" /><T x={200} y={185} size={10}>الحاجز ≈ 0.7V</T>
  </g>),
  transistor: (<g>
    <circle cx="200" cy="120" r="60" {...S} className="stroke-primary" />
    <line x1="170" y1="120" x2="110" y2="120" {...S} className="stroke-amber-500" /><T x={95} y={112} size={11}>B</T>
    <line x1="200" y1="90" x2="200" y2="40" {...S} className="stroke-emerald-500" /><T x={215} y={50} size={11}>C</T>
    <line x1="200" y1="150" x2="200" y2="200" {...S} className="stroke-rose-500" /><T x={215} y={195} size={11}>E</T>
    <T x={200} y={232} size={11}>I_B صغير يتحكم في I_C كبير</T>
  </g>),
  "logic-gates": (<g>
    <path d="M 60 60 h 30 a 25 25 0 0 1 0 50 h -30 z" {...S} className="stroke-primary" /><T x={80} y={92} size={12}>AND</T>
    <path d="M 150 60 h 30 a 25 25 0 0 1 0 50 l -30 0 z" {...S} className="stroke-emerald-500" /><T x={170} y={92} size={12}>OR</T>
    <path d="M 240 60 h 26 l 14 25 l -14 25 h -26 z" {...S} className="stroke-rose-500" /><circle cx="288" cy="85" r="6" {...S} className="stroke-rose-500" /><T x={258} y={115} size={12}>NOT</T>
    <path d="M 80 150 h 28 a 22 22 0 0 1 0 44 h -28 z" {...S} className="stroke-amber-500" /><path d="M 108 150 a 22 22 0 0 1 0 44" {...S} className="stroke-amber-500" /><T x={98} y={177} size={12}>XOR</T>
    <T x={230} y={177} size={11}>1 فقط عند الاختلاف</T>
  </g>),
};

export const SVG_PRESET_IDS = Object.keys(P);
export function hasPreset(id: string): boolean {
  return P.hasOwnProperty(id);
}
const ARROW_IDS = ["ax-a", "ax-v", "ax-p", "ax-l", "ax-ar", "ax-i", "ax-c", "ax-m", "ax-j", "ax-co", "ax-f", "ax-r", "ax-re", "ax-ph", "ax-ph2", "ax-b", "ax-ls", "ax-d"];
/** Renders one preset inside a responsive, RTL-safe SVG frame. */
export function DiagramPreset({ preset }: { preset: string }) {
  const content = P[preset];
  if (!content) return null;
  return (
    <svg viewBox="0 0 400 240" className="mx-auto h-auto w-full max-w-2xl text-foreground" aria-hidden="true">
      <defs>{ARROW_IDS.map((id) => <Arrow key={id} id={id} />)}</defs>
      {content}
    </svg>
  );
}
