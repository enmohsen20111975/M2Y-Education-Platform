import type { Metadata } from "next";
import { WhiteboardView } from "./whiteboard-view";

export const metadata: Metadata = {
  title: "السبورة الهندسية الحرة — رسم متجهي SVG | M2Y Education",
  description:
    "سبورة رسم هندسية حرة تعمل بالكامل داخل متصفحك: خط يد حر، خطوط وأسهم ومستطيلات ودوائر، كتل هندسية جاهزة (محرك، مضخة، صمام، مقاومة، مكثف، PLC) وملاحظات ثنائية اللغة، مع تراجع/إعادة ومحاذاة شبكة و4 مخططات جاهزة وتصدير SVG/PNG/JSON — بدون خوادم وبدون ذكاء اصطناعي.",
};

/** Freehand Engineering Whiteboard page (S3-OPERA MEGA-F) — client-only. */
export default function WhiteboardPage() {
  return <WhiteboardView />;
}
