import type { Metadata } from "next";
import { MatrixSolverView } from "./matrix-solver-view";

export const metadata: Metadata = {
  title: "حلّال المصفوفات والمحددات خطوة بخطوة | معامل M2Y",
  description:
    "حلّال تفاعلي بالمصفوفات لمنهج الثانوية: المحدد 2×2 و3×3 بخطوات عربية، المعكوس بطريقة الملحق، الضرب والمنقول، وقاعدة كرامر للأنظمة الخطية مع معالجة المصفوفة الشاذة.",
};

/** Matrix & determinant solver page — Wave SCHOOL-SIMS-ARMY. */
export default function MatrixSolverPage() {
  return <MatrixSolverView />;
}
