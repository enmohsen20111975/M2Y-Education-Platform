# 09 - خريطة حصاد الـ 49 محاكياً الجاهزة في `_sources/` ومحركات GitHub المفتوحة المصدر

> **المبدأ الذهبي من المالك (2026-12-26):** لا نبدأ من الصفر ولا نضيّع توكنز في إعادة اختراع العجلة. نبدأ دائماً من **الـ 49 محاكياً الجاهزاً بالفعل داخل `_sources/`** + **أقوى المشاريع مفتوحة المصدر على GitHub (MIT / Apache / CC-BY)**.

---

## 1. كنز الـ 49 محاكياً تفاعلياً الجاهزة بالفعل في `_sources/` (React/TSX/JSX)

### أ) 25 محاكياً هندسياً وعلمياً في `_sources/EngiSuite-Analytics/frontend-react/src/components/learning/simulations/` (`232 KB`) + مجلدا `learning_sub_codes/`
1. **الميكانيكا والإنشاءات والموائع (10 محاكيات):**
   - `BeamDeflection.jsx` (انحناء الكمرات وإجهاد العزم)
   - `StressStrain.jsx` (منحنى الإجهاد والانفعال للمواد)
   - `CompressionTest.jsx` (اختبار الانضغاط)
   - `ConcreteMix.jsx` (تصميم الخلطة الخرسانية)
   - `FluidFlow.jsx` (سريان الموائع)
   - `AirfoilLift.jsx` (قوة الرفع الديناميكي الهوائي)
   - `GearRatio.jsx` (نسبة التروس والعزم)
   - `TorqueSim.jsx` (العزم والقدرة الدورانية)
   - `HeatEngine.jsx` (دورة المحرك الحراري)
   - `PistonSim.jsx` (حركة المكبس والأسطوانة)
2. **الكهرباء والإلكترونيات والتحكم (`SINAMICS` + AC/DC — 9 محاكيات):**
   - `SinamicsInverterFlow.jsx`, `SinamicsMotorLab.jsx`, `SinamicsPIDLab.jsx` + مجلد `learning_sub_codes/sinamics-masterclass` (`712 KB`)
   - `Transformer3D.jsx` (محول كهربائي ثلاثي الأبعاد)
   - `SineWave.jsx` & `LissajousFigures.jsx` (الموجات الجيبية وأشكال ليساجو)
   - `OhmsLaw.jsx`, `SeriesParallel.jsx`, `LogicGates.jsx`
3. **الرياضيات والعلوم والهندسة الحركية (6 محاكيات + مختبر كامل):**
   - `AtomModel.jsx`, `ReactionRate.jsx`, `ProjectileMotion.jsx`, `DataPlotter.jsx`, `MandelbrotExplorer.jsx`
   - مجلد `learning_sub_codes/KineticGeometry-Lab` (مختبر الهندسة الحركية!)

### ب) 24 محاكياً للثانوية العامة في `_sources/education/src/components/{simulations,simulators}/` (React/TSX)
1. **الفيزياء (8 محاكيات جاهزة):**
   - `MagnetismSimulator.tsx` (المغناطيسية والحث الكهرومغناطيسي!)
   - `ElectricPotentialSimulator.tsx` (الجهد والمجال الكهربائي!)
   - `OpticsSimulator.tsx` (البصريات والمرايا والعدسات)
   - `FrictionSimulator.tsx` (الاحتكاك والحركة على سطح مائل!)
   - `WaveSimulator.tsx` / `WaveSimulation.tsx`
   - `CircuitSimulator.tsx` / `ElectricCircuitSimulation.tsx`
   - `ProjectileSimulator.tsx`, `MotionSimulation.tsx`
2. **الرياضيات (5 محاكيات جاهزة):**
   - `LimitsSimulator.tsx` (النهايات والاتصال!)
   - `TrigonometrySimulator.tsx` (حساب المثلثات ودائرة الوحدة!)
   - `GeometrySimulator.tsx` & `PolygonsSimulator.tsx` (الهندسة والمضلعات!)
   - `StatisticsSimulator.tsx` (الإحصاء والتوزيعات!)
3. **العلوم المتكاملة — أولى ثانوي (كيمياء وأحياء — 9 محاكيات جاهزة):**
   - `PeriodicTableSimulation.tsx`, `AtomicStructureSimulation.tsx`, `ChemicalBondSimulator.tsx`, `MolecularGeometrySimulator.tsx`, `ReactionBalancerSimulator.tsx`
   - `CellSimulation.tsx`, `DNASimulator.tsx`, `MitosisSimulator.tsx`, `PunnettSquareSimulator.tsx`

### ج) أصول أخرى جاهزة في `_sources/`:
- `_sources/pdf-scribe-tables` (`1.3 MB`) — استخراج الجداول من ملفات PDF إلى CSV/Excel داخل `/free-tools/pdf`.

---

## 2. أقوى المحركات المفتوحة المصدر على GitHub (لنبدأ من حيث انتهى الآخرون)

| المجال | المشروع / المكتبة على GitHub | الترخيص | الاستخدام المباشر في M2Y |
|---|---|---|---|
| **محرر المعادلات + الجبر الرمزي CAS** | **`mathlive`** (`arnog/mathlive`) + **`@cortex-js/compute-engine`** (أو **`nerdamer`**) | MIT | أفضل وأحدث من `algebrite`: لوحة مفاتيح رياضية تفاعلية كـ Desmos/Photomath + اشتقاق وتكامل وحل معادلات بالـ LaTeX مباشرة |
| **الهندسة التفاعلية والرسوم الرياضية** | **`jsxgraph`** (`jsxgraph/jsxgraph`) | LGPL/MIT | إنشاء رسوم هندسية تفاعلية (مثلثات، دوائر، متجهات، مماسات) لطلاب الثانوية العامة |
| **الرسوم البيانية والمنحنيات الهندسية** | **`echarts`** (`apache/echarts`) | Apache-2.0 | منحنيات المضخات `H-Q`، موثوقية `Weibull`، عزم المحرك، `Bode Plot`، وتحليل البيانات |
| **السبورة والمخططات النصية** | **`@excalidraw/excalidraw`** + **`mermaid`** (نمط `excalimath`) | MIT | سبورة هندسية حرة + مخططات نصية فورية (`/free-tools/whiteboard`) |
| **محاكاة الدوائر الحقيقية (SPICE WASM)** | **`eecircuit-engine`** (Ngspice WASM) | BSD/MIT | ترقية محاكي الكهرباء من DC فقط إلى **AC/Transient + ترانزستورات + Op-Amp** 100% في المتصفح |
| **محاكاة شبكات الموائع والأنابيب (WASM)** | **`epanet-js`** / **`FluidLab`** (`thepacket/fluidlab`) | MIT | ترقية المحاكي الهيدروليكي لشبكات مواسير ومضخات وخزانات وتحكم PID حقيقي |
| **محاكاة فيزياء وكيمياء عالمية مرجعية** | **PhET (`phetsims` / `scenerystack.org`)** + **`novasolver/physics-simulators`** | MIT / CC-BY | مرجع فيزيائي وهندسي مفتوح المصدر لـ 1,600+ محاكي ومعادلة |
| **موسوعة أدوات المتصفح المجانية (v2.0 Post-Launch)** | **`OpenJellyKit` (`OpenJellyKit/openjellykit`)** | MIT | مئات الأدوات Offline-First بالـ WebAssembly (`PDF, Images, Audio, Video, LaTeX, Data`) — مؤجلة رسمياً لما **بعد الإطلاق (`v2.0 SEO Growth`)** التزاماً بميثاق التجميد التجاري! |

---

## 3. خطة الحصاد الذكي للدفعة `Batch S3` (بصفر إعادة اختراع عجلة)

قبل إطلاق `Batch S3`، ننسخ الملفات المختارة فقط (خفيفة جداً: ~250 KB) إلى `staging-sources/s3-sims-harvest/` على `main` لكي يحصدها الفريق الـ 5 مباشرة بـ 100% دقة وتوفير 80% من التوكنز:
1. **براف (`Brave`):** حصاد **محاكيات الميكانيكا والإنشاءات والموائع الـ 10** من `EngiSuite-Analytics/simulations/` (`BeamDeflection`, `StressStrain`, `ConcreteMix`, `GearRatio`, `HeatEngine`, `AirfoilLift`, `FluidFlow`, `TorqueSim`, `PistonSim`, `CompressionTest`) داخل `/engineering/simulators/mechanical-civil`!
2. **فوكس (`Fox`):** حصاد **محاكيات الفيزياء والرياضيات الجاهزة الـ 11** من `_sources/education` (`Magnetism`, `ElectricPotential`, `Optics`, `Friction`, `Limits`, `Trigonometry`, `Geometry`, `Statistics`, `Wave`...) داخل `/school/labs/interactive-sims`!
3. **كروم (`Chrome`):** استكمال مهمة الثانوية المصيرية: **بنك الأسئلة المقالية + طريقتي الحل (مقالي + اختصار MCQ) + مسائل المستويات العليا** (بعد إنهاء `Batch S1`).
4. **أوبرا (`Opera`):** حصاد **`SINAMICS MasterClass` الكامل** (`SinamicsInverterFlow`, `SinamicsMotorLab`, `SinamicsPIDLab` + `Transformer3D` + `LissajousFigures`) داخل `/engineering/sinamics`!
5. **إدج (`Edge`):** دمج **`mathlive` + `@cortex-js/compute-engine` (أو `nerdamer`) + `echarts`** لبناء محطة الجبر الرمزي والمنحنيات الهندسية (Pump H-Q / Weibull / Bode / Motor Torque-Speed) + استخراج الجداول من PDF من `_sources/pdf-scribe-tables`!
