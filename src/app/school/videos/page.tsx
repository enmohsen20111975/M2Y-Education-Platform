import type { Metadata } from "next";
import { VideoLibraryView } from "./video-library-view";

export const metadata: Metadata = {
  title: "مكتبة الفيديوهات التعليمية وخريطة أولى وثانية ثانوي | M2Y Education",
  description:
    "400 درس فيديو لمدرّسي المرحلة الثانوية المصرية عبر مشغّل يوتيوب محسّن للخصوصية، خريطة مناهج رسمية لأولى وثانية ثانوي (31 كتاباً/506 وحدات/498 درساً)، واختبارات سريعة إضافية.",
};

/**
 * School video academy portal (P2-SCHOOL-VIDEOS-AND-GRADES): searchable
 * video library, curriculum outline map, and quick practice quizzes.
 */
export default function SchoolVideosPage() {
  return <VideoLibraryView />;
}
