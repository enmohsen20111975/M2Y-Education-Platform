"use client";

import * as React from "react";
import {
  ChevronDown,
  Factory,
  FlaskConical,
  HardHat,
  MessageCircleQuestion,
  Sigma,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { MathFormula, MathText } from "@/components/shared/lesson/math-text";
import { resolveSiteUrl } from "@/core/security/site-url";
import {
  buildFaqPageJsonLd,
  getFieldArticle,
  type FieldArticle,
  type WorkedCase,
} from "@/domains/engineering/calculators/core/field-articles";

/**
 * Deep field article section (Wave S2 — Edge): the OmniCalculator-style human
 * layer beneath the calculator and the S1 Engineering Guide — practical
 * context, a real plant war story, a fully worked industrial case (KaTeX) and
 * an interactive FAQ with FAQPage JSON-LD structured data for Google rich
 * snippets (docs/08 competitive strategy). Every prose string flows through
 * the shared MathText engine so `$...$` math and Latin units/standards stay
 * BiDi-safe (`<bdi dir="ltr">`) inside Arabic text; locale switches fully
 * via useLocale().
 */

interface SectionCopy {
  title: string;
  contextTitle: string;
  warStoryTitle: string;
  workedCaseTitle: string;
  stepLabel: string;
  conclusionLabel: string;
  faqTitle: string;
  faqHint: string;
}

const SECTION_COPY: Record<"ar" | "en", SectionCopy> = {
  ar: {
    title: "من الميدان الهندسي: السياق والقصة وحساب واقعي",
    contextTitle: "السياق الهندسي العملي",
    warStoryTitle: "قصة من الميدان — غلطة حقيقية وثمنها",
    workedCaseTitle: "حالة صناعية محلولة خطوة بخطوة",
    stepLabel: "الخطوة",
    conclusionLabel: "الخلاصة الهندسية",
    faqTitle: "أسئلة المهندسين الحقيقية",
    faqHint: "أسئلة تُكتب فعلاً في البحث الهندسي — بإجابات من الخبرة الميدانية لا من الكتالوج.",
  },
  en: {
    title: "From the field: context, war story & a worked industrial case",
    contextTitle: "Practical engineering context",
    warStoryTitle: "War story from the plant — a real mistake and its price",
    workedCaseTitle: "Worked industrial case, step by step",
    stepLabel: "Step",
    conclusionLabel: "Engineering takeaway",
    faqTitle: "Real engineers' FAQs",
    faqHint: "Questions engineers actually type into search — answered from field experience, not catalogues.",
  },
};

/** Worked case renderer: numbered steps with display-mode KaTeX equations. */
function WorkedCaseBlock({
  workedCase,
  copy,
}: {
  workedCase: WorkedCase;
  copy: SectionCopy;
}) {
  return (
    <div className="space-y-3" dir="auto">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <FlaskConical className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        {workedCase.title}
      </h3>
      <MathText className="block text-sm leading-7 text-muted-foreground">
        {workedCase.setup}
      </MathText>
      <ol className="space-y-3">
        {workedCase.steps.map((step, index) => (
          <li key={index} className="rounded-lg border border-border/70 bg-muted/30 p-3">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-xs font-bold text-primary">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1 space-y-2">
                <MathText className="block text-sm leading-7">
                  {`${copy.stepLabel} ${index + 1}: ${step.text}`}
                </MathText>
                {step.latex ? <MathFormula latex={step.latex} className="text-base" /> : null}
              </div>
            </div>
          </li>
        ))}
      </ol>
      <div className="rounded-lg border-primary/40 bg-primary/5 p-3">
        <p className="text-sm font-semibold">{copy.conclusionLabel}</p>
        <MathText className="mt-1 block text-sm leading-7 text-muted-foreground">
          {workedCase.conclusion}
        </MathText>
      </div>
    </div>
  );
}

/** Single interactive FAQ row — accessible disclosure (aria-expanded). */
function FaqItem({
  question,
  answer,
  isOpen,
  onToggle,
  index,
}: {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
  index: number;
}) {
  const panelId = `faq-panel-${index}`;
  const buttonId = `faq-button-${index}`;
  return (
    <div className="rounded-lg border border-border/70">
      <button
        type="button"
        id={buttonId}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 p-3.5 text-start transition-colors hover:bg-accent/50"
      >
        <MathText className="text-sm font-medium leading-6">{question}</MathText>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>
      {isOpen ? (
        <div
          id={panelId}
          role="region"
          aria-labelledby={buttonId}
          className="border-t border-border/70 bg-muted/30 px-3.5 py-3"
        >
          <MathText className="block text-sm leading-7 text-muted-foreground">{answer}</MathText>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Full deep-field-article surface for one calculator slug. Renders nothing
 * when the slug has no article (defensive — tests enforce 100% coverage).
 */
export function FieldArticleSection({ slug }: { slug: string }) {
  const { locale, dir } = useLocale();
  const article: FieldArticle | undefined = getFieldArticle(slug);
  // Reset the open FAQ when the calculator or locale changes — render-time
  // state adjustment (React docs pattern), no effect, no cascading renders.
  const resetKey = `${slug}:${locale}`;
  const [lastKey, setLastKey] = React.useState(resetKey);
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);
  if (lastKey !== resetKey) {
    setLastKey(resetKey);
    setOpenFaq(0);
  }

  const jsonLd = React.useMemo(() => {
    if (!article) return null;
    return buildFaqPageJsonLd({
      slug: article.slug,
      faqs: article.faqs,
      locale,
      pageUrl: `${resolveSiteUrl()}/engineering/${article.slug}`,
    });
  }, [article, locale]);

  if (!article) return null;

  const copy = SECTION_COPY[locale];
  const fieldContext = locale === "ar" ? article.fieldContextAr : article.fieldContextEn;
  const warStory = locale === "ar" ? article.plantWarStoryAr : article.plantWarStoryEn;
  const workedCase = locale === "ar" ? article.workedCaseAr : article.workedCaseEn;

  return (
    <section aria-labelledby="field-article-title" className="space-y-6" dir={dir}>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <h2
          id="field-article-title"
          className="flex items-center gap-2 text-lg font-bold tracking-tight sm:text-xl"
        >
          <Factory className="h-5 w-5 text-primary" aria-hidden="true" />
          {copy.title}
        </h2>
        <Badge variant="outline" className="gap-1.5">
          <Sigma className="h-3 w-3" aria-hidden="true" />
          {article.workedCaseAr.steps.length} {locale === "ar" ? "خطوات محلولة" : "solved steps"}
        </Badge>
      </div>

      <Card>
        <CardHeader className="space-y-1">
          <CardTitle className="text-base">{copy.contextTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <MathText className="block text-[15px] leading-8 text-foreground/90">
            {fieldContext}
          </MathText>
        </CardContent>
      </Card>

      <Card className="border-amber-500/40 bg-amber-500/5">
        <CardHeader className="space-y-1">
          <CardTitle className="flex items-center gap-2 text-base text-amber-600 dark:text-amber-400">
            <HardHat className="h-5 w-5" aria-hidden="true" />
            {copy.warStoryTitle}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <MathText className="block text-[15px] leading-8 text-foreground/90">
            {warStory}
          </MathText>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{copy.workedCaseTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <WorkedCaseBlock workedCase={workedCase} copy={copy} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="space-y-1">
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageCircleQuestion className="h-5 w-5 text-primary" aria-hidden="true" />
            {copy.faqTitle}
          </CardTitle>
          <p className="text-xs text-muted-foreground">{copy.faqHint}</p>
        </CardHeader>
        <CardContent className="space-y-2">
          {article.faqs.map((faq, index) => {
            const question = locale === "ar" ? faq.qAr : faq.qEn;
            const answer = locale === "ar" ? faq.aAr : faq.aEn;
            return (
              <FaqItem
                key={index}
                index={index}
                question={question}
                answer={answer}
                isOpen={openFaq === index}
                onToggle={() => setOpenFaq(openFaq === index ? null : index)}
              />
            );
          })}
        </CardContent>
      </Card>
    </section>
  );
}
