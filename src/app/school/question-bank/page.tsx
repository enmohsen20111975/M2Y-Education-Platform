import type { Metadata } from "next";
import { Suspense } from "react";
import { StatusBanner } from "@/components/shared/status-banner";
import {
  getQuestionBankOverview,
  listQuestionBankQuestions,
} from "@/domains/school/question-bank/question-bank-service";
import { QuestionBankView } from "./question-bank-view";

export const metadata: Metadata = {
  title: "بنك الأسئلة وتشخيص نقاط الضعف — الثانوية العامة | M2Y Education",
  description:
    "جناح التدريب والامتحانات للثانوية العامة المصرية: تدريب موجّه على أي وحدة أو درس بتصحيح فوري وشرح خطوة بخطوة، واختبار تشخيصي موقّت يمزج أسئلة كل الوحدات ثم يحدد نقاط ضعفك بدقة ويربطك بدرسها وبطاقة تلخيصها ومسار التأسيس.",
};

/**
 * Question-bank page (Wave S4-CHROME) — server-loaded canonical bank,
 * client workbench. The view reads ?subject=&unit= via useSearchParams, so
 * it renders inside a Suspense boundary (static-prerender requirement).
 */
export default function QuestionBankPage() {
  const overview = getQuestionBankOverview();
  const questions = listQuestionBankQuestions();
  if (overview.totalQuestions === 0) {
    return <StatusBanner state="empty" message="لم يُنشر أي سؤال في بنك الأسئلة بعد." />;
  }
  return (
    <Suspense fallback={<StatusBanner state="loading" />}>
      <QuestionBankView overview={overview} questions={questions} />
    </Suspense>
  );
}
