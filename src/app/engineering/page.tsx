import type { Metadata } from "next";
import { EngineeringCatalogView } from "./catalog-view";

export const metadata: Metadata = {
  title: "الأدوات الهندسية | M2Y Education",
  description: "حاسبات ومحاكيات هندسية معتمدة عبر عقد موحد: كهربائية، ميكانيكية، هيدروليكية، اعتمادية.",
};

/** Engineering tools catalog — Wave W5 UI over the canonical W5 registry API. */
export default function EngineeringPage() {
  return <EngineeringCatalogView />;
}
