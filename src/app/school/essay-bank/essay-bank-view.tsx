"use client";

import * as React from "react";
import {
  ArrowLeft,
  BookMarked,
  ClipboardCheck,
  FileText,
  Filter,
  GraduationCap,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MathText } from "@/components/shared/lesson/math-text";
import { SUBJECT_META } from "../school-ui-helpers";
import type { SchoolSubject } from "@/domains/school/core/types";
import type { EssayBankOverview } from "@/domains/school/essay-bank/essay-bank-service";
import {
  ESSAY_DIFFICULTIES,
  ESSAY_DIFFICULTY_LABELS,
  essayDifficultyLabel,
  essayMarksLabel,
  filterEssayProblems,
  type EssayDifficulty,
  type EssayProblemRecord,
} from "@/domains/school/essay-bank/types";
import { EssayProblemPanel } from "./essay-problem-panel";
import { DIFFICULTY_BADGE_CLASS } from "./essay-ui-helpers";
import { useEssayLocale } from "./essay-i18n";

interface EssayBankViewProps {
  overview: EssayBankOverview;
  problems: EssayProblemRecord[];
}

type SubjectFilter = "all" | SchoolSubject;
type UnitFilter = "all" | string;
type DifficultyFilter = "all" | EssayDifficulty;

/**
 * Essay-bank workbench (Wave S2-CHROME): subject/unit/difficulty filters plus
 * Arabic-aware search over the canonical packs, with an inline dual-method
 * solution panel and live self-grading per problem. All chrome is bilingual
 * via useLocale(); the exam content itself stays Arabic.
 */
export function EssayBankView({ overview, problems }: EssayBankViewProps) {
  const { t, locale } = useEssayLocale();
  const [subject, setSubject] = React.useState<SubjectFilter>("all");
  const [unitSlug, setUnitSlug] = React.useState<UnitFilter>("all");
  const [difficulty, setDifficulty] = React.useState<DifficultyFilter>("all");
  const [query, setQuery] = React.useState("");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const unitOptions = React.useMemo(() => {
    const seen = new Map<string, { slug: string; titleAr: string; titleEn: string }>();
    for (const problem of problems) {
      if (subject !== "all" && problem.subject !== subject) continue;
      if (!seen.has(problem.unitSlug)) {
        seen.set(problem.unitSlug, {
          slug: problem.unitSlug,
          titleAr: problem.unitTitleAr,
          titleEn: problem.unitTitleEn,
        });
      }
    }
    return [...seen.values()];
  }, [problems, subject]);

  const filtered = React.useMemo(
    () =>
      filterEssayProblems(problems, {
        subject: subject === "all" ? null : subject,
        unitSlug: unitSlug === "all" ? null : unitSlug,
        difficulty: difficulty === "all" ? null : difficulty,
        query: query.trim() || null,
      }),
    [problems, subject, unitSlug, difficulty, query],
  );

  const selected = filtered.find((problem) => problem.id === selectedId) ?? problems.find((problem) => problem.id === selectedId) ?? null;

  const handleSubjectChange = (next: SubjectFilter) => {
    setSubject(next);
    setUnitSlug("all");
  };

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="gap-1">
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            {t("badgeGradeLabel")}
          </Badge>
          <Badge variant="outline" className="gap-1">
            <FileText className="h-3 w-3" aria-hidden="true" />
            {t("badgeDualMethod")}
          </Badge>
          <Badge variant="outline" className="gap-1">
            <ClipboardCheck className="h-3 w-3" aria-hidden="true" />
            {t("badgeSelfMark")}
          </Badge>
          {overview.curriculumYear ? (
            <Badge variant="secondary">
              {t("yearBadge")} <bdi dir="ltr">{overview.curriculumYear}</bdi>
            </Badge>
          ) : null}
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("pageTitle")}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{t("pageSubtitle")}</p>
        <div className="flex flex-wrap gap-2 text-xs">
          <Badge variant="secondary">
            {overview.totalProblems} {t("problemsWord")}
          </Badge>
          <Badge variant="outline" className={DIFFICULTY_BADGE_CLASS.standard}>
            {overview.standardCount} {ESSAY_DIFFICULTY_LABELS.standard[locale]}
          </Badge>
          <Badge variant="outline" className={DIFFICULTY_BADGE_CLASS["exam-level"]}>
            {overview.examLevelCount} {ESSAY_DIFFICULTY_LABELS["exam-level"][locale]}
          </Badge>
          <Badge variant="outline" className={DIFFICULTY_BADGE_CLASS["higher-order"]}>
            {overview.higherOrderCount} {ESSAY_DIFFICULTY_LABELS["higher-order"][locale]}
          </Badge>
        </div>
      </header>

      <Card aria-label={t("filtersTitle")}>
        <CardContent className="grid gap-4 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="essay-subject">{t("subjectLabel")}</Label>
            <Select value={subject} onValueChange={(value) => handleSubjectChange(value as SubjectFilter)}>
              <SelectTrigger id="essay-subject" aria-label={t("subjectLabel")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("allSubjects")}</SelectItem>
                {(Object.keys(SUBJECT_META) as SchoolSubject[]).map((key) => (
                  <SelectItem key={key} value={key}>
                    {SUBJECT_META[key].labelAr}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="essay-unit">{t("unitLabel")}</Label>
            <Select value={unitSlug} onValueChange={(value) => setUnitSlug(value as UnitFilter)}>
              <SelectTrigger id="essay-unit" aria-label={t("unitLabel")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("allUnits")}</SelectItem>
                {unitOptions.map((unit) => (
                  <SelectItem key={unit.slug} value={unit.slug}>
                    {unit.titleAr}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="essay-difficulty">{t("difficultyLabel")}</Label>
            <Select value={difficulty} onValueChange={(value) => setDifficulty(value as DifficultyFilter)}>
              <SelectTrigger id="essay-difficulty" aria-label={t("difficultyLabel")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("allDifficulties")}</SelectItem>
                {ESSAY_DIFFICULTIES.map((tier) => (
                  <SelectItem key={tier} value={tier}>
                    {essayDifficultyLabel(tier, locale)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="essay-search">{t("searchLabel")}</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                id="essay-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("searchPlaceholder")}
                className="ps-9"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {selected ? (
        <EssayProblemPanel key={selected.id} problem={selected} onClose={() => setSelectedId(null)} />
      ) : null}

      <section className="space-y-4" aria-label={t("pageTitle")}>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Filter className="h-4 w-4" aria-hidden="true" />
          <span className="font-bold text-foreground">{filtered.length}</span>
          <span>{t("resultsCount")}</span>
          {subject !== "all" || unitSlug !== "all" || difficulty !== "all" || query.trim() ? (
            <Badge variant="secondary" className="gap-1">
              <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
              {t("filtersTitle")}
            </Badge>
          ) : null}
        </div>
        {filtered.length === 0 ? (
          <Card>
            <CardContent className="space-y-2 py-10 text-center">
              <p className="text-lg font-bold">{t("emptyResultsTitle")}</p>
              <p className="text-sm text-muted-foreground">{t("emptyResultsHint")}</p>
            </CardContent>
          </Card>
        ) : (
          <ul className="grid gap-4 lg:grid-cols-2">
            {filtered.map((problem) => (
              <li key={problem.id}>
                <Card className="h-full transition-colors hover:border-primary/50">
                  <CardContent className="space-y-3 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="secondary" className="gap-1">
                        <BookMarked className="h-3 w-3" aria-hidden="true" />
                        {t("unitWord")}: {problem.unitTitleAr}
                      </Badge>
                      <Badge variant="outline" className={DIFFICULTY_BADGE_CLASS[problem.difficulty]}>
                        {essayDifficultyLabel(problem.difficulty, locale)}
                      </Badge>
                    </div>
                    <h3 className="text-lg font-bold leading-7">
                      <MathText>{problem.titleAr}</MathText>
                    </h3>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <Badge variant="outline">{essayMarksLabel(problem.totalMarks, locale)}</Badge>
                      <Badge variant="outline">{problem.essayStepsAr.length} {t("stepsWord")}</Badge>
                      {problem.keywordsAr.slice(0, 2).map((keyword) => (
                        <Badge key={keyword} variant="secondary">
                          {keyword}
                        </Badge>
                      ))}
                    </div>
                    <Button type="button" className="w-full gap-2" onClick={() => setSelectedId(problem.id)}>
                      {t("openWorkbench")}
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
