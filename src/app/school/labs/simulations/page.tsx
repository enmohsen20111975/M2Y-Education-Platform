import type { Metadata } from "next";
import { SimulationsLabView } from "./simulations-lab-view";

export const metadata: Metadata = {
  title: "المحاكيات العلمية التفاعلية والإنفوجرافيك | معامل M2Y",
  description:
    "عشر محاكاة تفاعلية لمنهج الثانوية العامة: قانون أوم وتوصيل المقاومات، كيرشوف، فاراداي، رنين RLC، الكهروضوئي، البوابات المنطقية، المشتقة، التكامل، أرجاند، والمتجهات في الفضاء.",
};

/** Scientific simulations & infographics lab page — Wave SCHOOL-SIMS-ARMY. */
export default function SimulationsLabPage() {
  return <SimulationsLabView />;
}
