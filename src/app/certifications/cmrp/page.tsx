import type { Metadata } from "next";
import { loadCmrpContent } from "@/domains/certifications/cmrp-content";
import {
  cmrpPillarsArabicRatio,
  contentLanguageMode,
} from "@/domains/certifications/language-profile";
import { CmrpCourseView } from "./course-view";

export const metadata: Metadata = {
  title: "CMRP — المسار التدريبي | M2Y Education",
};

/** CMRP learner course workspace (public overview + per-user progress/access). */
export default function CmrpCoursePage() {
  const cmrp = loadCmrpContent();
  const ratio = cmrpPillarsArabicRatio(cmrp.pillars);
  return <CmrpCourseView languageMode={contentLanguageMode(ratio)} />;
}
