import type { Metadata } from "next";
import { FormulasStudio } from "./formulas-view";

export const metadata: Metadata = {
  title: "موسوعة القوانين البصرية المجمّعة — رياضيات وفيزياء الثانوية | M2Y Education",
  description:
    "مرجع بصري موحّد لأكثر من 90 قانونًا عبر 9 فروع: التأسيس، التفاضل والتكامل، الجبر، الهندسة الفراغية، الاستاتيكا، الديناميكا، الكهربية التيارية، المغناطيسية والتيار المتردد، والفيزياء الحديثة — بحث فوري بالعربي والرموز، رسوم SVG لكل قانون، وحدات المتغيرات، ومتى تستخدمه، وطباعة الورقة المرجعية بنقرة واحدة.",
};

/** S3-FOX Part 2 — unified visual formula encyclopedia hub. */
export default function SchoolFormulasPage() {
  return <FormulasStudio />;
}
