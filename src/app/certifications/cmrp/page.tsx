import type { Metadata } from "next";
import { CmrpCourseView } from "./course-view";

export const metadata: Metadata = {
  title: "CMRP — المسار التدريبي | M2Y Education",
};

/** CMRP learner course workspace (public overview + per-user progress/access). */
export default function CmrpCoursePage() {
  return <CmrpCourseView />;
}
