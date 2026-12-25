import type { Metadata } from "next";
import { SchoolHubView } from "./hub-view";

export const metadata: Metadata = {
  title: "الثانوية العامة — رياضيات وفيزياء | M2Y Education",
  description: "منهج منظم للعلمي رياضة: وحدات ودروس وحلابات تفاعلية وتدريبات مصححة على الخادم.",
};

/** School hub — Wave W6 UI over the canonical curriculum overview API. */
export default function SchoolPage() {
  return <SchoolHubView />;
}
