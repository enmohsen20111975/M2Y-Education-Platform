"use client";

import * as React from "react";
import Link from "next/link";
import { ClipboardList, GraduationCap, Hourglass, ListChecks } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLocale } from "@/components/shared/shell/locale-provider";
import {
  buildExamPaper,
  EXAM_MODE_RULES,
  gradeExamAttempt,
  type ExamConfig,
  type ExamGrading,
  type ExamMode,
  type ExamPaper,
  type ExamSubject,
} from "@/domains/school/exams/exams-engine";
import { EXAMS_LABELS } from "@/domains/school/exams/exams-labels";
import {
  examPoolStats,
  getExamPool,
  listExamUnitOptions,
  type ExamUnitOption,
} from "@/domains/school/exams/exams-service";
import { ExamRunner, type ExamAnswers } from "./exam-runner";
import { ExamResults } from "./exam-results";

type ExamStage = "config" | "running" | "results";

const MODE_ICONS: Record<ExamMode, React.ComponentType<{ className?: string }>> = {
  "full-mock": ClipboardList,
  "quick-drill": Hourglass,
  "unit-focus": ListChecks,
};

/**
 * Mock-exams center (Wave S3-EDGE, /school/exams): config → timed runner →
 * deterministic grading with weak-topic analytics and solution review.
 */
export function ExamsCenter() {
  const { locale, dir } = useLocale();
  const t = EXAMS_LABELS[locale];

  const [stage, setStage] = React.useState<ExamStage>("config");
  const [config, setConfig] = React.useState<ExamConfig>({
    mode: "full-mock",
    grade: "grade10",
    subject: "math",
    unitSlug: undefined,
  });
  const [paper, setPaper] = React.useState<ExamPaper | null>(null);
  const [answers, setAnswers] = React.useState<ExamAnswers>({});
  const [flags, setFlags] = React.useState<ReadonlySet<string>>(new Set());
  const [grading, setGrading] = React.useState<ExamGrading | null>(null);
  const [startedAt, setStartedAt] = React.useState(0);
  const [remaining, setRemaining] = React.useState(0);
  const answersRef = React.useRef<ExamAnswers>({});

  React.useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const stats = examPoolStats();
  const unitOptions = React.useMemo(
    () => (config.mode === "unit-focus" ? listExamUnitOptions(config.grade, config.subject) : []),
    [config.mode, config.grade, config.subject],
  );

  React.useEffect(() => {
    if (stage !== "running") return;
    const interval = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      const left = (paper?.durationSeconds ?? 0) - elapsed;
      if (left <= 0) {
        // Auto-submit inside the timer callback (external clock event).
        window.clearInterval(interval);
        setRemaining(0);
        if (paper) setGrading(gradeExamAttempt(paper, answersRef.current));
        setStage("results");
      } else {
        setRemaining(left);
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [stage, startedAt, paper]);

  const start = React.useCallback(() => {
    const nextPaper = buildExamPaper(getExamPool(), config, Date.now() % 2147483647);
    setPaper(nextPaper);
    setAnswers({});
    setFlags(new Set());
    setGrading(null);
    setStartedAt(Date.now());
    setRemaining(nextPaper.durationSeconds);
    setStage("running");
  }, [config]);

  const submit = React.useCallback(() => {
    if (!paper) return;
    setRemaining(Math.max(0, paper.durationSeconds - Math.floor((Date.now() - startedAt) / 1000)));
    setGrading(gradeExamAttempt(paper, answers));
    setStage("results");
  }, [paper, answers, startedAt]);

  const answerQuestion = React.useCallback((questionId: string, optionIndex: number) => {
    setAnswers((current) => ({ ...current, [questionId]: optionIndex }));
  }, []);

  const toggleFlag = React.useCallback((questionId: string) => {
    setFlags((current) => {
      const next = new Set(current);
      if (next.has(questionId)) next.delete(questionId);
      else next.add(questionId);
      return next;
    });
  }, []);

  const updateConfig = React.useCallback((patch: Partial<ExamConfig>) => {
    setConfig((current) => ({ ...current, ...patch }));
  }, []);

  if (stage === "running" && paper) {
    return <ExamRunner paper={paper} remainingSeconds={remaining} answers={answers} flags={flags} onAnswer={answerQuestion} onToggleFlag={toggleFlag} onSubmit={submit} />;
  }

  if (stage === "results" && paper && grading) {
    return (
      <ExamResults
        paper={paper}
        grading={grading}
        onRetry={start}
        onNewConfig={() => setStage("config")}
      />
    );
  }

  const rules = EXAM_MODE_RULES[config.mode];
  const availableUnits = unitOptions.length;

  return (
    <div className="space-y-6" dir={dir}>
      <nav aria-label="breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Link href="/school" className="hover:text-foreground">{t.breadcrumbSchool}</Link>
        <span aria-hidden="true">/</span>
        <span className="text-foreground">{t.badge}</span>
      </nav>

      <header className="space-y-3">
        <Badge variant="secondary" className="gap-1">
          <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
          {t.badge}
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.title}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{t.subtitle}</p>
        <p className="text-sm text-muted-foreground" dir="ltr">
          {stats.total} {t.poolBadge} — g10: {stats.byGrade.grade10} · g11: {stats.byGrade.grade11} · g12: {stats.byGrade.grade12}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t.modeTitle}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            {(Object.keys(EXAM_MODE_RULES) as ExamMode[]).map((mode) => {
              const Icon = MODE_ICONS[mode];
              const active = config.mode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateConfig({ mode })}
                  className={`flex items-center justify-between gap-3 rounded-lg border p-3 text-start transition-colors ${active ? "border-primary bg-primary/10" : "hover:bg-accent/40"}`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                    <span>
                      <span className="block text-sm font-semibold">{t[`mode${mode === "full-mock" ? "FullMock" : mode === "quick-drill" ? "QuickDrill" : "UnitFocus"}`]}</span>
                      <span className="block text-xs text-muted-foreground">{t[`mode${mode === "full-mock" ? "FullMock" : mode === "quick-drill" ? "QuickDrill" : "UnitFocus"}Desc`]}</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t.gradeTitle}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label={t.gradeTitle}>
              {(["grade10", "grade11", "grade12"] as const).map((grade) => (
                <Button key={grade} size="sm" variant={config.grade === grade ? "default" : "outline"} aria-pressed={config.grade === grade} onClick={() => updateConfig({ grade })}>
                  {t[grade]}
                </Button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t.subjectTitle}>
              {(["math", "physics"] as ExamSubject[]).map((subject) => (
                <Button key={subject} size="sm" variant={config.subject === subject ? "default" : "outline"} aria-pressed={config.subject === subject} onClick={() => updateConfig({ subject })}>
                  {subject === "math" ? t.subjectMath : t.subjectPhysics}
                </Button>
              ))}
            </div>
            {config.mode === "unit-focus" ? (
              <div className="space-y-2">
                <p className="text-sm font-medium">{t.unitTitle}</p>
                <Select
                  value={config.unitSlug ?? (availableUnits > 0 ? unitOptions[0]!.unitSlug : undefined)}
                  onValueChange={(value) => updateConfig({ unitSlug: value })}
                >
                  <SelectTrigger aria-label={t.unitSelectAria} className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {unitOptions.map((option: ExamUnitOption) => (
                      <SelectItem key={option.unitSlug} value={option.unitSlug}>
                        {locale === "ar" ? option.unitTitleAr : option.unitTitleEn} ({option.questionCount})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}
            <Button className="w-full gap-2" onClick={start} disabled={config.mode === "unit-focus" && availableUnits === 0}>
              {t.startExam} — {rules.questions} {t.questionsBadge} / {Math.round(rules.durationSeconds / 60)} {t.minutesBadge}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
