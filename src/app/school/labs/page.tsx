import type { Metadata } from "next";
import { SchoolLabsView } from "./labs-view";

export const metadata: Metadata = {
  title: "المعامل التفاعلية — رياضيات وفيزياء | M2Y Education",
  description:
    "معامل تعلم نشط: راسم دوال تفاعلي، مختبر مقذوفات، مختبر المحاكيات العلمية والإنفوجرافيك، وحلّال المصفوفات والمحددات خطوة بخطوة.",
};

/** Server wrapper: SEO metadata + the bilingual client labs view (S1-FOX). */
export default function SchoolLabsPage() {
  return <SchoolLabsView />;
}
